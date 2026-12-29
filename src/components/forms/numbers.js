/* Numbers read and written the way a locale does, with Intl and nothing hand-built. What is typed is taken only when it can mean one number:
   "1.234,50" in it-IT, "1,234.50" in en, also pasted from the other one when both marks are there (the last one is the decimal mark), with spaces or
   apostrophes between thousands. Thousands that are not grouped the locale's way ("1.23" in it-IT, "12,34" in en) are no number, so nothing is
   turned into another number without a word. Values are kept as the digits typed, so money in minor units is exact. */
const cache = new Map();
export function marks(locale) {
  let m = cache.get(locale);
  if (m) return m;
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(1234567.5);
  const of = t => (parts.find(p => p.type === t) || {}).value;
  const ints = parts.filter(p => p.type === 'integer').map(p => p.value.length);
  /* the locale's digits, so Arabic or Devanagari digits are read too */
  const nf = new Intl.NumberFormat(locale, { useGrouping: false });
  const digits = {};
  for (let d = 0; d <= 9; d++) digits[nf.format(d)] = String(d);
  m = { group: of('group') || ',', decimal: of('decimal') || '.', primary: ints[ints.length - 1] || 3, secondary: ints.length > 2 ? ints[ints.length - 2] : ints[ints.length - 1] || 3, digits };
  cache.set(locale, m);
  return m;
}
const SPACE = /[\s\u00a0\u202f\u2009]/g;
const APOS = /[\u2019']/g;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* The digits of a number: { neg, int, frac } as strings, or 'empty', or null when the text is no number. `strip` are words that may stand
   at either end, like a currency's symbol and code. */
export function read(text, locale, strip = []) {
  const m = marks(locale);
  let s = String(text ?? '').trim();
  if (!s) return 'empty';
  s = s.replace(/./gu, c => m.digits[c] ?? c).replace(/\u2212/g, '-');
  /* marks of other scripts (the Arabic decimal and thousands marks) as the Latin ones */
  if (!/[.,]/.test(m.decimal)) s = s.split(m.decimal).join('.');
  if (!/[.,\s\u00a0\u202f'\u2019]/.test(m.group)) s = s.split(m.group).join("'");
  /* one sign, before or after the number or a currency */
  let neg = false, signs = 0;
  const sign = () => { s = s.trim(); if (/^[-+]/.test(s)) { signs++; neg = s[0] === '-'; s = s.slice(1); } else if (/-$/.test(s)) { signs++; neg = true; s = s.slice(0, -1); } s = s.trim(); };
  sign();
  for (const w of strip.filter(Boolean).sort((a, b) => b.length - a.length)) {
    const r = new RegExp('^' + esc(w) + '|' + esc(w) + '$', 'i');
    if (r.test(s)) { s = s.replace(r, ''); break; }
  }
  sign();
  if (!s || signs > 1) return null;
  /* one kind of thousands mark for spaces and one for apostrophes, whatever the locale writes */
  s = s.replace(SPACE, ' ').replace(APOS, "'");
  if (/[^0-9 '.,]/.test(s) || !/\d/.test(s)) return null;
  const dot = s.includes('.'), comma = s.includes(',');
  let dec;
  if (dot && comma) dec = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',';
  else if (dot || comma) {
    const x = dot ? '.' : ',';
    if (x === m.decimal) dec = x;
    else if (x === m.group) dec = null;
    /* a mark the locale does not use at all (',' where thousands are spaces): a decimal mark if it is there once */
    else dec = s.split(x).length === 2 ? x : null;
  } else dec = null;
  const at = dec ? s.indexOf(dec) : -1;
  if (dec && s.indexOf(dec, at + 1) !== -1) return null;
  const int = at === -1 ? s : s.slice(0, at), frac = at === -1 ? '' : s.slice(at + 1);
  if (!/^\d*$/.test(frac) || (!int && !frac)) return null;
  const seps = int.match(/[^0-9]/g);
  if (seps) {
    if (new Set(seps).size > 1) return null;
    const g = int.split(seps[0]);
    const last = g.pop();
    if (last.length !== m.primary || !g[0] || g[0].length > m.secondary || g.slice(1).some(x => x.length !== m.secondary)) return null;
    return { neg, int: (g.join('') + last).replace(/^0+(?=\d)/, ''), frac };
  }
  return { neg, int: int.replace(/^0+(?=\d)/, '') || '0', frac };
}
/* the digits as a number, or in minor units: 12,5 with 2 decimals is 1250 */
export const toNumber = (d, minor) => {
  if (minor == null) return Number((d.neg ? '-' : '') + d.int + '.' + (d.frac || '0'));
  const n = Number(d.int + d.frac.padEnd(minor, '0'));
  return d.neg && n ? -n : n;
};
export const fromMinor = (n, minor) => n / 10 ** minor;
export function write(n, locale, opt = {}) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 20, ...opt }).format(n);
}
/* what a currency looks like in a locale: its symbol, whether it comes first, and its usual decimals */
export function currencyOf(currency, locale) {
  const f = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const parts = f.formatToParts(1);
  const i = parts.findIndex(p => p.type === 'currency'), n = parts.findIndex(p => p.type === 'integer');
  let narrow;
  try { narrow = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(1).find(p => p.type === 'currency').value; } catch { narrow = undefined; }
  return { symbol: parts[i].value, narrow, before: i < n, decimals: f.resolvedOptions().maximumFractionDigits };
}
