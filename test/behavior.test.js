import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });

/* A DOM for React, set up before react-dom is loaded. */
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'Event'])
  Object.defineProperty(globalThis, k, { value: k === 'window' ? dom.window : k === 'document' ? dom.window.document : dom.window[k] ?? globalThis[k], configurable: true, writable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

const React = (await import('react')).default;
const { act } = await import('react');
const { createRoot } = await import('react-dom/client');
const ui = await import('../dist/index.js');
const h = React.createElement;

async function mount(el) {
  const box = document.createElement('div'); document.body.appendChild(box);
  const root = createRoot(box);
  await act(async () => { root.render(el); });
  return { box, root };
}
const key = (el, k, extra = {}) => act(async () => { el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra })); });
const click = el => act(async () => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); });
const $ = (box, sel) => box.querySelector(sel);

test('Button: click calls onClick, disabled does not, ref reaches the button', async () => {
  let n = 0; const ref = React.createRef();
  const { box } = await mount(h('div', null, h(ui.Button, { ref, onClick: () => n++ }, 'go'), h(ui.Button, { disabled: true, onClick: () => { n += 10; } }, 'no')));
  const [a, b] = box.querySelectorAll('button');
  await click(a); await click(b);
  assert.equal(n, 1);
  assert.equal(ref.current, a);
  assert.ok(b.disabled);
});

test('Checkbox: focusable, Space and Enter toggle, disabled does nothing', async () => {
  const seen = [];
  const { box } = await mount(h('div', null, h(ui.Checkbox, { label: 'a', onChange: v => seen.push(v) }), h(ui.Checkbox, { label: 'b', disabled: true, onChange: () => seen.push('bad') })));
  const [a, b] = box.querySelectorAll('[role=checkbox]');
  assert.equal(a.tabIndex, 0); assert.equal(b.tabIndex, -1);
  assert.equal(b.getAttribute('aria-disabled'), 'true');
  await key(a, ' '); assert.equal(a.getAttribute('aria-checked'), 'true');
  await key(a, 'Enter'); assert.equal(a.getAttribute('aria-checked'), 'false');
  await key(b, ' ');
  assert.deepEqual(seen, [true, false]);
});

test('Switch: Space toggles', async () => {
  const { box } = await mount(h(ui.Switch, { label: 'x' }));
  const s = $(box, '[role=switch]');
  assert.equal(s.tabIndex, 0);
  await key(s, ' '); assert.equal(s.getAttribute('aria-checked'), 'true');
});

test('Radio: one tab stop, arrows select and move focus', async () => {
  const got = [];
  const { box } = await mount(h(ui.Radio, { options: ['a', 'b', 'c'], defaultValue: 'a', onChange: v => got.push(v) }));
  const r = [...box.querySelectorAll('[role=radio]')];
  assert.deepEqual(r.map(x => x.tabIndex), [0, -1, -1]);
  r[0].focus();
  await key(r[0], 'ArrowDown');
  assert.equal(document.activeElement, r[1]);
  assert.deepEqual(got, ['b']);
  assert.equal(r[1].getAttribute('aria-checked'), 'true');
  await key(r[1], 'ArrowUp'); await key(r[0], 'ArrowUp');
  assert.deepEqual(got, ['b', 'a', 'c']); // wraps round
});

test('Tabs: roving tabindex, arrows, Home and End', async () => {
  const got = [];
  const { box } = await mount(h(ui.Tabs, { items: ['one', 'two', 'three'], onChange: v => got.push(v) }));
  const t = [...box.querySelectorAll('[role=tab]')];
  assert.deepEqual(t.map(x => x.tabIndex), [0, -1, -1]);
  t[0].focus();
  await key(t[0], 'ArrowRight'); assert.equal(document.activeElement, t[1]);
  await key(t[1], 'End'); assert.equal(document.activeElement, t[2]);
  await key(t[2], 'Home'); assert.equal(document.activeElement, t[0]);
  assert.deepEqual(got, ['two', 'three', 'one']);
});

test('Input: error sets aria-invalid and describedby, ref is the input', async () => {
  const ref = React.createRef();
  const { box } = await mount(h('div', null,
    h(ui.Input, { ref, label: 'Email', error: 'Required' }),
    h(ui.Input, { label: 'Name', hint: 'As on your ID' }),
    h(ui.Input, { label: 'Plain' })));
  const [a, b, c] = box.querySelectorAll('input');
  assert.equal(ref.current, a);
  assert.equal(a.getAttribute('aria-invalid'), 'true');
  assert.equal(document.getElementById(a.getAttribute('aria-describedby')).textContent, 'Required');
  assert.equal(b.getAttribute('aria-invalid'), null);
  assert.equal(document.getElementById(b.getAttribute('aria-describedby')).textContent, 'As on your ID');
  assert.equal(c.getAttribute('aria-describedby'), null);
});

test('Dialog: takes focus, Escape closes, Tab stays inside, focus returns', async () => {
  const opener = document.createElement('button'); document.body.appendChild(opener); opener.focus();
  let closed = 0;
  const el = open => h(ui.Dialog, { open, title: 'Delete?', onClose: () => closed++, footer: h('button', { id: 'last' }, 'ok') }, h('input', { id: 'first' }));
  const box = document.createElement('div'); document.body.appendChild(box);
  const root = createRoot(box);
  await act(async () => root.render(el(true)));
  const d = $(box, '[role=dialog]');
  assert.ok(d.contains(document.activeElement), 'focus moved into the dialog');
  assert.equal(document.getElementById(d.getAttribute('aria-labelledby')).textContent, 'Delete?');
  assert.equal(d.getAttribute('aria-modal'), 'true');
  const last = $(box, '#last'); last.focus();
  await key(last, 'Tab');
  assert.notEqual(document.activeElement, last);
  assert.ok(d.contains(document.activeElement), 'Tab wraps inside');
  const first = box.querySelectorAll('button')[0]; first.focus();
  await key(first, 'Tab', { shiftKey: true });
  assert.equal(document.activeElement, last, 'Shift+Tab wraps backwards');
  await key(d, 'Escape'); assert.equal(closed, 1);
  await act(async () => root.render(el(false)));
  assert.equal(document.activeElement, opener, 'focus returns to the opener');
});

test('Menu: opens to the first item, arrows move, Escape closes and returns focus', async () => {
  const { box } = await mount(h(ui.Menu, { trigger: h('button', { id: 'trig' }, 'Open'), items: [{ label: 'One' }, { label: 'Two', disabled: true }, { label: 'Three' }] }));
  const trig = $(box, '#trig');
  assert.equal($(box, '[role=menu]'), null);
  trig.focus(); await click(trig);
  const items = [...box.querySelectorAll('[role=menuitem]')];
  assert.equal(document.activeElement, items[0]);
  await key(items[0], 'ArrowDown'); assert.equal(document.activeElement, items[2], 'skips the disabled item');
  await key(items[2], 'ArrowDown'); assert.equal(document.activeElement, items[0], 'wraps');
  await key(items[0], 'End'); assert.equal(document.activeElement, items[2]);
  await key(items[2], 'Escape');
  assert.equal($(box, '[role=menu]'), null);
  assert.equal(document.activeElement, trig);
});

test('Menu: the hovered item asks for the hand-hatched fill, a disabled one does not', async () => {
  const { box } = await mount(h(ui.Menu, { items: [{ label: 'One' }, { label: 'Two', disabled: true }] }));
  const [one, two] = box.querySelectorAll('[role=menuitem]');
  const move = (type, el) => act(async () => { el.dispatchEvent(new window.MouseEvent(type, { bubbles: true })); });
  assert.equal(one.getAttribute('data-pencil'), null);
  await move('mouseover', one); assert.equal(one.getAttribute('data-pencil'), 'tint');
  await move('mouseout', one); assert.equal(one.getAttribute('data-pencil'), null);
  await move('mouseover', two); assert.equal(two.getAttribute('data-pencil'), null);
});

test('Tooltip: shows on focus and describes its trigger', async () => {
  const { box } = await mount(h(ui.Tooltip, { content: 'Saves the file' }, h('button', { id: 'b' }, 'Save')));
  const b = $(box, '#b');
  assert.equal($(box, '[role=tooltip]'), null);
  await act(async () => { b.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true })); });
  const tip = $(box, '[role=tooltip]');
  assert.ok(tip);
  assert.equal(b.getAttribute('aria-describedby'), tip.id);
});

test('focus ring is an outline in every mode (an inline box-shadow cannot hide it)', () => {
  const css = readFileSync('dist/ui.css', 'utf8');
  assert.match(css, /\.m-root :focus-visible\{outline:2px solid var\(--blue-500\)/);
});

test('Button: loading blocks clicks but keeps focus; disabled link loses its href', async () => {
  let n = 0;
  const { box } = await mount(h('div', null,
    h(ui.Button, { loading: true, onClick: () => n++, variant: 'danger' }, 'Delete'),
    h(ui.Button, { href: '/x', disabled: true }, 'Link'),
    h(ui.Button, { href: '/y' }, 'Live')));
  const b = $(box, 'button');
  assert.equal(b.getAttribute('aria-busy'), 'true');
  assert.equal(b.getAttribute('aria-disabled'), 'true');
  assert.equal(b.disabled, false, 'stays focusable');
  assert.ok($(b, '.m-spinner'));
  await click(b); assert.equal(n, 0);
  const [dead, live] = box.querySelectorAll('a');
  assert.equal(dead.getAttribute('href'), null);
  assert.equal(dead.getAttribute('aria-disabled'), 'true');
  assert.equal(dead.tabIndex, -1);
  assert.equal(live.getAttribute('href'), '/y');
});

test('Tag: the remove control is a real button and does not trigger the tag', async () => {
  let removed = 0, clicked = 0;
  const { box } = await mount(h(ui.Tag, { onClick: () => clicked++, onRemove: () => removed++, removeLabel: 'Remove filter' }, 'draft'));
  const r = $(box, 'button[aria-label="Remove filter"]');
  assert.equal(r.getAttribute('aria-label'), 'Remove filter');
  await click(r);
  assert.deepEqual([removed, clicked], [1, 0]);
  assert.equal(box.querySelectorAll('button button').length, 0, 'no button inside a button');
  await click($(box, '.m-tag-main'));
  assert.deepEqual([removed, clicked], [1, 1]);
});

test('Tag with onClick and onRemove: aria-* go to the label button, the other props stay on the span; the remove button is a 24px target', async () => {
  const ref = React.createRef(); let over = 0;
  const { box } = await mount(h(ui.Tag, { ref, id: 't', 'data-x': '1', title: 'tip', onMouseEnter: () => over++, selected: true, onClick() {}, onRemove() {}, 'aria-pressed': true, 'aria-label': 'Filtro', 'aria-describedby': 'd' }, 'Satispay'));
  const span = $(box, '#t'), main = $(span, '.m-tag-main');
  assert.equal(span.tagName, 'SPAN'); assert.equal(ref.current, span);
  for (const a of ['aria-pressed', 'aria-label', 'aria-describedby']) assert.equal(span.getAttribute(a), null, a + ' is not on the span');
  assert.equal(main.getAttribute('aria-pressed'), 'true'); assert.equal(main.getAttribute('aria-label'), 'Filtro'); assert.equal(main.getAttribute('aria-describedby'), 'd');
  assert.equal(span.getAttribute('data-x'), '1'); assert.equal(span.getAttribute('title'), 'tip'); assert.equal(main.getAttribute('data-x'), null);
  await act(async () => { span.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body })); }); assert.equal(over, 1, 'handlers stay on the span');
  /* the x is 12px; 6px of padding taken back by a -6px margin: a 24x24 target and the same tag size */
  const x = $(span, 'button[aria-label="Remove"]');
  assert.equal(x.style.padding, '6px'); assert.equal(x.style.margin, '-6px'); assert.equal($(x, 'svg').getAttribute('width'), '12');
  /* without onRemove, aria-* stay on the button itself (it is the root) */
  const { box: b } = await mount(h(ui.Tag, { onClick() {}, 'aria-pressed': false }, 'x'));
  assert.equal(b.firstChild.tagName, 'BUTTON'); assert.equal(b.firstChild.getAttribute('aria-pressed'), 'false');
});

test('Tag: the buttons inside a selected tag carry the ring hook, nothing else does; the x opacity is in the stylesheet, so focus can lift it', async () => {
  const f = () => {}, marked = async p => { const { box } = await mount(h(ui.Tag, p, 'a')); return [...box.querySelectorAll('[data-selected]')].map(n => n.className); };
  assert.deepEqual(await marked({ selected: true, onClick: f, onRemove: f }), ['m-tag-main', 'm-tag-x']);
  assert.deepEqual(await marked({ selected: true, onRemove: f }), ['m-tag-x']);
  for (const p of [{ selected: true }, { selected: true, onClick: f }, { onClick: f, onRemove: f }, { onRemove: f }, {}]) assert.deepEqual(await marked(p), [], JSON.stringify(Object.keys(p)));
  const { box } = await mount(h(ui.Tag, { selected: true, onRemove: f }, 'a'));
  assert.equal($(box, '.m-tag-x').style.opacity, '', 'an inline opacity would beat the focus rule');
  const css = readFileSync('dist/ui.css', 'utf8');
  assert.match(css, /\.m-tag-x \{ opacity: \.7; \}\s*\.m-tag-x:focus-visible \{ outline-offset: -4px; opacity: 1; \}/);
  assert.match(css, /\.m-tag-main\[data-selected\]:focus-visible, \.m-tag-x\[data-selected\]:focus-visible \{ outline-color: currentColor; \}/);
});

