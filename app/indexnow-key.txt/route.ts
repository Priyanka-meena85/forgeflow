/**
 * IndexNow key file (Bing, Yandex, Seznam, Naver). Lets `scripts/indexnow-submit.mjs`
 * push new/changed URLs to Bing instantly instead of waiting for a recrawl.
 * Set INDEXNOW_KEY to a random 32+ char hex string.
 */
export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
