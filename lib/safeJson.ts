/** Escape a JSON string so it is safe to embed inside an HTML <script> element. */
export function safeJson(value: string) {
  return value
    .replace(/</g, "\u003c")
    .replace(/>/g, "\u003e")
    .replace(/&/g, "\u0026")
    .replace(new RegExp("\u2028", "g"), "\u2028")
    .replace(new RegExp("\u2029", "g"), "\u2029");
}