test('Tag: without onClick it is the same plain span; with onClick it is a real button with Enter, Space, disabled and a ref', async () => {
  const { box: p } = await mount(h(ui.Tag, { id: 'p' }, 'plain'));
  const sp = $(p, '#p');
  assert.equal(sp.tagName, 'SPAN'); assert.equal(sp.getAttribute('tabindex'), null); assert.equal(sp.getAttribute('role'), null); assert.equal(sp.getAttribute('type'), null);
  assert.equal(sp.style.cursor, 'default');
  let n = 0; const ref = React.createRef();
  const { box } = await mount(h('div', null, h(ui.Tag, { id: 'a', ref, onClick: () => n++, 'aria-label': 'Filter' }, 'open'), h(ui.Tag, { id: 'd', onClick: () => n += 10, disabled: true }, 'off')));
  const a = $(box, '#a'), d = $(box, '#d');
  assert.equal(a.tagName, 'BUTTON'); assert.equal(a.getAttribute('type'), 'button'); assert.equal(ref.current, a); assert.equal(a.tabIndex, 0);
  assert.equal(a.getAttribute('aria-label'), 'Filter');
  a.focus(); assert.equal(document.activeElement, a, 'reachable by keyboard');
  await click(a); assert.equal(n, 1);
  assert.equal(d.tagName, 'BUTTON'); assert.ok(d.disabled); await click(d); assert.equal(n, 1);
  d.focus(); assert.notEqual(document.activeElement, d, 'a disabled tag takes no focus');
  /* the browser turns Enter and Space on a button into a click; the element must be one */
  assert.equal(window.getComputedStyle(a).cursor, 'pointer');
  /* clickable and removable: two sibling buttons in a span */
  const { box: r } = await mount(h(ui.Tag, { onClick() {}, onRemove() {}, disabled: true }, 'x'));
  assert.ok([...r.querySelectorAll('button')].every(b => b.disabled)); assert.equal(r.firstChild.tagName, 'SPAN');
  assert.match(readFileSync('dist/ui.css', 'utf8'), /\.m-tag-main:focus-visible \{ outline-offset: 1px; \}/);
  assert.match(readFileSync('dist/ui.css', 'utf8'), /\.m-root :focus-visible\s*\{\s*outline:\s*2px solid var\(--blue-500\)/);
});

test('Stat: icon is placed against the corner, the figure never breaks and the label wraps at its words', async () => {
  const { box } = await mount(h(ui.Stat, { value: 'EUR 12.480,50', label: 'Incassi del mese di dicembre, al netto delle commissioni', icon: 'file', className: 'x' }));
  const root = box.firstChild, dd = $(box, 'dd'), dt = $(box, 'dt'), ic = $(box, 'span[aria-hidden=true]');
  assert.match(root.className, /m-stat/); assert.match(root.className, /x/);
  assert.equal(root.style.flexWrap, ''); // no wrapping row that drops the icon onto a line of its own
  assert.equal(dd.style.whiteSpace, 'nowrap'); assert.equal(dd.style.overflowWrap, ''); assert.equal(dd.getAttribute('title'), 'EUR 12.480,50');
  assert.equal(dt.style.overflowWrap, 'break-word');
  assert.equal($(box, 'dl').getAttribute('style').match(/--m-stat-n: (\d+)/)[1], '13', 'size follows the length of the figure');
  assert.match(dd.getAttribute('style'), /100cqw/); assert.equal($(box, 'dl').style.containerType, 'inline-size');
  assert.equal(ic.style.position, 'absolute'); assert.ok(dt.style.paddingInlineEnd, 'the label keeps clear of the icon');
  assert.match(readFileSync('dist/ui.css', 'utf8'), /:where\(\.m-stat\) \{ position: relative; \}/);
  const { box: b2 } = await mount(h(ui.Stat, { value: h('b', null, '1'), label: 'x' }));
  assert.equal($(b2, 'dd').getAttribute('title'), null);
});

test('Stat in a shrink-wrapping row: the size container says how wide it would be, and the narrowest width is on the tile, not inside it', async () => {
  /* jsdom drops contain-intrinsic-inline-size from the style object, so this reads the server markup */
  const { renderToStaticMarkup } = await import('react-dom/server');
  const s = renderToStaticMarkup(h(ui.Stat, { value: 'EUR 12.480,50', label: 'Incassi', icon: 'file' }));
  const tile = s.match(/<div[^>]*class="m-stat"[^>]*style="([^"]*)"/)[1], dl = s.match(/<dl style="([^"]*)"/)[1];
  assert.match(dl, /container-type:inline-size/); assert.match(dl, /contain-intrinsic-inline-size:calc\(var\(--m-stat-n\) \* \.64 \* 22px\)/); assert.match(dl, /--m-stat-n:13/);
  assert.doesNotMatch(dl, /min-width/, 'no floor inside the frame: content could leave the tile');
  assert.match(tile, /min-width:calc\(6rem \+ 2 \* clamp\(12px,3vw,20px\) \+ 2 \* var\(--stroke-frame\)\)/);
  assert.match(s, /<dt style="[^"]*hyphens:auto/);
  assert.match(s, /<dd title="EUR 12.480,50" style="[^"]*var\(--m-stat-n,1\)/, 'the figure reads the length from the dl');
});

test('SegmentedControl: the selected segment is brought into view again when the segments grow (web fonts after first paint), until the row is scrolled by hand', async () => {
  const P = dom.window.HTMLElement.prototype; const realRO = globalThis.ResizeObserver; const obs = [];
  globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; obs.push(this); } observe() {} unobserve() {} disconnect() { this.off = true; } };
  const fire = () => act(async () => { for (const o of obs) if (!o.off) o.cb([]); });
  const at = el => [...el.parentNode.children].indexOf(el); let w = 80, sl = 0;
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'radiogroup' ? 300 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === 'radio' ? 3 + at(this) * w : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === 'radio' ? w : 0; }, configurable: true });
  Object.defineProperty(P, 'scrollLeft', { get() { return this.getAttribute('role') === 'radiogroup' ? sl : 0; }, set(v) { if (this.getAttribute('role') === 'radiogroup') sl = v; }, configurable: true });
  try {
    const opts = ['Contanti', 'Carta di credito', 'Bonifico bancario', 'Assegno circolare', 'Satispay'];
    const { box } = await mount(h(ui.SegmentedControl, { 'aria-label': 'Pagamento', options: opts, defaultValue: 'Satispay' }));
    const g = $(box, '[role=radiogroup]'); const end = () => 3 + 4 * w + w;
    assert.ok(sl + 300 >= end(), 'in view on mount');
    /* the fonts come in: every segment is wider, Satispay is now cut at the right edge */
    w = 118; assert.ok(sl + 300 < end());
    await fire();
    assert.ok(sl + 300 >= end(), 'in view again after the segments grew'); assert.equal(g.getAttribute('data-more'), 'start');
    /* the user scrolls by hand: a later resize does not pull the row back */
    await act(async () => { g.dispatchEvent(new window.WheelEvent('wheel', { bubbles: true, deltaX: -40 })); });
    sl = 0; w = 120; await fire();
    assert.equal(sl, 0, 'a scroll by hand is left alone');
  } finally { globalThis.ResizeObserver = realRO; delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; delete P.scrollLeft; }
});

test('SegmentedControl: the in-view step runs again after document.fonts.ready, and SSR has no window access', async () => {
  const { renderToString } = await import('react-dom/server');
  assert.doesNotThrow(() => renderToString(h(ui.SegmentedControl, { 'aria-label': 'P', options: ['a', 'b'], defaultValue: 'b', name: 'p' })));
  const P = dom.window.HTMLElement.prototype; let ready; const fonts = { ready: new Promise(r => { ready = r; }) };
  Object.defineProperty(document, 'fonts', { value: fonts, configurable: true });
  const at = el => [...el.parentNode.children].indexOf(el); let w = 80, sl = 0;
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'radiogroup' ? 300 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === 'radio' ? 3 + at(this) * w : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === 'radio' ? w : 0; }, configurable: true });
  Object.defineProperty(P, 'scrollLeft', { get() { return this.getAttribute('role') === 'radiogroup' ? sl : 0; }, set(v) { if (this.getAttribute('role') === 'radiogroup') sl = v; }, configurable: true });
  try {
    await mount(h(ui.SegmentedControl, { 'aria-label': 'P', options: ['Contanti', 'Carta di credito', 'Bonifico bancario', 'Assegno circolare', 'Satispay'], defaultValue: 'Satispay' }));
    w = 118; assert.ok(sl + 300 < 3 + 5 * w);
    await act(async () => { ready(); await fonts.ready; });
    assert.ok(sl + 300 >= 3 + 5 * w, 'in view once the fonts are ready');
  } finally { delete document.fonts; delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; delete P.scrollLeft; }
});

test('SegmentedControl: a row that does not fit fades its edges and keeps the selected segment in view, at once on mount and on change; none of it when it fits', async () => {
  const P = dom.window.HTMLElement.prototype;
  const at = el => [...el.parentNode.children].indexOf(el);
  const set = { scrollLeft: 0 }; const calls = [];
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'radiogroup' ? 200 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === 'radio' ? at(this) * 100 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === 'radio' ? 100 : 0; }, configurable: true });
  Object.defineProperty(P, 'scrollLeft', { get() { return set.scrollLeft; }, set(v) { set.scrollLeft = v; calls.push(['set', v]); }, configurable: true });
  P.scrollTo = function (o) { calls.push(['smooth', o.left, o.behavior]); set.scrollLeft = o.left; };
  const real = window.matchMedia; window.matchMedia = q => ({ matches: /reduce/.test(q) && window.__reduce === true, addEventListener() {}, removeEventListener() {} });
  try {
    const opts = ['Contanti', 'Carta di credito', 'Bonifico bancario', 'Assegno', 'Satispay'];
    const App = ({ v }) => h(ui.SegmentedControl, { 'aria-label': 'Pagamento', options: opts, value: v, onChange() {} });
    const { box, root } = await mount(h(App, { v: 'Bonifico bancario' }));
    const g = $(box, '[role=radiogroup]');
    assert.ok(g.style.overflowX === 'auto', 'it scrolls');
    assert.match(g.style.maskImage || g.style.webkitMaskImage || '', /linear-gradient/, 'edge fade is the cue');
    assert.equal(g.getAttribute('data-more'), 'both', 'segments are hidden on both sides of the selected one');
    assert.ok(set.scrollLeft > 0, 'the selected segment is scrolled to on mount');
    assert.deepEqual(calls[0].slice(0, 1), ['set'], 'mount is not animated');
    assert.ok(set.scrollLeft + 200 >= 300, 'its right edge is inside the box');
    calls.length = 0; set.scrollLeft = 0;
    await act(async () => { root.render(h(App, { v: 'Satispay' })); });
    assert.equal(calls[0][0], 'smooth'); assert.equal(calls[0][2], 'smooth'); assert.ok(set.scrollLeft >= 400 + 100 + 36 - 200);
    calls.length = 0; set.scrollLeft = 0; window.__reduce = true;
    await act(async () => { root.render(h(App, { v: 'Assegno' })); });
    assert.equal(calls[0][0], 'set', 'reduced motion: no smooth scrolling'); assert.ok(set.scrollLeft > 0);
    delete window.__reduce;
    /* fits: no scroll box, no fade, no scrolling */
    Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'radiogroup' ? 900 : 0; }, configurable: true });
    calls.length = 0; set.scrollLeft = 0;
    const { box: f } = await mount(h(App, { v: 'Satispay' }));
    const fg = $(f, '[role=radiogroup]');
    assert.notEqual(fg.style.overflowX, 'auto'); assert.equal(fg.style.maskImage || '', ''); assert.equal(fg.getAttribute('data-more'), null); assert.deepEqual(calls, []);
  } finally { window.matchMedia = real; delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; delete P.scrollLeft; delete P.scrollTo; delete window.__reduce; }
});

test('Table: clickable rows are keyboard reachable, headers have scope', async () => {
  const got = [];
  const { box } = await mount(h(ui.Table, { columns: [{ key: 'n', label: 'Name' }], rows: [{ id: 1, n: 'a' }, { id: 2, n: 'b' }], onRowClick: r => got.push(r.id) }));
  assert.equal($(box, 'th').getAttribute('scope'), 'col');
  const rows = box.querySelectorAll('tbody tr');
  assert.deepEqual([...rows].map(r => r.tabIndex), [0, 0]);
  await key(rows[1], 'Enter'); await key(rows[0], ' ');
  assert.deepEqual(got, [2, 1]);
});

test('reduced motion: transitions and the spinner switch off', () => {
  const css = readFileSync('dist/ui.css', 'utf8');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)') && css.includes('transition-duration: .01ms !important'));
  assert.ok(css.includes('.m-spinner { animation: none !important'));
});

test('Select: a listbox at least as wide as the field, growing to fit its options; arrows, Enter, Escape, type to jump', async () => {
  const got = [];
  const { box } = await mount(h(ui.Select, { label: 'Pen', options: ['HB', '2B', { value: 'long', label: 'a very long option label' }, 'Zed'], onChange: v => got.push(v), name: 'pen' }));
  const b = $(box, '[role=combobox]');
  assert.equal(b.getAttribute('aria-expanded'), 'false');
  assert.equal(b.textContent, 'HB');
  assert.equal($(box, 'input[type=hidden]').value, 'HB');
  b.focus(); await key(b, 'ArrowDown');
  assert.equal(b.getAttribute('aria-expanded'), 'true');
  const lb = $(box, '[role=listbox]');
  const ps = lb.parentNode.getAttribute('style');
  assert.match(ps, /min-width:\s*100%/);   // never narrower than the field...
  assert.match(ps, /width:\s*max-content/); // ...but grows to fit the longest option
  assert.equal(box.querySelectorAll('[role=option]').length, 4);
  await key(b, 'ArrowDown'); await key(b, 'Enter');
  assert.deepEqual(got, ['2B']);
  assert.equal(b.textContent, '2B');
  assert.equal($(box, '[role=listbox]'), null);
  await key(b, 'ArrowDown'); await key(b, 'z'); await key(b, 'Enter');
  assert.deepEqual(got, ['2B', 'Zed']);
  await key(b, 'ArrowDown'); await key(b, 'Escape');
  assert.equal($(box, '[role=listbox]'), null);
  await click(b); const opt = box.querySelectorAll('[role=option]')[2]; await click(opt);
  assert.deepEqual(got, ['2B', 'Zed', 'long']);
});

test('Pagination: shows as many pages as the width allows, dropping first and last when very narrow', async () => {
  let navW = 0;
  const P = dom.window.HTMLElement.prototype;
  Object.defineProperty(P, 'clientWidth', { get() { return this.tagName === 'NAV' ? navW : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.tagName === 'BUTTON' ? 32 : 0; }, configurable: true });
  const labels = async w => { navW = w; const { box } = await mount(h(ui.Pagination, { count: 40, defaultPage: 20 })); return [...box.querySelectorAll('nav > *')].slice(1, -1).map(n => n.textContent); };
  try {
    assert.deepEqual(await labels(0), ['01', '…', '19', '20', '21', '…', '40']);   // unmeasured: the default seven
    assert.deepEqual(await labels(400), ['01', '…', '19', '20', '21', '…', '40']);
    assert.deepEqual(await labels(300), ['01', '…', '19', '20', '21', '…', '40']);   // 28px squares: still the full seven
    assert.deepEqual(await labels(260), ['01', '…', '20', '21', '…', '40']);         // six slots
    assert.deepEqual(await labels(230), ['01', '…', '20', '…', '40']);               // five slots
    assert.deepEqual(await labels(279), ['01', '…', '19', '20', '21', '…', '40']);   // a 320px phone: 2px gaps keep three in the middle
    assert.deepEqual(await labels(180), ['…', '20', '21', '…']);                     // four: no first or last
    assert.deepEqual(await labels(150), ['…', '20', '…']);                           // three
  } finally { delete P.clientWidth; delete P.offsetWidth; }
});

test('Tabs: a row wider than its space fades the hidden edge and keeps the selected tab in view', async () => {
  const P = dom.window.HTMLElement.prototype;
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'tablist' ? 200 : 0; }, configurable: true });
  const at = el => [...el.parentNode.children].indexOf(el);
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === 'tab' ? at(this) * 100 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === 'tab' ? 100 : 0; }, configurable: true });
  try {
    const { box } = await mount(h(ui.Tabs, { items: ['a', 'b', 'c', 'd', 'e', 'f'] }));
    const t = $(box, '[role=tablist]');
    assert.equal(t.getAttribute('data-more'), 'end');
    assert.ok(t.hasAttribute('data-scrolls'));
    assert.match(t.getAttribute('style'), /overflow-x: auto/);
    /* a row that fits is not a scroll box, so nothing clips it, whatever scrollWidth says (pencil strokes count in it) */
    const { box: two } = await mount(h(ui.Tabs, { items: ['a', 'b'] }));
    const u = $(two, '[role=tablist]');
    assert.equal(u.getAttribute('data-more'), null); assert.equal(u.getAttribute('data-scrolls'), null);
    assert.doesNotMatch(u.getAttribute('style'), /overflow|mask/);
    const { box: w } = await mount(h(ui.Tabs, { wrap: true, items: ['a', 'b', 'c', 'd', 'e', 'f'] }));
    assert.match($(w, '[role=tablist]').getAttribute('style'), /flex-wrap: wrap/);
    assert.equal($(w, '[role=tablist]').getAttribute('data-more'), null);
  } finally { delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; }
});

