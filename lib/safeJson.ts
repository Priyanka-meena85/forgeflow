const ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/** Escape a JSON string so it is safe to embed inside an HTML <script> element. */
export function safeJson(value: string) {
  return value.replace(/[<>&\u2028\u2029]/g, (char) => ESCAPES[char]);
}
