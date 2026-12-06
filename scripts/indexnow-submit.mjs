#!/usr/bin/env node
/**
 * Submit every URL in the live sitemap to IndexNow (Bing Webmaster Tools & partners).
 * Usage: NEXT_PUBLIC_APP_URL=https://yourdomain.com INDEXNOW_KEY=... node scripts/indexnow-submit.mjs
 */
const site = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "");
const key = process.env.INDEXNOW_KEY;
if (!site.startsWith("https://") || !key) {
  console.error("Set NEXT_PUBLIC_APP_URL (https) and INDEXNOW_KEY.");
  process.exit(1);
}

const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 10000);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(site).host,
    key,
    keyLocation: `${site}/indexnow-key.txt`,
    urlList,
  }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs → HTTP ${res.status}`);
process.exit(res.ok || res.status === 202 ? 0 : 1);