test('Stepper auto: a row, a column when narrow with more than 5 steps or very narrow', async () => {
  let W = 0;
  const P = dom.window.HTMLElement.prototype;
  Object.defineProperty(P, 'clientWidth', { get() { return String(this.className).includes('m-stepper') ? W : 0; }, configurable: true });
  const steps = n => Array.from({ length: n }, (_, i) => ({ label: 's' + i }));
  const dir = async (w, n, o) => { W = w; const { box } = await mount(h(ui.Stepper, { steps: steps(n), orientation: o })); return $(box, '[data-pencil=v-flow]') ? 'column' : 'row'; };
  try {
    assert.equal(await dir(0, 8), 'row');           // unmeasured
    assert.equal(await dir(700, 8), 'row');         // wide: any number of steps
    assert.equal(await dir(320, 5), 'row');         // narrow, 5 steps: smaller row
    assert.equal(await dir(320, 6), 'column');      // narrow, 6 steps
    assert.equal(await dir(240, 4), 'column');      // too narrow for any row
    assert.equal(await dir(700, 3, 'vertical'), 'column');
    assert.equal(await dir(320, 8, 'horizontal'), 'row');
  } finally { delete P.clientWidth; }
});

/* ---- T455: names and rest props ---- */
const nameOf = el => {
  const by = el.getAttribute('aria-labelledby');
  if (by) return by.split(' ').map(i => document.getElementById(i).textContent).join(' ');
  return el.getAttribute('aria-label');
};

test('Checkbox and Switch: named by their label or by aria-label, one toggle per click, rest on the focusable element', async () => {
  const seen = [];
  const { box } = await mount(h('div', null,
    h(ui.Checkbox, { label: 'Buy milk', onChange: v => seen.push(v), 'data-testid': 'c1', id: 'c1' }),
    h(ui.Checkbox, { 'aria-label': 'Done: Walk dog', onChange: v => seen.push(v) }),
    h(ui.Switch, { 'aria-label': 'Reminders', 'aria-describedby': 'x', invalid: true, required: true }),
    h(ui.Switch, { label: 'Sync' })));
  const [c1, c2] = box.querySelectorAll('[role=checkbox]'); const [s1, s2] = box.querySelectorAll('[role=switch]');
  assert.equal(nameOf(c1), 'Buy milk'); assert.equal(nameOf(c2), 'Done: Walk dog');
  assert.equal(c1.id, 'c1'); assert.equal(c1.getAttribute('data-testid'), 'c1');
  assert.equal(c2.getAttribute('aria-labelledby'), null);
  assert.equal(nameOf(s1), 'Reminders'); assert.equal(nameOf(s2), 'Sync');
  assert.equal(s1.getAttribute('aria-describedby'), 'x'); assert.equal(s1.getAttribute('aria-invalid'), 'true'); assert.equal(s1.getAttribute('aria-required'), 'true');
  assert.equal(c1.parentElement.tagName, 'LABEL'); // className, style and ref stay on the label
  await click(c1); assert.deepEqual(seen, [true]); // one click, one toggle
  await click(c1.parentElement.querySelector('span:last-child')); assert.deepEqual(seen, [true, false]); // click on the label text too
  await key(c2, ' '); assert.deepEqual(seen, [true, false, true]);
});

test('Checkbox, Switch, Radio: name posts a hidden input; Radio group and options are named', async () => {
  const { box } = await mount(h('form', null,
    h(ui.Checkbox, { label: 'a', name: 'terms', defaultChecked: true, value: 'yes' }), h(ui.Checkbox, { label: 'b', name: 'off' }),
    h(ui.Switch, { label: 'c', name: 'sw', defaultChecked: true }),
    h(ui.Radio, { options: ['x', { value: 'y', label: 'Why' }], defaultValue: 'y', name: 'pick', 'aria-label': 'Letter', id: 'grp', 'data-k': '1' })));
  const f = new window.FormData(box.firstChild);
  assert.equal(f.get('terms'), 'yes'); assert.equal(f.get('off'), null); assert.equal(f.get('sw'), 'on'); assert.equal(f.get('pick'), 'y');
  const g = $(box, '[role=radiogroup]');
  assert.equal(g.getAttribute('aria-label'), 'Letter'); assert.equal(g.id, 'grp'); assert.equal(g.getAttribute('data-k'), '1');
  assert.deepEqual([...box.querySelectorAll('[role=radio]')].map(nameOf), ['x', 'Why']);
});

test('Checkbox: disabled and invalid state, rest handlers still run', async () => {
  let focused = 0;
  const { box } = await mount(h(ui.Checkbox, { label: 'a', invalid: true, onFocus: () => focused++ }));
  const c = $(box, '[role=checkbox]');
  assert.equal(c.getAttribute('aria-invalid'), 'true');
  await act(async () => { c.focus(); }); assert.equal(focused, 1);
});

test('Card and Tag: pass aria-*, id and data-* to the root', async () => {
  const { box } = await mount(h('div', null, h(ui.Card, { title: 't', 'aria-label': 'Stat', id: 'k', 'data-x': '1', role: 'group' }), h(ui.Tag, { 'aria-label': 'Filter', id: 'g', 'data-y': '2' }, 'x')));
  const c = $(box, '#k'), t = $(box, '#g');
  assert.equal(c.getAttribute('aria-label'), 'Stat'); assert.equal(c.getAttribute('role'), 'group'); assert.equal(c.getAttribute('data-x'), '1');
  assert.equal(t.getAttribute('aria-label'), 'Filter'); assert.equal(t.getAttribute('data-y'), '2');
  assert.ok(c.getAttribute('data-pencil'), 'own drawing hooks kept');
});

test('Tabs and TabPanel: ids pair up, only the active panel shows and is a tab stop', async () => {
  const App = () => { const [v, setV] = React.useState('a'); return h('div', null,
    h(ui.Tabs, { id: 'views', items: ['a', { id: 'b c', label: 'B' }], value: v, onChange: setV }),
    h(ui.TabPanel, { tabs: 'views', for: 'a', active: v === 'a' }, 'one'), h(ui.TabPanel, { tabs: 'views', for: 'b c', active: v === 'b c' }, 'two')); };
  const { box } = await mount(h(App));
  const t = [...box.querySelectorAll('[role=tab]')], p = [...box.querySelectorAll('[role=tabpanel]')];
  assert.equal($(box, '[role=tablist]').id, 'views');
  for (let i = 0; i < 2; i++) {
    assert.equal(document.getElementById(t[i].getAttribute('aria-controls')), p[i]);
    assert.equal(document.getElementById(p[i].getAttribute('aria-labelledby')), t[i]);
  }
  assert.ok(!/\s/.test(t[1].id));
  assert.deepEqual(p.map(x => x.hidden), [false, true]); assert.deepEqual(p.map(x => x.tabIndex), [0, -1]);
  t[0].focus(); await key(t[0], 'ArrowRight');
  assert.equal(document.activeElement, t[1]);
  assert.deepEqual(p.map(x => x.hidden), [true, false]);
});

test('Tabs without an id: no aria-controls to a panel that is not there', async () => {
  const { box } = await mount(h(ui.Tabs, { items: ['a', 'b'] }));
  assert.equal($(box, '[role=tab]').getAttribute('aria-controls'), null);
});

test('SkipLink: first tab stop, takes the content in focus; VisuallyHidden is clipped but present', async () => {
  const { box } = await mount(h('div', null, h(ui.SkipLink, {}), h('button', null, 'x'), h(ui.Layout, { header: 'H' }, h(ui.VisuallyHidden, null, 'Hidden words'))));
  const a = $(box, 'a.m-skip'), main = $(box, 'main');
  assert.equal(a.getAttribute('href'), '#main'); assert.equal(main.id, 'main'); assert.equal(main.getAttribute('tabindex'), '-1');
  assert.equal(box.querySelector('a, button, [tabindex="0"]'), a, 'first focusable in order');
  await click(a); assert.equal(document.activeElement, main);
  const v = [...box.querySelectorAll('span')].find(x => x.textContent === 'Hidden words');
  assert.ok(v && v.getAttribute('style').includes('clip') && v.style.position === 'absolute' && v.style.width === '1px');
  const { box: b2 } = await mount(h('div', null, h(ui.SkipLink, { href: '#c' }, 'Jump'), h(ui.Layout, { contentId: 'c', contentAs: 'div' }, 'x')));
  await click($(b2, 'a')); assert.equal(document.activeElement.id, 'c');
});

test('Stat: label is read before the value, trend has arrow and words, icon is hidden', async () => {
  const { box } = await mount(h(ui.Stat, { value: '42', label: 'Open notes', icon: 'file', delta: '+3', trend: 'up', hint: 'since Monday' }));
  const kids = [...box.querySelectorAll('dl > *')].map(x => x.tagName + ':' + x.textContent);
  assert.deepEqual(kids, ['DT:Open notes', 'DD:42', 'DD:Up: +3', 'DD:since Monday']);
  assert.ok(box.querySelector('span[aria-hidden=true] svg'), 'icon is decoration');
  assert.ok($(box, 'dd svg'), 'trend arrow');
  const { box: b2 } = await mount(h(ui.Stat, { value: 1, label: 'x', delta: '0', trend: 'flat', trendLabel: 'Steady' }));
  assert.match(b2.textContent, /Steady: 0/);
  const { box: b3 } = await mount(h(ui.Stat, { value: 1, label: 'x' }));
  assert.equal(b3.querySelectorAll('dd').length, 1);
});

test('List and ListItem: ul/li, divider between rows, content as button or link, actions in reading order, done and selected', async () => {
  let clicked = 0;
  const { box } = await mount(h(ui.List, { 'aria-label': 'Tasks', divided: true, gap: 2 },
    h(ui.ListItem, { key: 'a', leading: h(ui.Checkbox, { 'aria-label': 'Buy milk', defaultChecked: true }), done: true, meta: 'Mon', revealActions: true, actions: [h(ui.IconButton, { key: 'e', icon: 'check', label: 'Edit Buy milk' }), h(ui.IconButton, { key: 'd', icon: 'x', label: 'Delete Buy milk' })] }, 'Buy milk'),
    h(ui.ListItem, { key: 'b', onClick: () => clicked++, selected: true }, 'Walk dog'),
    h(ui.ListItem, { key: 'c', href: '/c' }, 'Read')));
  const ul = $(box, 'ul'); assert.equal(ul.getAttribute('aria-label'), 'Tasks');
  const li = [...ul.children]; assert.deepEqual(li.map(x => x.tagName), ['LI', 'LI', 'LI']);
  assert.deepEqual(li.map(x => x.querySelectorAll('[data-pencil="h-flow"]').length), [0, 1, 1]); // none above the first row
  assert.equal(li[0].querySelector('.m-li-main button, .m-li-main a'), null, 'plain row has no control in the content');
  assert.match(li[0].querySelector('.m-li-main span').getAttribute('style'), /line-through/);
  assert.deepEqual([...li[0].querySelectorAll('[role=checkbox], button')].map(x => x.getAttribute('aria-label')), ['Buy milk', 'Edit Buy milk', 'Delete Buy milk']);
  assert.ok(li[0].className.includes('m-li-reveal'));
  const btn = li[1].querySelector('button.m-li-ctl'); await click(btn); assert.equal(clicked, 1);
  assert.equal(li[1].getAttribute('aria-current'), 'true');
  assert.equal(li[2].querySelector('a.m-li-ctl').getAttribute('href'), '/c');
  const { box: b2 } = await mount(h(ui.List, { as: 'ol' }, h(ui.ListItem, null, 'x')));
  assert.ok($(b2, 'ol > li'));
});

test('EmptyState: real heading, hidden icon, live is a status region, action is a normal control', async () => {
  const { box } = await mount(h('div', null,
    h(ui.EmptyState, { title: 'No notes', headingLevel: 2, action: h(ui.Button, null, 'Add') }, 'Write one.'),
    h(ui.EmptyState, { title: 'No results', live: true, framed: true, size: 'sm' }),
    h(ui.EmptyState, { icon: '', title: 'Plain' })));
  const [a, b, c] = [...box.firstChild.children];
  assert.equal(a.querySelector('h2').textContent, 'No notes'); assert.equal(a.getAttribute('role'), null);
  assert.ok(a.querySelector('span[aria-hidden=true] svg')); assert.ok(a.querySelector('button'));
  assert.equal(b.getAttribute('role'), 'status'); assert.ok(b.querySelector('h3')); assert.equal(b.getAttribute('data-pencil'), 'box-light dashed');
  assert.equal(c.querySelector('svg'), null);
});

test('PageHeader: one heading of its level, focusable by headingRef, eyebrow and description are not headings', async () => {
  const hr = React.createRef();
  const { box } = await mount(h(ui.PageHeader, { eyebrow: 'Sheet 01', title: h(React.Fragment, null, 'Good ', h('em', null, 'morning')), description: 'Today', actions: h(ui.Button, null, 'New'), breadcrumb: h(ui.Breadcrumb, { items: [{ label: 'Home' }] }), headingRef: hr }));
  assert.equal(box.querySelectorAll('h1,h2,h3,h4,h5,h6').length, 1);
  const hd = $(box, 'h1'); assert.equal(hr.current, hd); assert.equal(hd.tabIndex, -1); assert.ok(hd.querySelector('em'));
  assert.equal($(box, 'header').tagName, 'HEADER');
  hr.current.focus(); assert.equal(document.activeElement, hd);
  const { box: b2 } = await mount(h(ui.PageHeader, { title: 'T', level: 2 })); assert.ok($(b2, 'h2'));
});

test('SegmentedControl: radiogroup, one tab stop, arrows and Home/End move and select, name posts the value', async () => {
  const got = [];
  const { box } = await mount(h('form', null, h(ui.SegmentedControl, { 'aria-label': 'Sheet', options: ['ink', { value: 'blueprint', label: 'Blue' }, 'pencil'], defaultValue: 'ink', name: 'sheet', onChange: v => got.push(v) })));
  const g = $(box, '[role=radiogroup]'), r = [...g.querySelectorAll('[role=radio]')];
  assert.equal(g.getAttribute('aria-label'), 'Sheet');
  assert.deepEqual(r.map(x => x.tabIndex), [0, -1, -1]); assert.deepEqual(r.map(x => x.getAttribute('aria-checked')), ['true', 'false', 'false']);
  r[0].focus();
  await key(r[0], 'ArrowRight'); assert.ok(document.activeElement === r[1], 'right');
  await key(r[1], 'End'); assert.ok(document.activeElement === r[2], 'end');
  await key(r[2], 'ArrowRight'); assert.ok(document.activeElement === r[0], 'wraps');
  await key(r[0], 'ArrowLeft'); await key(r[2], 'Home');
  assert.deepEqual(got, ['blueprint', 'pencil', 'ink', 'pencil', 'ink']);
  assert.equal(new window.FormData(box.firstChild).get('sheet'), 'ink');
  await click(r[1]); assert.equal(r[1].getAttribute('aria-checked'), 'true'); assert.deepEqual(r.map(x => x.tabIndex), [-1, 0, -1]);
});

