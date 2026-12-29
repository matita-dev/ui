import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { IconButton } from '../core/IconButton.jsx';
/* Files to choose, listed by name and size, each with a button to take it off the list. It only picks files: sending them is the app's work (onChange
   gives File objects). The native file input stays underneath, out of sight but in the tab order, so the keyboard, screen readers and forms work as they
   do with it; files can also be dropped on the box, never as the only way. Files that `accept` or `maxSize` turn away are named under the box. */
const LABEL = { font: 'var(--fw-medium) 11px/1 var(--font-mono)', letterSpacing: 'var(--tracking-label)', textTransform: 'uppercase', color: 'var(--text-muted)' };
const SMALL = { font: 'var(--fw-regular) 12px/1.4 var(--font-sans)' };
const HIDDEN = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: 0, opacity: 0 };
const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
/* the browser's own rule for `accept`: extensions, exact types and type/* */
export const accepts = (accept, f) => !accept || accept.split(',').map(s => s.trim().toLowerCase()).filter(Boolean).some(a =>
  a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? (f.type || '').toLowerCase().startsWith(a.slice(0, -1)) : (f.type || '').toLowerCase() === a);
export const size = (b, locale) => {
  const [unit, n] = b < 1000 ? ['byte', b] : b < 1e6 ? ['kilobyte', b / 1e3] : b < 1e9 ? ['megabyte', b / 1e6] : ['gigabyte', b / 1e9];
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: unit === 'byte' ? 0 : 1 }).format(n);
};
export const FileInput = React.forwardRef(function FileInput({ label, hint, error, value, onChange, accept, multiple = false, maxSize, disabled = false, required = false, name, id, locale = 'en',
  chooseLabel, dropLabel, emptyLabel = 'No file chosen', removeLabel = 'Remove', filesLabel = 'Chosen files', typeMessage = 'This type of file is not accepted', sizeMessage = 'This file is too large',
  'aria-describedby': describedBy, onFocus, onBlur, className, style, ...rest }, ref) {
  const [inner, setInner] = React.useState([]);
  const files = value !== undefined ? value || [] : inner;
  const [tick, setTick] = React.useState(0), [f, setF] = React.useState(false), [over, setOver] = React.useState(false), [turned, setTurned] = React.useState([]);
  const uid = React.useId(), fid = id || uid + 'f', hid = uid + 'h', eid = uid + 'e', tid = uid + 't', lid = uid + 'l';
  const input = React.useRef(null), list = React.useRef(null);
  const setInput = React.useCallback(n => { input.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }, [ref]);
  /* the native input holds the same files, so a form posts them and `required` holds it back; where a script cannot set files it keeps the last pick, or none when the list is empty */
  React.useEffect(() => {
    const n = input.current;
    if (!n) return;
    try { const dt = new DataTransfer(); files.forEach(x => dt.items.add(x)); n.files = dt.files; } catch { if (!files.length) n.value = ''; }
  }, [files, tick]);
  const give = next => { if (value === undefined) setInner(next); onChange && onChange(next); };
  const add = picked => {
    const ok = [], no = [];
    for (const x of picked) {
      if (!accepts(accept, x)) no.push([x.name, typeMessage]);
      else if (maxSize != null && x.size > maxSize) no.push([x.name, sizeMessage]);
      else ok.push(x);
    }
    setTurned(no);
    if (!ok.length) return;
    give(multiple ? [...files, ...ok.filter(x => !files.some(y => same(x, y)))] : ok.slice(0, 1));
  };
  /* after a remove, the focus goes to the next file's button, the one before, or the field */
  const remove = i => {
    give(files.filter((_, j) => j !== i)); setTurned([]);
    setTimeout(() => {
      const b = list.current ? list.current.querySelectorAll('button') : [];
      const to = b[i] || b[i - 1] || input.current; to && to.focus && to.focus();
    });
  };
  const choose = chooseLabel ?? (multiple ? 'Choose files' : 'Choose file');
  const drop = dropLabel ?? (multiple ? 'or drop them here' : 'or drop it here');
  const desc = [describedBy, error ? eid : hint ? hid : null, turned.length ? tid : null, files.length ? lid : null].filter(Boolean).join(' ') || undefined;
  const bc = error ? 'var(--red-500)' : f || over ? 'var(--blue-500)' : 'var(--line-field)';
  const dragProps = disabled ? {} : {
    onDragEnter: e => { e.preventDefault(); setOver(true); }, onDragOver: e => { e.preventDefault(); },
    onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
    onDrop: e => { e.preventDefault(); setOver(false); const d = e.dataTransfer && e.dataTransfer.files; if (d && d.length) add(multiple ? [...d] : [d[0]]); }
  };
  return <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, ...style }}>
    {label && <label htmlFor={fid} style={LABEL}>{label}{required && <span aria-hidden="true"> *</span>}</label>}
    <div {...dragProps} data-pencil={error ? 'box-red' : f || over ? 'box-blue' : 'box-light field'} onClick={e => { if (!disabled && e.target !== input.current) input.current && input.current.click(); }}
      style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', minWidth: 0, padding: '12px', boxSizing: 'border-box', cursor: disabled ? 'not-allowed' : 'pointer',
        background: over ? 'var(--blue-100)' : disabled ? 'var(--paper-2)' : 'var(--paper-0)', border: 'var(--stroke-frame) dashed ' + bc, borderRadius: 'var(--radius-control)',
        outline: f ? '2px solid var(--blue-500)' : 'none', outlineOffset: 2, opacity: disabled ? .6 : 1, transition: 'border-color var(--dur-fast),background var(--dur-fast)' }}>
      <input ref={setInput} {...rest} id={fid} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} required={required && !files.length}
        aria-invalid={error ? true : undefined} aria-describedby={desc} style={HIDDEN}
        onChange={e => { const picked = [...(e.target.files || [])]; if (picked.length) add(picked); setTick(t => t + 1); }}
        onFocus={e => { setF(true); onFocus && onFocus(e); }} onBlur={e => { setF(false); onBlur && onBlur(e); }} />
      {/* what a pointer sees; the keyboard and screen readers have the input itself */}
      <span aria-hidden="true" data-pencil="box-light" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 12px', flex: 'none', maxWidth: '100%', boxSizing: 'border-box',
        background: 'var(--paper-0)', border: 'var(--stroke-frame) solid var(--line-1)', borderRadius: 'var(--radius-control)', font: 'var(--fw-medium) 13px/1 var(--font-sans)', color: 'var(--ink-1)' }}>
        <Icon name="upload" size={14} />{choose}
      </span>
      <span aria-hidden="true" style={{ ...SMALL, minWidth: 0, color: 'var(--text-muted)' }}>{drop}</span>
    </div>
    {(error || hint) && <span id={error ? eid : hid} role={error ? 'alert' : undefined} style={{ ...SMALL, color: error ? 'var(--red-600)' : 'var(--text-muted)' }}>{error || hint}</span>}
    {turned.length > 0 && <ul id={tid} role="alert" style={{ ...SMALL, margin: 0, padding: 0, listStyle: 'none', color: 'var(--red-600)', overflowWrap: 'anywhere' }}>
      {turned.map(([n, why], i) => <li key={i}>{n}: {why}</li>)}
    </ul>}
    {files.length ? <ul ref={list} id={lid} aria-label={filesLabel} style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      {files.map((x, i) => <li key={x.name + x.size + x.lastModified + i} style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, paddingInlineStart: 4 }}>
        <Icon name="file" size={14} color="var(--ink-3)" />
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', font: 'var(--fw-regular) 14px/1.4 var(--font-sans)', color: 'var(--text-primary)' }} title={x.name}>{x.name}</span>
        <span style={{ flex: 'none', font: 'var(--fw-regular) 12px/1 var(--font-mono)', color: 'var(--text-muted)' }}>{size(x.size, locale)}</span>
        <IconButton icon="x" label={removeLabel + ' ' + x.name} title={removeLabel} variant="ghost" size="sm" disabled={disabled} onClick={() => remove(i)} style={{ flex: 'none', width: 'var(--m-hit,32px)', height: 'var(--m-hit,32px)' }} />
      </li>)}
    </ul> : <span style={{ ...SMALL, color: 'var(--text-muted)' }}>{emptyLabel}</span>}
  </div>;
});
