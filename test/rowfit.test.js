import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

/* A DOM for React, set up before react-dom is loaded. */
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'Event'])
  Object.defineProperty(globalThis, k, { value: k === 'window' ? dom.window : k === 'document' ? dom.window.document : dom.window[k] ?? globalThis[k], configurable: true, writable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
const React = (await import('react')).default;
const { act } = await import('react');
const { createRoot } = await import('react-dom/client');
const ui = await import(process.env.UI_DIST || '../dist/index.js');
const h = React.createElement;

/* A row that does not fit, scrolled to fractional positions (a 1.25 or 1.5 device pixel ratio): every measure gives the same edges, so nothing renders again. */
for (const [name, el, role, list] of [
  ['SegmentedControl', p => h(ui.SegmentedControl, { 'aria-label': 'P', options: ['Contanti', 'Carta di credito', 'Bonifico bancario', 'Assegno circolare', 'Satispay'], defaultValue: 'Contanti', ...p }), 'radio', 'radiogroup'],
  ['Tabs', p => h(ui.Tabs, { items: ['Prenotazioni confermate', 'Pagamenti ricevuti', 'Fatture emesse', 'Note di credito', 'Clienti'], ...p }), 'tab', 'tablist'],
]) test(`useRowFit (${name}): fractional scroll positions with unchanged edges do not render again and never loop`, async () => {
  const P = dom.window.HTMLElement.prototype; let sl = 0;
  const at = n => [...n.parentNode.children].indexOf(n);
  Object.defineProperty(P, 'clientWidth', { get() { return this.getAttribute('role') === list ? 317 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetLeft', { get() { return this.getAttribute('role') === role ? 3 + at(this) * 118 : 0; }, configurable: true });
  Object.defineProperty(P, 'offsetWidth', { get() { return this.getAttribute('role') === role ? 118 : 0; }, configurable: true });
  Object.defineProperty(P, 'scrollLeft', { get() { return this.getAttribute('role') === list ? sl : 0; }, set(v) { if (this.getAttribute('role') === list) sl = v; }, configurable: true });
  try {
    let commits = 0;
    const box = document.createElement('div'); document.body.appendChild(box); const root = createRoot(box);
    await act(async () => { root.render(h(React.Profiler, { id: 'p', onRender: () => { commits++; } }, el({}))); });
    const n = box.querySelector(`[role=${list}]`);
    await act(async () => { sl = 12.4; n.dispatchEvent(new window.Event('scroll')); });
    assert.equal(n.getAttribute('data-more'), 'both');
    const before = commits;
    for (const x of [12.8, 13.2, 40.6, 41.000003, 99.5, 100.25, 120.75]) await act(async () => { sl = x; n.dispatchEvent(new window.Event('scroll')); });
    assert.equal(n.getAttribute('data-more'), 'both');
    assert.equal(commits - before, 0, 'an unchanged measure must not re-render the row');
  } finally { delete P.clientWidth; delete P.offsetLeft; delete P.offsetWidth; delete P.scrollLeft; }
});