test('SegmentedControl: disabled does nothing and has no tab stop', async () => {
  let n = 0;
  const { box } = await mount(h(ui.SegmentedControl, { options: ['a', 'b'], disabled: true, onChange: () => n++, 'aria-label': 'x' }));
  const r = [...box.querySelectorAll('[role=radio]')];
  await click(r[1]); await key(r[0], 'ArrowRight');
  assert.equal(n, 0); assert.deepEqual(r.map(x => x.tabIndex), [-1, -1]);
});

/* ---- review fixes ---- */
test('Card and Tag: consumer mouse handlers run alongside the hover drawing', async () => {
  const log = [];
  const { box } = await mount(h('div', null, h(ui.Card, { title: 't', interactive: true, id: 'k', onMouseEnter: () => log.push('card-in'), onMouseLeave: () => log.push('card-out') }),
    h(ui.Tag, { id: 'g', onClick: () => log.push('click'), onMouseEnter: () => log.push('tag-in'), onMouseLeave: () => log.push('tag-out') }, 'x')));
  const c = $(box, '#k'), t = $(box, '#g');
  const ev = (el, type) => act(async () => { el.dispatchEvent(new window.MouseEvent(type, { bubbles: false })); });
  assert.equal(t.getAttribute('data-pencil'), 'box-light dashed');
  await ev(t, 'mouseover'); // React listens to mouseover/out for enter/leave
  await act(async () => { t.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body })); c.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body })); });
  assert.ok(log.includes('tag-in') && log.includes('card-in'), log.join());
  assert.equal(t.getAttribute('data-pencil'), 'box'); assert.equal(c.getAttribute('data-pencil'), 'box');
  await act(async () => { t.dispatchEvent(new window.MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body })); });
  assert.ok(log.includes('tag-out')); assert.equal(t.getAttribute('data-pencil'), 'box-light dashed');
  await click(t); assert.ok(log.includes('click'));
});

test('Checkbox: controlled (follows the prop), disabled (no toggle, no tab stop); Switch: Space and Enter', async () => {
  const seen = [];
  const C = () => { const [v, setV] = React.useState(false); return h('div', null, h(ui.Checkbox, { label: 'c', checked: v, onChange: n => { seen.push(n); }, id: 'ctl' }), h('button', { id: 'set', onClick: () => setV(true) }, 's')); };
  const { box } = await mount(h(C));
  const c = $(box, '#ctl');
  await key(c, ' '); assert.deepEqual(seen, [true]); assert.equal(c.getAttribute('aria-checked'), 'false', 'a controlled box waits for its parent');
  await click($(box, '#set')); assert.equal(c.getAttribute('aria-checked'), 'true');
  const sw = []; const { box: b2 } = await mount(h('div', null, h(ui.Switch, { label: 's', onChange: v => sw.push(v) }), h(ui.Switch, { label: 'd', disabled: true, onChange: () => sw.push('bad') })));
  const [s1, s2] = b2.querySelectorAll('[role=switch]');
  await key(s1, ' '); await key(s1, 'Enter'); await key(s2, ' '); await click(s2);
  assert.deepEqual(sw, [true, false]); assert.equal(s2.tabIndex, -1); assert.equal(s2.getAttribute('aria-disabled'), 'true');
  const { box: b3 } = await mount(h(ui.Checkbox, { label: 'x', disabled: true, onChange: () => sw.push('bad') }));
  await click($(b3, '[role=checkbox]')); assert.deepEqual(sw, [true, false]);
});

test('SkipLink: a malformed escape in the hash does not throw', async () => {
  const { box } = await mount(h('div', null, h(ui.SkipLink, { href: '#%E0%A4%A' }), h('main', { id: '%E0%A4%A' }, 'x')));
  await click($(box, 'a')); assert.equal(document.activeElement.id, '%E0%A4%A');
  const { box: b2 } = await mount(h(ui.SkipLink, { href: '#nothing-here' })); await click($(b2, 'a')); // no target: nothing happens
});

test('TabPanel: no Tabs id gives no ids; tab ids that differ never share a dom id; uncontrolled Tabs still pair', async () => {
  const { box } = await mount(h('div', null, h(ui.TabPanel, { for: 'a', active: true }, 'x')));
  const p = $(box, '[role=tabpanel]'); assert.ok(!p.id && !p.getAttribute('aria-labelledby'));
  const { box: b2 } = await mount(h('div', null, h(ui.Tabs, { id: 'u', items: ['a b', 'a_b', 'a-b', 'a.b'], defaultValue: 'a_b' }),
    ['a b', 'a_b', 'a-b', 'a.b'].map(id => h(ui.TabPanel, { key: id, tabs: 'u', for: id, active: id === 'a_b' }, id))));
  const t = [...b2.querySelectorAll('[role=tab]')], pl = [...b2.querySelectorAll('[role=tabpanel]')];
  assert.equal(new Set(t.map(x => x.id)).size, 4); assert.equal(new Set(pl.map(x => x.id)).size, 4);
  t.forEach((x, i) => { assert.ok(!/\s/.test(x.id)); assert.equal(document.getElementById(x.getAttribute('aria-controls')), pl[i]); assert.equal(pl[i].getAttribute('aria-labelledby'), x.id); });
  assert.deepEqual(t.map(x => x.getAttribute('aria-selected')), ['false', 'true', 'false', 'false']);
});

test('Tabs: aria-label reaches the tablist', async () => {
  const { box } = await mount(h(ui.Tabs, { items: ['a'], 'aria-label': 'Views' }));
  assert.equal($(box, '[role=tablist]').getAttribute('aria-label'), 'Views');
});

test('SegmentedControl: no options, arrow keys do nothing and do not throw', async () => {
  const { box } = await mount(h(ui.SegmentedControl, { options: [], 'aria-label': 'x' }));
  await key($(box, '[role=radiogroup]'), 'ArrowRight'); await key($(box, '[role=radiogroup]'), 'End');
  assert.ok($(box, '[role=radiogroup]'));
});

test('List: divided with the default gap puts a valid offset, rows in a Fragment count as rows, the control fills the row', async () => {
  const { box } = await mount(h(ui.List, { divided: true, 'aria-label': 'l' },
    h(React.Fragment, null, h(ui.ListItem, { key: 'a' }, 'a'), h(ui.ListItem, { key: 'b', onClick() {} }, 'b')), h(ui.ListItem, { key: 'c' }, 'c')));
  const li = [...$(box, 'ul').children];
  assert.deepEqual(li.map(x => x.querySelectorAll('[data-pencil="h-flow"]').length), [0, 1, 1]);
  assert.match($(box, 'ul').getAttribute('style'), /--m-list-gap:\s*0px/);
  assert.ok(!/--m-list-gap:\s*var\(--space-0\)/.test($(box, 'ul').getAttribute('style')));
  const ctl = $(box, '.m-li-ctl'), cs = ctl.getAttribute('style');
  assert.match(cs, /align-self:\s*stretch/); assert.match(cs, /padding:\s*8px 0/);
  const { box: b2 } = await mount(h(ui.List, { divided: true, gap: 4 }, h(ui.ListItem, { key: 'a' }, 'a'), h(ui.ListItem, { key: 'b' }, 'b')));
  assert.match($(b2, 'ul').getAttribute('style'), /--m-list-gap:\s*var\(--space-4\)/);
});

test('PageHeader and EmptyState: heading levels are clamped to 1..6; invalid Checkbox and Switch draw red in pencil', async () => {
  const { box } = await mount(h('div', null, h(ui.PageHeader, { title: 'a', level: 9 }), h(ui.PageHeader, { title: 'b', level: 0 }), h(ui.EmptyState, { title: 'c', headingLevel: 12 }), h(ui.EmptyState, { title: 'd', headingLevel: -3 }),
    h(ui.Checkbox, { label: 'x', invalid: true }), h(ui.Switch, { label: 'y', invalid: true })));
  assert.deepEqual([...box.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(x => x.tagName), ['H6', 'H1', 'H6', 'H1']);
  assert.equal($(box, '[role=checkbox]').getAttribute('data-pencil'), 'box-red'); assert.equal($(box, '[role=switch]').getAttribute('data-pencil'), 'box-red');
});

test('Textarea: label is bound, hint/error/counter describe it, invalid and required, ref is the textarea, onChange runs', async () => {
  const ref = React.createRef(); let seen = '';
  const { box } = await mount(h('div', null,
    h(ui.Textarea, { ref, label: 'Notes', hint: 'Keep it short', maxLength: 20, required: true, defaultValue: 'abc', rows: 5, onChange: e => { seen = e.target.value; } }),
    h(ui.Textarea, { label: 'Bad', error: 'Too short' }),
    h(ui.Textarea, { label: 'Flag', invalid: true }),
    h(ui.Textarea, { 'aria-label': 'bare', disabled: true })));
  const [a, b, c, d] = box.querySelectorAll('textarea'), labels = box.querySelectorAll('label');
  assert.equal(ref.current, a); assert.equal(a.rows, 5); assert.equal(a.maxLength, 20); assert.ok(a.required);
  assert.equal(labels[0].getAttribute('for'), a.id); assert.equal(a.getAttribute('aria-invalid'), null);
  const ids = a.getAttribute('aria-describedby').split(' ').map(i => document.getElementById(i).textContent);
  assert.deepEqual(ids, ['Keep it short', '3/20']);
  await act(async () => { const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; set.call(a, 'hello'); a.dispatchEvent(new window.Event('input', { bubbles: true })); });
  assert.equal(seen, 'hello'); assert.equal(document.getElementById(a.getAttribute('aria-describedby').split(' ')[1]).textContent, '5/20');
  assert.equal(b.getAttribute('aria-invalid'), 'true'); const e = document.getElementById(b.getAttribute('aria-describedby')); assert.equal(e.textContent, 'Too short'); assert.equal(e.getAttribute('role'), 'alert');
  assert.equal(c.getAttribute('aria-invalid'), 'true'); assert.equal(c.getAttribute('aria-describedby'), null);
  assert.equal(b.parentElement.getAttribute('data-pencil'), 'box-red'); assert.equal(a.parentElement.getAttribute('data-pencil'), 'box-light field');
  assert.ok(d.disabled); assert.equal(d.getAttribute('aria-label'), 'bare');
});

test('Textarea: autoSize sets a height from the content and stops at maxRows; controlled value counts', async () => {
  const { box } = await mount(h('div', null, h(ui.Textarea, { autoSize: true, maxRows: 2, 'aria-label': 'g', defaultValue: 'x' }), h(ui.Textarea, { 'aria-label': 'c', value: 'four', maxLength: 10, onChange() {} })));
  const [a, c] = box.querySelectorAll('textarea');
  assert.match(a.getAttribute('style'), /height:/); assert.match(a.getAttribute('style'), /resize:\s*none/);
  assert.match(c.getAttribute('style'), /resize:\s*vertical/); assert.ok(box.textContent.endsWith('4/10'));
});

test('Alert: role and word per variant, icon hidden, optional title, dismiss is a named button, role and rest props pass through', async () => {
  const ref = React.createRef(); let closed = 0;
  const { box } = await mount(h('div', null,
    h(ui.Alert, { ref, variant: 'error', title: 'Could not save', onDismiss: () => { closed++; } }, 'Try again.'),
    h(ui.Alert, { variant: 'warning', title: 'w' }), h(ui.Alert, { variant: 'success', title: 's' }), h(ui.Alert, { title: 'i', id: 'ax', 'data-k': '1' }),
    h(ui.Alert, { variant: 'info', role: 'note', dismissLabel: 'Chiudi', onDismiss() {} }, 'No title'), h(ui.Alert, { variant: 'nope' }, 'x')));
  const al = [...box.firstChild.children];
  assert.equal(ref.current, al[0]);
  assert.deepEqual(al.map(x => x.getAttribute('role')), ['alert', 'alert', 'status', 'status', 'note', 'status']);
  assert.deepEqual(al.slice(0, 4).map(x => x.textContent.split(':')[0]), ['Error', 'Warning', 'Success', 'Information']);
  assert.ok(al[0].querySelector('span[aria-hidden=true] svg')); assert.equal(al[3].id, 'ax'); assert.equal(al[3].getAttribute('data-k'), '1');
  assert.equal(al[1].querySelector('button'), null);
  const btn = al[0].querySelector('button'); assert.equal(btn.getAttribute('aria-label'), 'Dismiss'); assert.equal(btn.type, 'button');
  await click(btn); assert.equal(closed, 1);
  assert.equal(al[4].querySelector('button').getAttribute('aria-label'), 'Chiudi'); assert.ok(al[4].textContent.includes('No title'));
});

test('Textarea and Alert render in all three modes with the mode attribute', async () => {
  for (const mode of ['ink', 'pencil', 'blueprint']) {
    const { box } = await mount(h(ui.MatitaProvider, { mode }, h(ui.Textarea, { label: 'a' }), h(ui.Alert, { title: 't', mode })));
    assert.ok($(box, 'textarea')); assert.ok($(box, '[role=status]'));
  }
});

test('Dialog, Toast and Alert: English labels by default, each can be replaced', async () => {
  const none = () => {};
  const { box } = await mount(h('div', null,
    h(ui.Dialog, { inline: true, title: 'a', onClose: none }), h(ui.Dialog, { inline: true, title: 'b', onClose: none, closeLabel: 'Chiudi' }),
    h(ui.Toast, { title: 'a', onClose: none }), h(ui.Toast, { title: 'b', onClose: none, dismissLabel: 'Ignora' })));
  assert.deepEqual([...box.querySelectorAll('button')].map(b => b.getAttribute('aria-label')), ['Close', 'Chiudi', 'Dismiss', 'Ignora']);
  assert.equal(box.querySelectorAll('button')[1].getAttribute('title'), 'Chiudi');
  const spoken = async p => { const { box: b } = await mount(h(ui.Alert, p, 'x')); return b.firstChild.lastElementChild.textContent; };
  for (const [variant, word] of [['info', 'Information'], ['success', 'Success'], ['warning', 'Warning'], ['error', 'Error']]) assert.equal(await spoken({ variant }), word + ':x');
  assert.equal(await spoken({ variant: 'error', variantLabel: 'Errore' }), 'Errore:x');
  assert.equal(await spoken({ variantLabel: '' }), 'x');
});

test('Alert: danger renders exactly like error; an unknown variant is info', async () => {
  const html = async variant => (await mount(h(ui.Alert, { variant, title: 't', onDismiss: () => {} }, 'x'))).box.innerHTML;
  const [error, danger, nope, info] = [await html('error'), await html('danger'), await html('nope'), await html('info')];
  // icons are drawn from their name, so the same name gives the same markup
  assert.equal(danger, error);
  assert.match(danger, /role="alert"/);
  assert.match(danger, /data-variant="error"/);
  assert.equal(nope, info);
});

test('Button and IconButton: type is button unless asked, so they do not send a form; a link gets no type', async () => {
  let sent = 0;
  const { box } = await mount(h('form', { onSubmit: e => { e.preventDefault(); sent++; } },
    h(ui.Button, null, 'a'), h(ui.IconButton, { icon: 'x', label: 'b' }), h(ui.IconButton, { icon: 'x', label: 'c', type: undefined }),
    h(ui.Button, { type: 'submit' }, 'd'), h(ui.IconButton, { icon: 'check', label: 'e', type: 'submit' }), h(ui.Button, { type: 'reset' }, 'f'), h(ui.Button, { href: '/x' }, 'g')));
  const b = [...box.querySelectorAll('button')];
  assert.deepEqual(b.map(x => x.getAttribute('type')), ['button', 'button', 'button', 'submit', 'submit', 'reset']);
  assert.equal($(box, 'a').getAttribute('type'), null);
  for (const x of b.slice(0, 3)) await click(x);
  assert.equal(sent, 0);
  await click(b[3]); await click(b[4]);
  assert.equal(sent, 2);
});

test('Select: hint and error describe the button, error marks it invalid, required is marked and said', async () => {
  const ref = React.createRef();
  const { box } = await mount(h('div', null,
    h(ui.Select, { label: 'Pen', options: ['HB'], hint: 'Pick one', id: 'pen', 'aria-describedby': 'mine', ref }),
    h(ui.Select, { label: 'Pen', options: ['HB'], hint: 'Pick one', error: 'Required', required: true }),
    h(ui.Select, { options: ['HB'], 'aria-label': 'Grade', 'data-x': '1' })));
  const [a, b, c] = box.querySelectorAll('[role=combobox]');
  const text = id => box.ownerDocument.getElementById(id)?.textContent;
  assert.equal(a.id, 'pen'); assert.equal(ref.current, a);
  const [mine, hintId] = a.getAttribute('aria-describedby').split(' ');
  assert.equal(mine, 'mine'); assert.equal(text(hintId), 'Pick one');
  assert.equal(a.getAttribute('aria-invalid'), null); assert.equal(a.getAttribute('aria-required'), null);
  assert.equal(a.getAttribute('aria-labelledby').split(' ')[1], 'pen');
  assert.equal(b.getAttribute('aria-invalid'), 'true'); assert.equal(b.getAttribute('aria-required'), 'true');
  assert.equal(text(b.getAttribute('aria-describedby')), 'Required');
  assert.equal(box.ownerDocument.getElementById(b.getAttribute('aria-describedby')).getAttribute('role'), 'alert');
  assert.ok(!box.children[0].children[1].textContent.includes('Pick one'), 'error replaces the hint');
  assert.equal(box.ownerDocument.getElementById(b.getAttribute('aria-labelledby').split(' ')[0]).textContent, 'Pen *');
  assert.equal(b.getAttribute('data-pencil'), 'box-red');
  assert.equal(c.getAttribute('aria-label'), 'Grade'); assert.equal(c.getAttribute('aria-labelledby'), null); assert.equal(c.getAttribute('data-x'), '1');
  assert.equal(c.getAttribute('aria-describedby'), null);
});

test('Select: a caller handler runs beside the built-in ones', async () => {
  const seen = [];
  const { box } = await mount(h(ui.Select, { options: ['a', 'b'], onClick: () => seen.push('click'), onKeyDown: e => seen.push(e.key), onBlur: () => seen.push('blur') }));
  const b = $(box, '[role=combobox]');
  await act(async () => { b.focus(); }); await click(b); assert.equal(b.getAttribute('aria-expanded'), 'true');
  await key(b, 'Escape'); assert.equal(b.getAttribute('aria-expanded'), 'false');
  await act(async () => { b.blur(); });
  assert.deepEqual(seen, ['click', 'Escape', 'blur']);
});

test('Textarea: rows is respected in both sizes; sm starts at two', async () => {
  const { box } = await mount(h('div', null, h(ui.Textarea, { label: 'a' }), h(ui.Textarea, { label: 'b', size: 'sm' }), h(ui.Textarea, { label: 'c', size: 'sm', rows: 6 }), h(ui.Textarea, { label: 'd', size: 'sm', rows: 1 })));
  const t = [...box.querySelectorAll('textarea')];
  assert.deepEqual(t.map(x => x.rows), [3, 2, 6, 1]);
  assert.deepEqual(t.map(x => x.style.minHeight), ['83px', '62px', '146px', '41px']);
});

test('Tabs and SegmentedControl can shrink inside grid and flex parents, and leave position to the stylesheet', async () => {
  const { box } = await mount(h('div', null, h(ui.Tabs, { items: ['a', 'b'] }), h(ui.SegmentedControl, { options: ['a', 'b'], 'aria-label': 'x' })));
  for (const sel of ['[role=tablist]', '[role=radiogroup]']) {
    const s = $(box, sel).getAttribute('style');
    assert.match(s, /min-width: 0/, sel); assert.doesNotMatch(s, /position:/, sel);
  }
  assert.match(readFileSync('dist/ui.css', 'utf8'), /:where\(\.m-tabs, \.m-seg\) \{ position: relative; \}/);
});

test('Tabs right to left: the hidden tabs are on the left, and the row still scrolls', async () => {
  const P = dom.window.HTMLElement.prototype;
  const at = el => [...el.parentNode.children].indexOf(el);
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === 'tablist' ? 200 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === 'tab' ? 100 - at(this) * 100 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === 'tab' ? 100 : 0; }, configurable: true });
  Object.defineProperty(P, 'scrollLeft', { get() { return 0; }, set() {}, configurable: true }); // as a browser clamps it at the start
  const real = window.getComputedStyle;
  window.getComputedStyle = () => ({ direction: 'rtl' });
  try {
    const { box } = await mount(h(ui.Tabs, { items: ['a', 'b', 'c', 'd'] }));
    assert.equal($(box, '[role=tablist]').getAttribute('data-more'), 'start', 'fade on the left edge, where the rest is');
    assert.ok($(box, '[role=tablist]').hasAttribute('data-scrolls'));
  } finally { window.getComputedStyle = real; delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; delete P.scrollLeft; }
});

