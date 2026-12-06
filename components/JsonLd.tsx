import { safeJson } from "@/lib/safeJson";

/**
 * Renders schema.org JSON-LD safely. `safeJson` escapes `<`, `>` and `&` so data
 * containing "</script>" can never break out of the script tag (stored-XSS defense).
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(JSON.stringify(data)) }}
    />
  );
}
