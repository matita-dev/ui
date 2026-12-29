import React from 'react';
import { Input } from './Input.jsx';
import { read, toNumber, write, currencyOf, fromMinor } from './numbers.js';
/* A number to type, read and shown the way `locale` writes it. While it is typed the text is left alone; when the field is left or Enter is pressed it
   is read, and shown again in the locale's way. Text that is no number, or one outside min and max or with too many decimals, stays in the field with a
   message, and the value is null until it is put right (so a form never sends the number that was there before). The value is a number or null. */
const say = (m, x) => typeof m === 'function' ? m(x) : m;
const NumberField = React.forwardRef(function NumberInput({ value, defaultValue, onChange, locale = 'en', min, max, decimals, name, disabled = false, error,
  invalidMessage = 'This is not a number', minMessage = m => 'The lowest is ' + m, maxMessage = m => 'The highest is ' + m,
  decimalsMessage = d => d === 0 ? 'Use a whole number' : 'Use at most ' + d + (d === 1 ? ' decimal' : ' decimals'),
  /* from MoneyInput: words to take off the ends, decimals always shown, and value in minor units (cents) when `minor` is a number */
  strip, minDecimals = 0, minor, leading, 'aria-describedby': describedBy, onBlur, onKeyDown, ...rest }, ref) {
  const [inner, setInner] = React.useState(defaultValue ?? null);
  const raw = value !== undefined ? value : inner;
  const cur = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
  const [draft, setDraft] = React.useState(null), [bad, setBad] = React.useState(null);
  const input = React.useRef(null);
  const setInput = React.useCallback(n => { input.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }, [ref]);
  const shown = n => minor != null ? fromMinor(n, minor) : n;
  const fmt = n => write(shown(n), locale, { minimumFractionDigits: minDecimals, maximumFractionDigits: Math.max(minDecimals, decimals ?? 20) });
  const give = n => { if (n === cur) return; if (value === undefined) setInner(n); onChange && onChange(n); };
  const check = n => n == null ? null : min != null && n < min ? ['min', min] : max != null && n > max ? ['max', max] : null;
  const take = () => {
    if (draft === null) return;
    const d = read(draft, locale, strip);
    if (d === 'empty') { setDraft(null); setBad(null); give(null); return; }
    const places = d ? d.frac.replace(/0+$/, '').length : 0;
    const why = !d ? ['invalid'] : decimals != null && places > decimals ? ['decimals', decimals] : check(toNumber({ ...d, frac: d.frac.replace(/0+$/, '') }, minor));
    setBad(why);
    if (why) give(null); else { setDraft(null); give(toNumber({ ...d, frac: d.frac.replace(/0+$/, '') }, minor)); }
  };
  /* a number from outside replaces what was typed */
  React.useEffect(() => { if (cur != null) { setDraft(null); setBad(null); } }, [cur]);
  const why = !bad ? '' : bad[0] === 'invalid' ? say(invalidMessage) : bad[0] === 'decimals' ? say(decimalsMessage, bad[1]) : say(bad[0] === 'min' ? minMessage : maxMessage, fmt(bad[1]));
  React.useEffect(() => { input.current && input.current.setCustomValidity(why); }, [why]);
  return <>
    <Input inputMode="decimal" autoComplete="off" {...rest} ref={setInput} disabled={disabled} error={error || why || undefined} aria-describedby={describedBy} leading={leading}
      value={draft ?? (cur != null ? fmt(cur) : '')} onChange={e => { setDraft(e.target.value); setBad(null); }}
      onBlur={e => { take(); onBlur && onBlur(e); }} onKeyDown={e => { onKeyDown && onKeyDown(e); if (!e.defaultPrevented && e.key === 'Enter') take(); }} />
    {name && <input type="hidden" name={name} value={cur != null ? String(cur) : ''} disabled={disabled} />}
  </>;
});
export const NumberInput = NumberField;
/* An amount of money: the currency's symbol where the locale puts it, its usual decimals always shown, and the symbol or code may be typed or pasted
   with the amount. With `minorUnits` the value is an integer of the smallest unit (cents for EUR), so sums stay exact. */
export const MoneyInput = React.forwardRef(function MoneyInput({ currency = 'EUR', locale = 'en', minorUnits = false, decimals, className, style, ...rest }, ref) {
  const c = React.useMemo(() => currencyOf(currency, locale), [currency, locale]);
  const uid = React.useId(), sid = uid + 'c';
  const places = decimals ?? c.decimals;
  const mark = <span id={sid} style={{ font: 'var(--fw-regular) 14px/1 var(--font-sans)', color: 'var(--text-muted)', flex: 'none' }}>{c.symbol}</span>;
  /* before the amount it is a mark of its own in the field's description; after it, it goes with the suffix, which already is */
  const { suffix, 'aria-describedby': describedBy, ...own } = rest;
  return <NumberField ref={ref} {...own} className={className} style={style} locale={locale} decimals={places} minDecimals={places} minor={minorUnits ? places : undefined} strip={[c.symbol, c.narrow, currency]}
    leading={c.before ? mark : undefined} aria-describedby={c.before ? [sid, describedBy].filter(Boolean).join(' ') : describedBy}
    suffix={c.before ? suffix : suffix ? <>{c.symbol} {suffix}</> : c.symbol} />;
});