test('pencil in a Table: overlays stop at the table edge, anything sticking out of it is not cut', async () => {
  const P = dom.window.HTMLElement.prototype;
  const rect = (l, t, w, ht) => ({ left: l, top: t, right: l + w, bottom: t + ht, width: w, height: ht });
  const rects = { table: rect(0, 0, 300, 103), cell: rect(200, 60, 100, 40), menu: rect(150, 90, 200, 150) };
  const real = P.getBoundingClientRect, mo = globalThis.MutationObserver, gcs = globalThis.getComputedStyle;
  P.getBoundingClientRect = function () { return rects[this.getAttribute('data-t')] || rect(0, 0, 0, 0); };
  Object.defineProperty(P, 'offsetWidth', { get() { return rects[this.getAttribute('data-t')]?.width || 0; }, configurable: true });
  Object.defineProperty(P, 'offsetHeight', { get() { return rects[this.getAttribute('data-t')]?.height || 0; }, configurable: true });
  globalThis.MutationObserver = dom.window.MutationObserver; globalThis.getComputedStyle = dom.window.getComputedStyle;
  try {
    const row = (k, content) => h('tr', { key: k }, h('td', { 'data-t': k, 'data-pencil': 'rule-b' }, content));
    const view = keys => h(ui.DrawingMode, { mode: 'pencil', animate: false }, h('div', { className: 'm-table-scroll' },
      h('table', { 'data-t': 'table' }, h('tbody', null, keys.map(k => row(k, k === 'cell' && h('div', { 'data-t': 'menu', 'data-pencil': 'box' })))))));
    rects.upper = rect(200, 20, 100, 40);
    const { box, root } = await mount(view(['upper', 'cell']));
    const svg = sel => box.querySelector(sel + ' > svg[data-pencil-overlay]');
    const cell = svg('[data-t=cell]'), menu = svg('[data-t=menu]'), height = k => svg('[data-t=' + k + ']').getAttribute('height');
    assert.equal(height('upper'), '68'); // 14 above and below
    assert.equal(cell.getAttribute('width'), '114'); // 14 on the left, nothing past the right edge
    assert.equal(cell.getAttribute('height'), '56'); // 14 above, 2 of the table's 3px below
    assert.match(cell.getAttribute('style'), /overflow: hidden/);
    assert.equal(menu.getAttribute('width'), '228'); assert.match(menu.getAttribute('style'), /overflow: visible/);
    /* sorted: the upper row is now the last one, same size, so only its place changed */
    rects.upper = rect(200, 60, 100, 40); rects.cell = rect(200, 20, 100, 40);
    await act(async () => { root.render(view(['cell', 'upper'])); });
    assert.equal(height('upper'), '56'); assert.equal(height('cell'), '68');
    /* the last row removed: the one above it is at the edge now */
    rects.table = rect(0, 0, 300, 63);
    await act(async () => { root.render(view(['cell'])); });
    assert.equal(height('cell'), '56');
    await act(async () => { root.unmount(); });
  } finally { P.getBoundingClientRect = real; delete P.offsetWidth; delete P.offsetHeight; globalThis.MutationObserver = mo; globalThis.getComputedStyle = gcs; }
});

test('Input: the name is the label text only; hint, error and suffix are the description', async () => {
  const { box } = await mount(h(ui.Input, { label: 'Amount', suffix: 'EUR', error: 'Required', 'aria-describedby': 'own' }));
  const input = $(box, 'input'), label = $(box, 'label');
  assert.equal(label.textContent, 'Amount'); assert.equal(label.htmlFor, input.id);
  assert.equal(input.closest('label'), null);
  const d = input.getAttribute('aria-describedby').split(' ');
  assert.equal(d[0], 'own');
  assert.deepEqual(d.slice(1).map(id => document.getElementById(id).textContent), ['EUR', 'Required']);
  /* a click on the box around the field still lands in it */
  await act(async () => { input.parentNode.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true })); });
  assert.equal(document.activeElement, input);
});

test('Breadcrumb label, Tabs count colour, Toast dismiss size', async () => {
  const { box } = await mount(h('div', null, h(ui.Breadcrumb, { label: 'Percorso', items: [{ label: 'a' }] }), h(ui.Breadcrumb, { items: [{ label: 'b' }] }),
    h(ui.Tabs, { variant: 'segmented', numbered: true, items: [{ id: 'a', label: 'A', count: 3 }, { id: 'b', label: 'B', count: 4 }] }), h(ui.Toast, { onClose: () => {} }, 'x')));
  assert.deepEqual([...box.querySelectorAll('nav')].map(n => n.getAttribute('aria-label')), ['Percorso', 'Breadcrumb']);
  const spans = [...box.querySelectorAll('[role=tab] span')].map(s => s.style.color);
  assert.deepEqual(spans, ['inherit', 'inherit', 'var(--ink-3)', 'var(--ink-3)']);
  const x = $(box, 'button[aria-label=Dismiss]');
  assert.equal(x.style.width, 'var(--m-hit,24px)'); assert.equal(x.style.height, 'var(--m-hit,24px)'); // 24px, 44px on touch
});

test('Button link: a new tab gets a safe rel and says so; a rel of yours is kept; a disabled link drops them', async () => {
  const { box } = await mount(h('div', null,
    h(ui.Button, { href: '/a', target: '_blank' }, 'Docs'),
    h(ui.Button, { href: '/b', target: '_blank', rel: 'me', 'aria-label': 'Profile', newTabLabel: '(nuova scheda)' }, 'x'),
    h(ui.Button, { href: '/c', target: '_blank', newTabLabel: '' }, 'Quiet'),
    h(ui.Button, { href: '/d', download: 'd.pdf', 'aria-label': 'Plan' }, 'x'),
    h(ui.Button, { href: '/e', target: '_blank', rel: 'me', download: true, disabled: true }, 'Off'),
    h(ui.Button, { target: '_blank', rel: 'me' }, 'Plain')));
  const at = (el, ...n) => n.map(k => el.getAttribute(k)), [a, b, c, d, e] = box.querySelectorAll('a');
  assert.deepEqual(at(a, 'href', 'target', 'rel', 'aria-label'), ['/a', '_blank', 'noopener noreferrer', null]);
  assert.equal(a.textContent, 'Docs (opens in a new tab)');
  assert.deepEqual(at(b, 'rel', 'aria-label'), ['me', 'Profile (nuova scheda)']); assert.equal(b.textContent, 'x');
  assert.equal(c.textContent, 'Quiet'); assert.equal(c.rel, 'noopener noreferrer');
  assert.deepEqual(at(d, 'download', 'target', 'rel', 'aria-label'), ['d.pdf', null, null, 'Plan']);
  assert.deepEqual(at(e, 'href', 'target', 'rel', 'download'), [null, null, null, null]); assert.equal(e.textContent, 'Off');
  assert.deepEqual(at($(box, 'button'), 'target', 'rel'), [null, null]); assert.equal($(box, 'button').textContent, 'Plain');
});

test('Pagination and Menu do not send a surrounding form', async () => {
  let sent = 0;
  const { box } = await mount(h('form', { onSubmit: e => { e.preventDefault(); sent++; } }, h(ui.Pagination, { count: 5, defaultPage: 2 }), h(ui.Menu, { items: [{ label: 'a' }] })));
  const bs = [...box.querySelectorAll('button')];
  assert.equal(bs.length, 8);
  for (const b of bs) { assert.equal(b.type, 'button'); await click(b); }
  assert.equal(sent, 0);
});

test('built-in words: English by default, all replaceable', async () => {
  const names = box => [...box.querySelectorAll('[aria-label]')].map(n => n.getAttribute('aria-label'));
  const view = it => h('div', null, h(ui.Pagination, { count: 2, ...(it && { label: 'Pagine', previousLabel: 'Precedente', nextLabel: 'Successiva' }) }),
    h(ui.NorthArrow, { rotation: 30, ...(it && { 'aria-label': 'Nord' }) }), h(ui.ScaleBar, it ? { 'aria-label': 'Scala' } : null),
    h(ui.TitleBlock, { project: 'P', revisions: [['A']], ...(it && { label: 'Cartiglio', projectLabel: 'Progetto', revisionsLabel: 'Revisioni' }) }),
    h(ui.DraftProgress, { value: 1, ...(it && { label: 'Disegno', completeLabel: 'completo' }) }));
  const en = (await mount(view(false))).box, it = (await mount(view(true))).box;
  assert.deepEqual(names(en), ['Pagination', 'Previous page', 'Next page', 'North arrow, rotated 30°', 'Scale bar, 0 to 5 M at 1:100', 'Title block', 'Drafting']);
  assert.deepEqual(names(it), ['Pagine', 'Precedente', 'Successiva', 'Nord', 'Scala', 'Cartiglio', 'Disegno']);
  assert.match(en.textContent, /Project.*Revisions.*Drafting · complete/);
  assert.match(it.textContent, /Progetto.*Revisioni.*Disegno · completo/);
  assert.doesNotMatch(it.textContent, /Project|Revisions|complete/);
  const labels = { mode: 'Modo', grid: 'Griglia', hand: 'Mano', line: 'Linea', redraw: 'Ridisegna', ink: 'China', pencil: 'Matita', blueprint: 'Cianografia', sketchy: 'Schizzo', clean: 'Pulito', none: 'Nessuna', lines: 'Linee', dots: 'Punti' };
  const t = (await mount(h(ui.MatitaProvider, { mode: 'pencil' }, h(ui.Tweaks, { title: 'Aspetto', labels })))).box;
  for (const w of Object.values(labels)) assert.ok(t.textContent.includes(w), w);
  assert.doesNotMatch(t.textContent, /Mode|Grid|Hand|Line\b|Redraw|Ink|Pencil|Blueprint|Sketchy|Clean|None|Dots/);
  assert.deepEqual(names(t), ['Modo', 'Griglia', 'Mano', 'Linea']);
});

