import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "forgeflow_session";
const STATE_CHANGING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Endpoints called server-to-server and authenticated by signatures / bearer tokens
 * rather than the session cookie. They are exempt from the browser Origin (CSRF) check.
 */
const CSRF_EXEMPT_PREFIXES = [
  "/api/billing/webhook",
  "/api/stripe/webhook",
  "/api/scim/",
  "/api/cron/",
  "/api/v1/",
];

/**
 * Public, credential-less APIs that third-party sites may call from the browser
 * (developer REST API uses API keys; widgets are embeddable). Everything else is same-origin only.
 */
const PUBLIC_CORS_PREFIXES = ["/api/v1/", "/api/widgets"];

function allowedOrigins(request: NextRequest): Set<string> {
  const origins = new Set<string>([request.nextUrl.origin]);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      /* ignore malformed env */
    }
  }
  for (const extra of (process.env.ALLOWED_ORIGINS || "").split(",")) {
    const value = extra.trim();
    if (value) origins.add(value.replace(/\/+$/, ""));
  }
  return origins;
}

function requestOrigin(request: NextRequest): string | null {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return origin;
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      return null;
    }
  }
  return null;
}

function applySecurityHeaders(response: NextResponse, correlationId: string) {
  response.headers.set("x-correlation-id", correlationId);
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const correlationId =
    request.headers.get("x-correlation-id")?.slice(0, 64).replace(/[^\w.-]/g, "") ||
    `req_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
  const isApi = pathname.startsWith("/api/");
  const isPublicCors = PUBLIC_CORS_PREFIXES.some((p) => pathname.startsWith(p));
  const origin = request.headers.get("origin");
  const origins = allowedOrigins(request);

  // 1. CORS preflight — tight allow-list instead of the previous wildcard `*`.
  if (request.method === "OPTIONS" && isApi) {
    const headers = new Headers({ Vary: "Origin" });
    if (isPublicCors) {
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key, Idempotency-Key");
      headers.set("Access-Control-Max-Age", "600");
    } else if (origin && origins.has(origin)) {
      headers.set("Access-Control-Allow-Origin", origin);
      headers.set("Access-Control-Allow-Credentials", "true");
      headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-CSRF-Token, Idempotency-Key");
      headers.set("Access-Control-Max-Age", "600");
    }
    return new NextResponse(null, { status: 204, headers });
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;

  // 2. CSRF defense-in-depth (session cookie is already SameSite=Lax): any cookie-authenticated,
  //    state-changing API call must come from one of our own origins.
  if (
    isApi &&
    STATE_CHANGING.has(request.method) &&
    sessionToken &&
    !CSRF_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p))
  ) {
    const source = requestOrigin(request);
    if (!source || !origins.has(source)) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 }),
        correlationId,
      );
    }
  }

  // 3. Protected console & workspace route guard (full session validation happens server-side).
  const isProtectedPath =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/workspace");

  if (isProtectedPath && !sessionToken) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-correlation-id", correlationId);
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (isApi && isPublicCors) {
    response.headers.set("Access-Control-Allow-Origin", "*");
  } else if (isApi && origin && origins.has(origin) && origin !== request.nextUrl.origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.append("Vary", "Origin");
  }

  return applySecurityHeaders(response, correlationId);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets & SEO files:
     * _next/static, _next/image, favicon.ico, robots.txt, sitemap.xml, llms.txt
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt).*)",
  ],
};
