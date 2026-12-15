/** Longer emails are cut: what matters comes first, and it bounds the work done on untrusted text. */
const MAX_LENGTH = 20_000;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "'",
  lsquo: "'",
  laquo: "«",
  raquo: "»",
  ndash: "-",
  mdash: "-",
  hellip: "...",
  eacute: "é",
  egrave: "è",
  ecirc: "ê",
  agrave: "à",
  acirc: "â",
  ccedil: "ç",
  ocirc: "ô",
  ucirc: "û",
  ugrave: "ù",
  icirc: "î",
  iuml: "ï",
  Eacute: "É",
  Agrave: "À",
};

/** Everything after one of these lines belongs to another message, or to other jobs. */
const CUT_LINES = [
  /^\s*>/,
  /^\s*--\s*$/,
  /^\s*(le|on) .{5,120}(a écrit|wrote)\s*:\s*$/i,
  /^\s*-+\s*(message d'origine|original message|forwarded message|message transféré)/i,
  /^\s*(offres similaires|ces offres pourraient|d'autres offres|similar jobs|jobs you may|recommended jobs)/i,
];

/** Plain, single-spaced text of the message itself: no markup, quoted reply or job suggestions. */
export function toPlainText(body: string): string {
  let text = body.slice(0, MAX_LENGTH);
  if (/<(html|body|p|div|br|table|span)\b[^>]*>/i.test(text)) {
    text = text
      .replace(/<(style|script|head)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/\s*\n\s*/g, " ")
      .replace(/<br\b[^>]*>|<\/(p|div|tr|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]*>/g, " ");
  }
  const lines = tidy(decodeEntities(text)).split("\n");
  // A forwarded or quoted message may start right away: never cut the whole text.
  const start = lines.findIndex((line) => line !== "");
  const end = lines.findIndex(
    (line, i) => i > start && CUT_LINES.some((cut) => cut.test(line)),
  );
  return (end === -1 ? lines : lines.slice(0, end)).join("\n").trim();
}

/** Straight quotes, plain dashes and single spaces, so that patterns only know one form. */
export function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[​-‍﻿]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .trim();
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d{1,6});/g, (_, code: string) => fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]{1,5});/gi, (_, code: string) =>
      fromCodePoint(parseInt(code, 16)),
    )
    .replace(/&(\w{2,8});/g, (match, name: string) => ENTITIES[name] ?? match);
}

const fromCodePoint = (code: number) =>
  code <= 0x10ffff ? String.fromCodePoint(code) : " ";