test('Collapsible: button toggles the panel, aria wiring, controlled and disabled', async () => {
  const got = [];
  const { box } = await mount(h(ui.Collapsible, { trigger: 'More', id: 'root', 'data-x': '1', onOpenChange: v => got.push(v) }, 'hidden text'));
  const b = $(box, 'button'), p = $(box, '[role=region]');
  assert.equal($(box, '#root').getAttribute('data-x'), '1');
  assert.equal(b.type, 'button');
  assert.equal(b.getAttribute('aria-expanded'), 'false');
  assert.equal(b.getAttribute('aria-controls'), p.id);
  assert.equal(p.getAttribute('aria-labelledby'), b.id);
  assert.equal(p.firstChild.style.visibility, 'hidden'); // closed content is out of the tab order
  await click(b);
  assert.equal(b.getAttribute('aria-expanded'), 'true');
  assert.equal(p.firstChild.style.visibility, 'visible');
  await click(b);
  assert.deepEqual(got, [true, false]);
  const c = await mount(h(ui.Collapsible, { trigger: 'x', open: false, onOpenChange: v => got.push(v) }, 'c'));
  await click($(c.box, 'button'));
  assert.equal(got.at(-1), true);
  assert.equal($(c.box, 'button').getAttribute('aria-expanded'), 'false'); // controlled: the parent decides
  const d = await mount(h(ui.Collapsible, { trigger: 'x', disabled: true }, 'c'));
  await click($(d.box, 'button'));
  assert.equal($(d.box, 'button').getAttribute('aria-expanded'), 'false');
});

test('Accordion: single keeps one open, multiple keeps several, arrows move between headers', async () => {
  const items = [{ id: 'a', title: 'A', content: 'aa' }, { id: 'b', title: 'B', content: 'bb' }, { id: 'c', title: 'C', content: 'cc', disabled: true }, { id: 'd', title: 'D', content: 'dd' }];
  const got = [], state = bs => bs.map(x => x.getAttribute('aria-expanded')).join();
  const s = await mount(h(ui.Accordion, { items, defaultValue: 'a', onChange: v => got.push(v) }));
  const bs = [...s.box.querySelectorAll('button')];
  assert.equal(state(bs), 'true,false,false,false');
  await click(bs[1]); assert.equal(state(bs), 'false,true,false,false');
  await click(bs[1]); assert.equal(state(bs), 'false,false,false,false');
  assert.deepEqual(got, ['b', null]);
  bs[0].focus();
  await key(bs[0], 'ArrowDown'); assert.equal(document.activeElement, bs[1]);
  await key(bs[1], 'ArrowDown'); assert.equal(document.activeElement, bs[3]); // skips the disabled one
  await key(bs[3], 'ArrowDown'); assert.equal(document.activeElement, bs[0]); // wraps
  await key(bs[0], 'End'); assert.equal(document.activeElement, bs[3]);
  await key(bs[3], 'Home'); assert.equal(document.activeElement, bs[0]);
  const m = await mount(h(ui.Accordion, { items, type: 'multiple', defaultValue: ['a'], onChange: v => got.push(v) }));
  const mb = [...m.box.querySelectorAll('button')];
  await click(mb[1]); assert.equal(state(mb), 'true,true,false,false');
  assert.deepEqual(got.at(-1), ['a', 'b']);
  const c = await mount(h(ui.Accordion, { items, value: 'a', onChange: v => got.push(v) }));
  const cb = [...c.box.querySelectorAll('button')];
  await click(cb[1]); assert.equal(got.at(-1), 'b'); assert.equal(state(cb), 'true,false,false,false'); // controlled
});

test('Accordion: collapsible={false} keeps the open section and does not report a change', async () => {
  const got = [], items = [{ id: 'a', title: 'A', content: 'aa' }, { id: 'b', title: 'B', content: 'bb' }];
  const { box } = await mount(h(ui.Accordion, { items, defaultValue: 'a', collapsible: false, onChange: v => got.push(v) }));
  const [a, b] = box.querySelectorAll('button');
  assert.equal(a.getAttribute('aria-disabled'), 'true'); assert.equal(b.getAttribute('aria-disabled'), null);
  await click(a); assert.equal(a.getAttribute('aria-expanded'), 'true'); assert.deepEqual(got, []);
  await click(b); assert.deepEqual(got, ['b']); assert.equal(a.getAttribute('aria-disabled'), null);
});

test('Accordion: arrows skip controls and accordions inside a section; many sections are not landmarks', async () => {
  const inner = h(ui.Accordion, { items: [{ title: 'inner', content: 'x' }] }), tabs = h(ui.Tabs, { id: 't', items: ['one', 'two'] });
  const { box } = await mount(h(ui.Accordion, { type: 'multiple', defaultValue: ['0'], items: [{ title: 'A', content: h('div', null, tabs, inner) }, { title: 'B', content: 'b' }] }));
  const by = t => [...box.querySelectorAll('button')].find(b => b.textContent === t);
  by('A').focus();
  await key(by('A'), 'ArrowDown'); assert.equal(document.activeElement, by('B'));
  await key(by('B'), 'ArrowUp'); assert.equal(document.activeElement, by('A'));
  by('inner').focus();
  await key(by('inner'), 'End'); assert.equal(document.activeElement, by('inner'));
  const many = await mount(h(ui.Accordion, { items: Array.from({ length: 7 }, (_, i) => ({ title: 'T' + i, content: 'c' })) }));
  assert.equal(many.box.querySelectorAll('[role=region],[aria-labelledby]').length, 0);
});

test('Dialog: heading level, description and name', async () => {
  const { box } = await mount(h('div', null, h(ui.Dialog, { inline: true, title: 'T', headingLevel: 2, description: 'What it does.', 'aria-describedby': 'more' }, 'body'), h(ui.Dialog, { inline: true, 'aria-label': 'Named' }, 'x'), h(ui.Dialog, { inline: true, title: 'U' })));
  const [a, b, c] = box.querySelectorAll('[role=dialog]');
  assert.equal(document.getElementById(a.getAttribute('aria-labelledby')).tagName, 'H2');
  const [first, second] = a.getAttribute('aria-describedby').split(' ');
  assert.equal(document.getElementById(first).textContent, 'What it does.'); assert.equal(second, 'more');
  assert.equal(b.getAttribute('aria-label'), 'Named'); assert.equal(b.getAttribute('aria-labelledby'), null);
  assert.equal($(c, 'h3').textContent, 'U'); assert.equal(c.getAttribute('aria-describedby'), null);
});

test('SkipLink: the address stays, a click that opens a new tab is left alone', async () => {
  const { box } = await mount(h('div', null, h(ui.SkipLink, { href: '#skip-here' }), h('main', { id: 'skip-here' }, 'x')));
  const go = async init => { const e = new window.MouseEvent('click', { bubbles: true, cancelable: true, ...init }); await act(async () => { $(box, 'a').dispatchEvent(e); }); return e; };
  const before = window.location.href;
  document.activeElement.blur();
  const other = e => e.preventDefault(); document.addEventListener('click', other); // jsdom would follow the link
  try { await go({ ctrlKey: true }); assert.notEqual(document.activeElement.id, 'skip-here'); } finally { document.removeEventListener('click', other); }
  assert.ok((await go()).defaultPrevented); assert.equal(document.activeElement.id, 'skip-here'); assert.equal(window.location.href, before);
});

test('Table: the box is a named tab stop only while the table is wider than it', async () => {
  const P = window.HTMLElement.prototype, was = { c: Object.getOwnPropertyDescriptor(window.Element.prototype, 'clientWidth'), o: Object.getOwnPropertyDescriptor(P, 'offsetWidth') };
  let wide = 640;
  Object.defineProperty(window.Element.prototype, 'clientWidth', { configurable: true, get() { return 300; } });
  Object.defineProperty(P, 'offsetWidth', { configurable: true, get() { return this.tagName === 'TABLE' ? wide : 300; } });
  try {
    const p = { columns: [{ key: 'a', label: 'A' }], rows: [{ id: 1, a: 1 }] };
    const box = async q => (await mount(h(ui.Table, { ...p, ...q }))).box.firstChild;
    const cap = await box({ caption: 'Sheets' });
    assert.equal(cap.tabIndex, 0); assert.equal(cap.getAttribute('role'), 'region'); assert.equal(document.getElementById(cap.getAttribute('aria-labelledby')).textContent, 'Sheets');
    const lab = await box({ 'aria-label': 'Rooms' });
    assert.equal(lab.getAttribute('aria-label'), 'Rooms'); assert.equal($(lab, 'table').getAttribute('aria-label'), 'Rooms');
    const bare = await box({}); assert.equal(bare.tabIndex, 0); assert.equal(bare.getAttribute('role'), null);
    wide = 300; const fits = await box({ caption: 'Sheets' }); assert.equal(fits.hasAttribute('tabindex'), false); assert.equal(fits.getAttribute('role'), null);
  } finally { for (const [o, k, d] of [[window.Element.prototype, 'clientWidth', was.c], [P, 'offsetWidth', was.o]]) if (d) Object.defineProperty(o, k, d); else delete o[k]; }
});

test('Tabs countLabel is said and not shown; Accordion headers are headings', async () => {
  const { box } = await mount(h('div', null, h(ui.Tabs, { items: [{ id: 'a', label: 'Mains', count: 3, countLabel: 'dishes' }] }), h(ui.Accordion, { headingLevel: 2, items: [{ title: 'A', content: 'x' }] }), h(ui.Accordion, { items: [{ title: 'B', content: 'x' }] })));
  assert.equal($(box, '[role=tab]').textContent, 'Mains3 dishes');
  assert.equal($(box, '[role=tab] span span').style.position, 'absolute');
  assert.equal($(box, 'h2 > button[aria-expanded]').textContent, 'A'); assert.equal($(box, 'h3 > button[aria-expanded]').textContent, 'B');
});

test('Toast: role follows the tone, can be replaced, other attributes pass through', async () => {
  const { box } = await mount(h('div', null, ...['info', 'success', 'warning', 'danger'].map(tone => h(ui.Toast, { key: tone, tone }, 'x')), h(ui.Toast, { tone: 'danger', role: 'note', id: 'tt', 'data-x': 1 }, 'x')));
  assert.deepEqual([...box.querySelectorAll('[data-pencil=box]')].map(n => n.getAttribute('role')), ['status', 'status', 'alert', 'alert', 'note']);
  assert.equal($(box, '#tt').dataset.x, '1');
});

/* A page with a region and a button before it; `api` is what useToast() returned. */
async function toastPage(props = {}) {
  const page = {};
  const Grab = () => { const a = ui.useToast(); assert.ok(!page.api || page.api === a, 'the same object on every render'); page.api = a; return null; };
  const el = n => h(ui.MatitaProvider, null, h(Grab), h('button', { id: 'before', 'data-n': n }, 'b'), h(ui.ToastRegion, props));
  const { box, root } = await mount(el(0));
  page.region = $(box, '.m-toasts'); page.box = box;
  page.rerender = () => act(async () => root.render(el(1)));
  page.show = async t => { let id; await act(async () => { id = page.api.show(t); }); return id; };
  page.titles = () => [...box.querySelectorAll('.m-toast')].map(n => n.textContent);
  page.close = () => act(async () => root.unmount());
  return page;
}

test('ToastRegion: live areas are there before the first toast, tone picks one, the toasts carry no live role, focus stays', async () => {
  const p = await toastPage(), [loud, calm] = p.region.children;
  assert.equal(loud.getAttribute('aria-live'), 'assertive'); assert.equal(calm.getAttribute('aria-live'), 'polite'); assert.equal(p.region.getAttribute('role'), null);
  $(p.box, '#before').focus();
  for (const tone of ['info', 'danger', 'warning']) await p.show({ tone, title: tone });
  assert.deepEqual([...loud.children].map(n => n.textContent), ['danger', 'warning']); assert.deepEqual([...calm.children].map(n => n.textContent), ['info']);
  assert.equal(p.region.querySelectorAll('[role=status],[role=alert]').length, 0);
  assert.equal(p.region.getAttribute('role'), 'region'); assert.equal(p.region.getAttribute('aria-label'), 'Notifications');
  assert.equal(document.activeElement.id, 'before');
  await p.rerender(); assert.equal(p.titles().length, 3);
  await p.close();
});

test('ToastRegion: goes after its time, waits under the pointer, with focus and while the page is hidden; 0 stays', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const tick = ms => act(async () => t.mock.timers.tick(ms));
  const p = await toastPage(), over = (type, el) => act(async () => el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, relatedTarget: document.body })));
  await p.show({ title: 'five' }); await p.show({ title: 'stays', duration: 0 }); await p.show({ title: 'two', duration: 2000 });
  await tick(1999); assert.deepEqual(p.titles(), ['five', 'stays', 'two']);
  await tick(1); assert.deepEqual(p.titles(), ['five', 'stays']);
  const five = p.region.querySelector('.m-toast');
  await over('mouseover', five); await tick(60000); assert.equal(p.titles().length, 2, 'hover');
  await over('mouseout', five); await tick(1000);
  await act(async () => $(five, 'button').focus()); await tick(60000); assert.equal(p.titles().length, 2, 'focus');
  await act(async () => $(p.box, '#before').focus()); await tick(1000);
  let hidden = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  const flip = () => act(async () => document.dispatchEvent(new window.Event('visibilitychange')));
  await flip(); await tick(60000); assert.equal(p.titles().length, 2, 'hidden page');
  hidden = false; await flip(); delete document.hidden;
  await tick(999); assert.equal(p.titles().length, 2); await tick(1); assert.deepEqual(p.titles(), ['stays'], 'only the time that was left');
  await tick(600000); assert.deepEqual(p.titles(), ['stays']);
  await p.close();
});

test('ToastRegion: max, the rest wait with their time whole; dismiss by id, button and action', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const p = await toastPage({ max: 2, dismissLabel: 'Chiudi', label: 'Avvisi' }); let done = 0;
  const a = await p.show({ title: 'a', duration: 0 });
  await p.show({ title: 'b', duration: 0, action: dismiss => h('button', { id: 'act', onClick: () => { done++; dismiss(); } }, 'Undo') }); await p.show({ title: 'c', duration: 1000 });
  await act(async () => t.mock.timers.tick(5000));
  assert.deepEqual(p.titles(), ['a', 'bUndo']);
  await act(async () => { p.api.dismiss(a); p.api.dismiss('nope'); }); assert.deepEqual(p.titles(), ['bUndo', 'c']);
  await act(async () => t.mock.timers.tick(999)); assert.equal(p.titles().length, 2);
  await click($(p.box, '#act')); assert.equal(done, 1); assert.deepEqual(p.titles(), ['c']);
  await click($(p.box, 'button[aria-label=Chiudi]')); assert.deepEqual(p.titles(), []);
  await p.close();
});

test('ToastRegion: Escape dismisses the toast with focus; focus goes to the next toast, then back; the clock runs again', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const p = await toastPage(); $(p.box, '#before').focus();
  await p.show({ title: 'a', duration: 0 }); await p.show({ title: 'b', duration: 0 });
  const [x] = p.region.querySelectorAll('button'); await act(async () => x.focus());
  await key(x, 'Escape'); assert.deepEqual(p.titles(), ['b']); assert.ok(p.region.contains(document.activeElement));
  await click(document.activeElement); assert.deepEqual(p.titles(), []); assert.equal(document.activeElement.id, 'before');
  await p.show({ title: 'c', duration: 100 }); await act(async () => t.mock.timers.tick(100)); assert.deepEqual(p.titles(), []);
  await p.close();
});

test('useToast: a nested provider uses the outer region; without a provider it says what is missing', async t => {
  let api; const Grab = () => { api = ui.useToast(); return null; };
  const { box } = await mount(h(ui.MatitaProvider, null, h(ui.ToastRegion), h(ui.MatitaProvider, { mode: 'pencil' }, h(Grab))));
  await act(async () => { api.show({ title: 'inner', duration: 0 }); });
  assert.equal(box.querySelectorAll('.m-toast').length, 1);
  t.mock.method(console, 'error', () => {});
  const { renderToStaticMarkup } = await import('react-dom/server');
  assert.throws(() => renderToStaticMarkup(h(Grab)), /MatitaProvider/);
});

