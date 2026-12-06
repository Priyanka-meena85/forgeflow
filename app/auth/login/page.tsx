"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

/** Only allow same-site relative redirects (prevents open-redirect phishing via ?from=). */
function safeRedirectTarget(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return "/dashboard";
  return raw;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const mfaInputRef = useRef<HTMLInputElement>(null);
  const redirectTo = safeRedirectTarget(searchParams.get("from"));

  useEffect(() => {
    if (mfaStep) mfaInputRef.current?.focus();
  }, [mfaStep]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(mfaStep ? { mfaCode } : {}) }),
      });

      const data = await res.json();
      if (data.mfaRequired) {
        if (mfaStep) setError(data.error || "Invalid authentication code.");
        setMfaStep(true);
        setMfaCode("");
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please verify your credentials.");
      }

      // Successful login - redirect to dashboard console
      router.push(redirectTo);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 font-humanist px-4 py-16">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-cyan-500 flex items-center justify-center text-slate-950 font-black text-lg">
              F
            </div>
            <span className="text-xl font-bold text-white tracking-tight">ForgeFlow</span>
          </Link>
          <p className="text-xs text-slate-400 font-mono">Industrial AEO &amp; SEO Content Engine</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h1 className="text-lg font-bold text-white">Sign In to Your Workspace</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Access your content pipeline, AEO analytics, and publishing queue.
            </p>
          </div>

          {error && (
            <div role="alert" aria-live="assertive" className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate={mfaStep}>
            {mfaStep ? (
              <div className="space-y-2">
                <label htmlFor="login-mfa" className="block text-xs font-medium text-slate-300">
                  Two-factor authentication code
                </label>
                <input
                  ref={mfaInputRef}
                  id="login-mfa"
                  inputMode="text"
                  autoComplete="one-time-code"
                  required
                  maxLength={11}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.trim())}
                  placeholder="123456"
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-center text-lg tracking-[0.5em] font-mono placeholder:text-slate-700 focus:outline-none focus:border-cyan-500 transition"
                />
                <p className="text-[11px] text-slate-500">
                  Open your authenticator app and enter the 6-digit code — or one of your recovery codes.
                </p>
                <button
                  type="button"
                  onClick={() => { setMfaStep(false); setMfaCode(""); setError(""); }}
                  className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                >
                  ← Use a different account
                </button>
              </div>
            ) : (
            <>
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1">
                Work Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="engineer@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="text-xs font-medium text-slate-300">
                  Password
                </label>
                <Link href="/forgot-password" className="text-[11px] text-cyan-400 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-2 my-auto h-7 px-2 rounded-lg text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
              </div>
              {capsLock && (
                <p className="mt-1 text-[11px] text-amber-400" role="status">Caps Lock is on</p>
              )}
            </div>
            </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/20 disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Authenticating..." : mfaStep ? "Verify & Sign In" : "Sign In"}
            </button>
          </form>

          {/* SSO */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[11px] font-mono">
              <span className="bg-slate-900 px-3 text-slate-500">Enterprise SSO</span>
            </div>
          </div>

          <button
            type="button"
            disabled
            className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-500 text-xs font-medium cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span className="css-icon-lock text-xs"></span>
            <span>Sign in with Okta SAML 2.0 (Enterprise only)</span>
          </button>
        </div>

        {/* Register CTA */}
        <p className="text-center text-xs text-slate-400">
          No account yet?{" "}
          <Link href="/auth/register" className="text-cyan-400 hover:underline font-medium">
            Start your free 14-day pilot
          </Link>
        </p>
      </div>
    </div>
  );
}