test('Nav: landmark, links and buttons, one current item, selecting', async () => {
  const got = [], ref = React.createRef();
  const items = [{ id: 'a', label: 'Plans', href: '#a', icon: 'home' }, { id: 'b', label: 'Notes', badge: 4 }, { id: 'c', label: 'Off', href: '#c', disabled: true }, { id: 'd', label: 'Off too', disabled: true }];
  const { box } = await mount(h(ui.Nav, { ref, 'aria-label': 'Main', items, defaultValue: 'a', onSelect: (id, e) => { e.preventDefault(); got.push(id); }, className: 'x', 'data-k': 1 }));
  const nav = $(box, 'nav'); assert.equal(ref.current, nav); assert.equal(nav.getAttribute('aria-label'), 'Main'); assert.equal(nav.className, 'm-nav x'); assert.equal(nav.dataset.k, '1');
  const it = [...box.querySelectorAll('.m-nav-item')], cur = () => it.map(n => n.getAttribute('aria-current'));
  assert.deepEqual(it.map(n => n.tagName), ['A', 'BUTTON', 'A', 'BUTTON']); assert.equal(it[1].type, 'button');
  assert.deepEqual(cur(), ['page', null, null, null]); assert.equal(it[0].dataset.pencil, 'shade');
  assert.equal(it[2].getAttribute('href'), null); assert.equal(it[2].getAttribute('aria-disabled'), 'true'); assert.ok(it[3].disabled);
  await click(it[1]); await click(it[2]); await click(it[3]); assert.deepEqual(got, ['b']); assert.deepEqual(cur(), [null, 'page', null, null]);
  const stop = e => e.preventDefault(); document.addEventListener('click', stop);
  await act(async () => { it[0].dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); }); document.removeEventListener('click', stop);
  assert.deepEqual(got, ['b'], 'a click for a new tab does not select');
  for (const k of ['Home', 'End', 'ArrowDown']) { const e = new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); it[0].dispatchEvent(e); assert.ok(!e.defaultPrevented, k); }
  const c = await mount(h(ui.Nav, { 'aria-label': 'n', items, value: 'a', onSelect: (id, e) => e.preventDefault() })); await click(c.box.querySelectorAll('.m-nav-item')[1]);
  assert.equal($(c.box, '[aria-current]').textContent, 'Plans', 'controlled');
});

test('Nav: router link slot, shapes and modes', async t => {
  const logged = t.mock.method(console, 'error', () => {});
  const Link = ({ to, ...p }) => h('a', { ...p, href: to, 'data-router': '' });
  const { box } = await mount(h(ui.Nav, { 'aria-label': 'n', orientation: 'horizontal', compact: 'grid', value: 'a', items: [{ id: 'a', label: 'A', href: '/a' }, { id: 'b', label: 'B' }], renderLink: ({ href, ...p }, item) => h(Link, { to: href, title: item.id, ...p }) }));
  const a = $(box, 'a[data-router]'); assert.equal(a.getAttribute('href'), '/a'); assert.equal(a.title, 'a'); assert.equal(a.getAttribute('aria-current'), 'page'); assert.equal(box.querySelectorAll('[data-router]').length, 1);
  assert.equal($(box, 'nav').dataset.compact, 'grid'); assert.equal($(box, 'nav').dataset.orientation, 'horizontal');
  for (const mode of ui.MODES) { const m = await mount(h(ui.Nav, { 'aria-label': 'n', mode, items: [{ label: 'A' }] })); assert.ok($(m.box, `[data-mode=${mode}] nav`)); }
  assert.equal(logged.mock.callCount(), 0);
  const css = readFileSync('dist/ui.css', 'utf8'); assert.ok(css.includes('@container (min-width: 17rem)') && css.includes('.m-nav[data-compact="auto"] { container-type: inline-size'));
});

/* Text in a controlled field, the way React hears it. */
const type = (el, text) => act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, text); el.dispatchEvent(new window.Event('input', { bubbles: true })); });
const focusOn = el => act(async () => el.focus());
const day = (box, iso) => $(box, `[data-date="${iso}"]`);

test('Calendar: names, week start and numbers follow the locale; the grid is a grid', async () => {
  const it = (await mount(h(ui.Calendar, { value: '2026-12-25', locale: 'it-IT', 'aria-label': 'Giorno' }))).box, us = (await mount(h(ui.Calendar, { value: '2026-12-25', locale: 'en-US' }))).box;
  const heads = b => [...b.querySelectorAll('[role=columnheader]')].map(x => x.getAttribute('aria-label'));
  assert.equal(heads(it)[0], 'lunedì'); assert.equal(heads(us)[0], 'Sunday'); assert.equal(heads(it).length, 7);
  assert.equal($(it, '[aria-live=polite]').textContent, 'dicembre 2026'); assert.equal($(us, '[aria-live=polite]').textContent, 'December 2026');
  assert.equal(document.getElementById($(it, '[role=grid]').getAttribute('aria-labelledby')).textContent, 'dicembre 2026');
  assert.equal(it.querySelectorAll('[data-date]').length, 31); assert.equal($(it, '[role=group]').getAttribute('aria-label'), 'Giorno');
  for (const r of it.querySelectorAll('[role=row]')) assert.equal(r.children.length, 7);
  assert.equal(day(it, '2026-12-25').getAttribute('aria-label'), 'venerdì 25 dicembre 2026'); assert.equal(day(it, '2026-12-25').getAttribute('aria-selected'), 'true');
  assert.equal([...day(it, '2026-12-25').parentNode.children].indexOf(day(it, '2026-12-25')), 4); assert.equal([...day(us, '2026-12-25').parentNode.children].indexOf(day(us, '2026-12-25')), 5);
  assert.equal(it.querySelectorAll('[tabindex="0"]').length, 1);
});

test('Calendar: arrows, Home, End, Page keys, across months; Enter and Space pick; limits hold', async () => {
  const got = [], months = [];
  const { box } = await mount(h(ui.Calendar, { defaultValue: '2026-12-30', locale: 'it-IT', max: '2028-02-10', disabledDates: d => d === '2027-01-06', onChange: d => got.push(d), onMonthChange: m => months.push(m) }));
  const at = () => document.activeElement.dataset.date, go = (k, x) => key(document.activeElement, k, x);
  await focusOn(day(box, '2026-12-30'));
  await go('ArrowRight'); assert.equal(at(), '2026-12-31'); await go('ArrowRight'); assert.equal(at(), '2027-01-01'); assert.deepEqual(months, ['2027-01']);
  await go('ArrowUp'); assert.equal(at(), '2026-12-25'); await go('ArrowDown'); assert.equal(at(), '2027-01-01');
  await go('Home'); assert.equal(at(), '2026-12-28'); await go('End'); assert.equal(at(), '2027-01-03');
  await go('PageDown'); assert.equal(at(), '2027-02-03'); await go('PageUp'); await go('PageDown', { shiftKey: true }); assert.equal(at(), '2028-01-03');
  await go('PageDown'); assert.equal(at(), '2028-02-03'); await go('ArrowDown'); assert.equal(at(), '2028-02-10', 'stops at max');
  await go('PageUp', { shiftKey: true }); await go('PageUp'); assert.equal(at(), '2027-01-10');
  await go('ArrowUp'); await go('ArrowRight'); await go('ArrowRight'); await go('ArrowRight'); assert.equal(at(), '2027-01-06');
  assert.equal(document.activeElement.getAttribute('aria-disabled'), 'true'); assert.equal(document.activeElement.style.textDecoration, 'line-through');
  await go('Enter'); assert.deepEqual(got, []); await go('ArrowRight'); await go(' '); assert.deepEqual(got, ['2027-01-07']); assert.equal(document.activeElement.getAttribute('aria-selected'), 'true');
  assert.equal(box.querySelectorAll('[tabindex="0"]').length, 1);
});

test('Calendar: month arrows are named and stop at the limits; controlled value and month', async () => {
  const months = [];
  const { box } = await mount(h(ui.Calendar, { defaultMonth: '2026-12', min: '2026-12-10', max: '2027-01-20', previousLabel: 'Prima', nextLabel: 'Dopo', onMonthChange: m => months.push(m) }));
  const [prev, next] = box.querySelectorAll('button'); assert.equal(prev.getAttribute('aria-label'), 'Prima'); assert.equal(next.getAttribute('aria-label'), 'Dopo');
  assert.equal(prev.getAttribute('aria-disabled'), 'true'); await click(prev); assert.deepEqual(months, []);
  assert.equal($(box, '[data-date][tabindex="0"]').dataset.date >= '2026-12-10', true);
  await click(next); assert.deepEqual(months, ['2027-01']); assert.equal(next.getAttribute('aria-disabled'), 'true'); assert.equal($(box, '[aria-live]').textContent, 'January 2027');
  const c = await mount(h(ui.Calendar, { value: '2026-12-01', month: '2026-12' })); await click(day(c.box, '2026-12-05')); await click(c.box.querySelectorAll('button')[1]);
  assert.equal($(c.box, '[aria-selected=true]').dataset.date, '2026-12-01'); assert.equal($(c.box, '[aria-live]').textContent, 'December 2026');
});

test('Calendar: today is marked; the server lays out a month but hides it, and hydrates without a warning', async t => {
  const now = new Date(), pad = n => String(n).padStart(2, '0'), today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const { renderToString } = await import('react-dom/server'), { hydrateRoot } = await import('react-dom/client');
  const box = document.createElement('div'); document.body.appendChild(box); box.innerHTML = renderToString(h(ui.Calendar));
  assert.equal(box.firstChild.style.visibility, 'hidden'); assert.equal($(box, '[aria-current]'), null);
  const logged = []; t.mock.method(console, 'error', (...a) => logged.push(a.join(' ')));
  await act(async () => { hydrateRoot(box, h(ui.Calendar)); });
  assert.deepEqual(logged, []); assert.equal(box.firstChild.style.visibility, ''); assert.equal($(box, '[aria-current=date]').dataset.date, today);
  assert.equal(renderToString(h(ui.Calendar, { defaultMonth: '2026-12' })).includes('visibility'), false);
});

test('DatePicker: typed text is read in the locale order, on blur or Enter; the form gets ISO', async () => {
  const got = [], ref = React.createRef();
  const { box } = await mount(h('form', null, h(ui.DatePicker, { ref, label: 'Data', name: 'date', id: 'dp', locale: 'it-IT', onChange: d => got.push(d), className: 'x' }), h('button', { type: 'button', id: 'else' }, 'x')));
  const i = ref.current; assert.equal(i.id, 'dp'); assert.equal($(box, 'label').htmlFor, 'dp'); assert.equal(i.placeholder, 'gg/mm/aaaa'); assert.ok(box.querySelector('.x').contains(i)); assert.equal(i.name, '');
  await focusOn(i); await type(i, '5/2/2026'); assert.deepEqual(got, []); await focusOn($(box, '#else'));
  assert.deepEqual(got, ['2026-02-05']); assert.equal(i.value, '05/02/2026'); assert.equal($(box, '[name=date]').value, '2026-02-05');
  for (const [text, iso] of [['06022026', '2026-02-06'], ['7.2.26', '2026-02-07'], ['2026-02-08', '2026-02-08'], ['', null]]) { await focusOn(i); await type(i, text); await key(i, 'Enter'); assert.equal(got.at(-1), iso, text); }
  assert.equal($(box, '[name=date]').value, '');
  const us = await mount(h(ui.DatePicker, { locale: 'en-US', onChange: d => got.push(d) })), u = $(us.box, 'input'); await type(u, '2/5/2026'); await key(u, 'Enter'); assert.equal(got.at(-1), '2026-02-05');
});

test('DatePicker: bad text and unavailable days stay with a message, the value is null, the form is held back', async () => {
  const got = [];
  const App = () => { const [v, set] = React.useState('2026-12-24'); return h('div', null, h(ui.DatePicker, { value: v, locale: 'it-IT', min: '2026-12-01', disabledDates: d => d === '2026-12-25', invalidMessage: 'Non è una data', onChange: d => { got.push(d); set(d); } }), h('button', { id: 'set', onClick: () => set('2026-12-30') }, 's')); };
  const { box } = await mount(h(App)), i = $(box, 'input'); assert.equal(i.value, '24/12/2026');
  await type(i, '31/02/2026'); await key(i, 'Enter');
  assert.deepEqual(got, [null]); assert.equal(i.value, '31/02/2026'); assert.equal($(box, '[role=alert]').textContent, 'Non è una data'); assert.equal(i.getAttribute('aria-invalid'), 'true'); assert.equal(i.validity.customError, true);
  await type(i, '25/12/2026'); assert.equal($(box, '[role=alert]'), null, 'the message goes while typing'); await key(i, 'Enter'); assert.equal($(box, '[role=alert]').textContent, 'This day is not available');
  await type(i, '30/11/2026'); await key(i, 'Enter'); assert.equal($(box, '[role=alert]').textContent, 'This day is not available'); assert.deepEqual(got, [null]);
  await type(i, '26/12/2026'); await key(i, 'Enter'); assert.equal(got.at(-1), '2026-12-26'); assert.equal(i.validity.customError, false);
  await type(i, 'x'); await key(i, 'Enter'); await click($(box, '#set')); assert.equal(i.value, '30/12/2026'); assert.equal($(box, '[role=alert]'), null);
});

test('DatePicker: the button names the date and opens the calendar; Escape, a choice, a click outside close it and focus returns', async () => {
  const got = [];
  const { box } = await mount(h('div', null, h(ui.DatePicker, { defaultValue: '2026-12-24', locale: 'en-US', onChange: d => got.push(d) }), h('button', { id: 'after' }, 'x')));
  const i = $(box, 'input'), b = $(box, '[aria-haspopup=dialog]'), pop = () => $(box, '[role=dialog]');
  assert.equal(b.getAttribute('aria-label'), 'Choose date, Thursday, December 24, 2026'); assert.equal(b.getAttribute('aria-expanded'), 'false'); assert.equal(b.type, 'button');
  await focusOn(b); await click(b); assert.equal(b.getAttribute('aria-expanded'), 'true'); assert.equal(b.getAttribute('aria-controls'), pop().id); assert.equal(pop().getAttribute('aria-label'), 'Choose date');
  assert.equal(document.activeElement.dataset.date, '2026-12-24');
  await key(document.activeElement, 'Escape'); assert.equal(pop(), null); assert.equal(document.activeElement, b); assert.deepEqual(got, []);
  await focusOn(i); await key(i, 'ArrowDown'); assert.equal(pop(), null); await key(i, 'ArrowDown', { altKey: true }); assert.ok(pop());
  await key(document.activeElement, 'ArrowRight'); await key(document.activeElement, 'Enter'); assert.equal(pop(), null); assert.deepEqual(got, ['2026-12-25']); assert.equal(i.value, '12/25/2026'); assert.equal(document.activeElement, i);
  await click(b); await click(day(box, '2026-12-28')); assert.equal(got.at(-1), '2026-12-28');
  await click(b); await act(async () => document.body.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }))); assert.equal(pop(), null);
  await focusOn(b); await click(b); await focusOn($(box, '#after')); assert.equal(pop(), null, 'Tab out closes');
  const d = await mount(h(ui.DatePicker, { disabled: true, name: 'n' })); assert.ok($(d.box, '[aria-haspopup]').disabled && $(d.box, 'input').disabled && $(d.box, '[name=n]').disabled);
});

test('TimeSlotList: a radiogroup that skips what is taken; times in the locale; name posts', async () => {
  const got = [], slots = [{ value: '19:00', disabled: true, hint: 'Full' }, { value: '19:30' }, { value: '20:00', hint: '2 left' }, { value: '20:30', disabled: true }, { value: 'late', label: 'Late' }];
  const { box } = await mount(h(ui.TimeSlotList, { 'aria-label': 'Time', locale: 'en-US', slots, name: 'time', onChange: v => got.push(v) }));
  const r = [...box.querySelectorAll('[role=radio]')]; assert.equal($(box, '[role=radiogroup]').getAttribute('aria-label'), 'Time');
  assert.equal(r[1].textContent.replace(/\s/g, ' '), '7:30 PM'); assert.equal(r[2].textContent.replace(/\s/g, ' '), '8:00 PM 2 left'); assert.equal(r[4].textContent, 'Late');
  assert.deepEqual(r.map(x => x.tabIndex), [-1, 0, -1, -1, -1]); assert.equal(r[0].getAttribute('aria-disabled'), 'true'); assert.equal(r[0].firstChild.style.textDecoration, 'line-through'); assert.ok(r[0].dataset.pencil.includes('dashed'));
  await click(r[0]); assert.deepEqual(got, []); assert.equal($(box, 'input'), null);
  await focusOn(r[1]); await key(r[1], 'ArrowRight'); assert.equal(document.activeElement, r[2]); await key(r[2], 'ArrowDown'); assert.equal(document.activeElement, r[4]); await key(r[4], 'ArrowRight'); assert.equal(document.activeElement, r[1]);
  await key(r[1], 'End'); await key(r[4], 'ArrowUp'); assert.deepEqual(got, ['20:00', 'late', '19:30', 'late', '20:00']); assert.equal($(box, '[name=time]').value, '20:00'); assert.deepEqual(r.map(x => x.getAttribute('aria-checked')), ['false', 'false', 'true', 'false', 'false']);
  const it = await mount(h(ui.TimeSlotList, { locale: 'it-IT', columns: 3, slots: [{ value: '19:30' }], value: null })); await click($(it.box, 'button'));
  assert.equal($(it.box, 'button').textContent, '19:30'); assert.equal($(it.box, 'button').getAttribute('aria-checked'), 'false', 'controlled'); assert.ok(it.box.firstChild.style.gridTemplateColumns.startsWith('repeat(3'));
  await mount(h(ui.TimeSlotList)); // no slots: nothing throws
});

test('DatePicker: the calendar opens over the field when there is no room below, and stays inside the screen', async () => {
  const root = document.documentElement, P = window.HTMLElement.prototype, was = Object.getOwnPropertyDescriptor(P, 'getBoundingClientRect'), rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  Object.defineProperty(root, 'clientWidth', { configurable: true, value: 320 }); Object.defineProperty(root, 'clientHeight', { configurable: true, value: 700 });
  const inner = Object.getOwnPropertyDescriptor(window, 'innerHeight'); Object.defineProperty(window, 'innerHeight', { configurable: true, value: 2000 }); // what a phone says while the page overflows
  let top = 600;
  Object.defineProperty(P, 'getBoundingClientRect', { configurable: true, writable: true, value() { return this.getAttribute('role') === 'dialog' ? rect(170, 0, 304, 378) : this.getAttribute('data-pencil')?.includes('field') || this.getAttribute('data-pencil') === 'box-blue' ? rect(158, top, 150, 40) : rect(158, top - 20, 150, 60); } });
  try {
    const { box } = await mount(h(ui.DatePicker)), pop = () => $(box, '[role=dialog]').style;
    await click($(box, '[aria-haspopup]')); assert.equal(pop().bottom, '46px'); assert.equal(pop().top, ''); assert.equal(pop().left, '-150px');
    await key(document.activeElement, 'Escape'); top = 100; await click($(box, '[aria-haspopup]')); assert.equal(pop().top, '66px'); assert.equal(pop().bottom, '');
  } finally { if (was) Object.defineProperty(P, 'getBoundingClientRect', was); else delete P.getBoundingClientRect; delete root.clientWidth; delete root.clientHeight; if (inner) Object.defineProperty(window, 'innerHeight', inner); }
});

test('NumberInput: read in the locale on blur or Enter, never while typing; empty, negative and pasted numbers; the form gets plain digits', async () => {
  const got = [], ref = React.createRef();
  const { box } = await mount(h('form', null, h(ui.NumberInput, { ref, label: 'Quantità', hint: 'h', name: 'qty', locale: 'it-IT', onChange: n => got.push(n), className: 'x' }), h('button', { type: 'button', id: 'else' }, 'x')));
  const i = ref.current; assert.equal(i.inputMode, 'decimal'); assert.equal($(box, 'label').htmlFor, i.id); assert.ok(box.querySelector('.x').contains(i)); assert.equal(i.name, '');
  await focusOn(i); await type(i, '12345,5'); assert.equal(i.value, '12345,5'); assert.deepEqual(got, []);
  await focusOn($(box, '#else')); assert.deepEqual(got, [12345.5]); assert.equal(i.value, '12.345,5'); assert.equal($(box, '[name=qty]').value, '12345.5');
  for (const [text, n] of [['-12', -12], ['1.234.567', 1234567], ['1,234.50', 1234.5], [' 0,25 ', 0.25], ['', null]]) { await focusOn(i); await type(i, text); await key(i, 'Enter'); assert.equal(got.at(-1), n, text); }
  assert.equal($(box, '[name=qty]').value, ''); assert.equal(i.value, '');
  const en = await mount(h(ui.NumberInput, { locale: 'en', defaultValue: 1234.5, onChange: n => got.push(n) })), e = $(en.box, 'input');
  assert.equal(e.value, '1,234.5'); await type(e, '-1,000.25'); await key(e, 'Enter'); assert.equal(got.at(-1), -1000.25); assert.equal(e.value, '-1,000.25');
});

test('NumberInput: no number, outside min and max or too many decimals stays with a message; the value is null and the form is held back', async () => {
  const got = [];
  const App = () => { const [v, set] = React.useState(5); return h('div', null, h(ui.NumberInput, { value: v, locale: 'it-IT', min: 0, max: 10000, decimals: 2, invalidMessage: 'Non è un numero', onChange: n => { got.push(n); set(n); } }), h('button', { id: 'set', onClick: () => set(7) }, 's')); };
  const { box } = await mount(h(App)), i = $(box, 'input');
  assert.equal(i.value, '5');
  const msg = () => { const m = i.getAttribute('aria-describedby'); return m && document.getElementById(m.split(' ').at(-1))?.textContent; };
  for (const [text, says] of [['12abc', 'Non è un numero'], ['1.23', 'Non è un numero'], ['-1', 'The lowest is 0'], ['10.000,5', 'The highest is 10.000'], ['1,234', 'Use at most 2 decimals']]) {
    await type(i, text); await key(i, 'Enter');
    assert.equal(got.at(-1), null, text); assert.equal(i.value, text, 'the text stays: ' + text); assert.equal(msg(), says, text); assert.equal(i.getAttribute('aria-invalid'), 'true'); assert.equal(i.validationMessage, says);
  }
  await type(i, '2,500'); await key(i, 'Enter'); assert.equal(got.at(-1), 2.5, 'zeros after the decimals are no decimals'); assert.equal(i.validationMessage, ''); assert.equal(i.getAttribute('aria-invalid'), null);
  await type(i, 'x'); await key(i, 'Enter'); await click($(box, '#set')); assert.equal(i.value, '7'); assert.equal(i.validationMessage, '', 'a value from outside replaces bad text');
  const w = await mount(h(ui.NumberInput, { decimals: 0, minMessage: m => 'min ' + m, min: 3 })), j = $(w.box, 'input');
  await type(j, '1.5'); await key(j, 'Enter'); assert.equal(j.validationMessage, 'Use a whole number');
  await type(j, '2'); await key(j, 'Enter'); assert.equal(j.validationMessage, 'min 3');
});

test('MoneyInput: the symbol where the locale puts it, the currency decimals always shown, symbol and code taken off pasted text, minor units exact', async () => {
  const got = [];
  const { box } = await mount(h(ui.MoneyInput, { label: 'Prezzo', currency: 'EUR', locale: 'it-IT', minorUnits: true, defaultValue: 1234550, min: 0, name: 'p', onChange: n => got.push(n) })), i = $(box, 'input');
  assert.equal(i.value, '12.345,50'); assert.equal($(box, '[name=p]').value, '1234550');
  const desc = i.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id).textContent); assert.deepEqual(desc, ['€'], 'the symbol after the amount is part of the description');
  for (const [text, n] of [['€ 12,3', 1230], ['12,30 EUR', 1230], ['0,1', 10], ['1.000', 100000], ['19,99', 1999]]) { await type(i, text); await key(i, 'Enter'); assert.equal(got.at(-1), n, text); }
  assert.equal(i.value, '19,99');
  await type(i, '1,999'); await key(i, 'Enter'); assert.equal(got.at(-1), null); assert.equal(i.validationMessage, 'Use at most 2 decimals');
  await type(i, '-5'); await key(i, 'Enter'); assert.equal(i.validationMessage, 'The lowest is 0,00');
  const us = await mount(h(ui.MoneyInput, { currency: 'USD', locale: 'en-US', defaultValue: 5, onChange: n => got.push(n) })), u = $(us.box, 'input');
  assert.equal(u.value, '5.00'); const mark = $(us.box, 'span[id]'); assert.equal(mark.textContent, '$'); assert.ok(mark.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_FOLLOWING, 'the dollar comes first');
  assert.ok(u.getAttribute('aria-describedby').split(' ').includes(mark.id));
  await type(u, '-$1,234.5'); await key(u, 'Enter'); assert.equal(got.at(-1), -1234.5); assert.equal(u.value, '-1,234.50');
  const jp = await mount(h(ui.MoneyInput, { currency: 'JPY', locale: 'ja-JP', minorUnits: true, onChange: n => got.push(n) })), y = $(jp.box, 'input');
  await type(y, '1,200'); await key(y, 'Enter'); assert.equal(got.at(-1), 1200); await type(y, '12.5'); await key(y, 'Enter'); assert.equal(y.validationMessage, 'Use a whole number');
});

const pick = async (inp, files) => act(async () => { Object.defineProperty(inp, 'files', { value: files, configurable: true, writable: true }); inp.dispatchEvent(new window.Event('change', { bubbles: true })); });
const file = (name, bytes, type = '') => new window.File(['x'.repeat(bytes)], name, { type, lastModified: 1 });
test('FileInput: the native input underneath, chosen files listed by name and size, each removed by a labelled button, the focus kept', async () => {
  const got = [], ref = React.createRef();
  const { box } = await mount(h(ui.FileInput, { ref, label: 'Foto', hint: 'JPG o PDF', multiple: true, accept: 'image/*,.pdf', maxSize: 5000, locale: 'en', onChange: f => got.push(f.map(x => x.name)), removeLabel: 'Rimuovi', filesLabel: 'File scelti', className: 'x' }));
  const i = ref.current; assert.equal(i.type, 'file'); assert.ok(i.multiple); assert.equal(i.accept, 'image/*,.pdf'); assert.equal($(box, 'label').htmlFor, i.id); assert.ok($(box, '.x'));
  assert.equal(document.getElementById(i.getAttribute('aria-describedby')).textContent, 'JPG o PDF'); assert.equal(i.tabIndex, 0); assert.equal($(box, 'ul'), null); assert.ok(box.textContent.includes('No file chosen'));
  await pick(i, [file('a.jpg', 1200, 'image/jpeg'), file('b.pdf', 300, 'application/pdf')]);
  assert.deepEqual(got.at(-1), ['a.jpg', 'b.pdf']); const ul = $(box, 'ul[aria-label="File scelti"]'); assert.ok(ul); assert.ok(i.getAttribute('aria-describedby').includes(ul.id));
  assert.ok(ul.textContent.includes('1.2 kB') && ul.textContent.includes('300 byte'), ul.textContent);
  await pick(i, [file('b.pdf', 300, 'application/pdf'), file('c.png', 10, 'image/png'), file('d.exe', 10), file('e.jpg', 9000, 'image/jpeg')]);
  assert.deepEqual(got.at(-1), ['a.jpg', 'b.pdf', 'c.png'], 'added once, the rest turned away');
  const no = $(box, '[role=alert]'); assert.ok(no.textContent.includes('d.exe: This type of file is not accepted') && no.textContent.includes('e.jpg: This file is too large'), no.textContent);
  const rm = [...ul.querySelectorAll('button')]; assert.deepEqual(rm.map(b => b.getAttribute('aria-label')), ['Rimuovi a.jpg', 'Rimuovi b.pdf', 'Rimuovi c.png']); assert.ok(rm.every(b => b.type === 'button'));
  await focusOn(rm[1]); await click(rm[1]); await act(async () => { await new Promise(r => setTimeout(r, 5)); });
  assert.deepEqual(got.at(-1), ['a.jpg', 'c.png']); assert.equal(document.activeElement.getAttribute('aria-label'), 'Rimuovi c.png', 'the focus goes to the next file');
  await click($(box, '[aria-label="Rimuovi c.png"]')); await act(async () => { await new Promise(r => setTimeout(r, 5)); }); assert.equal(document.activeElement.getAttribute('aria-label'), 'Rimuovi a.jpg');
  await click($(box, '[aria-label="Rimuovi a.jpg"]')); await act(async () => { await new Promise(r => setTimeout(r, 5)); }); assert.equal(document.activeElement, i, 'the last one gives the focus to the field'); assert.equal($(box, 'ul[aria-label]'), null);
});

test('FileInput: one file replaces the other, files can be dropped, disabled does nothing, error is tied to the field', async () => {
  const got = [];
  const { box } = await mount(h(ui.FileInput, { label: 'CV', error: 'Required', required: true, onChange: f => got.push(f.map(x => x.name)) })), i = $(box, 'input');
  assert.equal(i.multiple, false); assert.equal(i.getAttribute('aria-invalid'), 'true'); assert.equal(document.getElementById(i.getAttribute('aria-describedby')).textContent, 'Required'); assert.ok(i.required);
  assert.ok(box.textContent.includes('Choose file') && box.textContent.includes('or drop it here'));
  await pick(i, [file('a.pdf', 1)]); await pick(i, [file('b.pdf', 1)]); assert.deepEqual(got.at(-1), ['b.pdf']); assert.equal(i.required, false, 'a chosen file meets required');
  const zone = i.parentNode, drop = files => act(async () => { const e = new window.Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { files } }); zone.dispatchEvent(e); });
  await drop([file('c.pdf', 1), file('d.pdf', 1)]); assert.deepEqual(got.at(-1), ['c.pdf'], 'one file only');
  const off = await mount(h(ui.FileInput, { disabled: true, multiple: true, onChange: f => got.push(f) })), j = $(off.box, 'input'); assert.ok(j.disabled);
  const n = got.length; const z = j.parentNode; await act(async () => { const e = new window.Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { files: [file('x', 1)] } }); z.dispatchEvent(e); }); assert.equal(got.length, n);
  assert.ok(off.box.textContent.includes('Choose files') && off.box.textContent.includes('or drop them here'));
});
