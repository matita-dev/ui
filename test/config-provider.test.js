import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });

const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
/* matchMedia: a prefers-dark query the test can flip, with change listeners. */
let dark = false; const listeners = new Set();
dom.window.matchMedia = q => ({ get matches() { return q.includes('dark') && dark; }, media: q, addEventListener: (_, f) => listeners.add(f), removeEventListener: (_, f) => listeners.delete(f) });
const setDark = async v => { dark = v; await act(async () => { listeners.forEach(f => f()); }); };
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
const mode = box => box.querySelector('[data-drawing-root]').getAttribute('data-mode');
let seen; const Probe = () => { seen = ui.useMatita(); return null; };
const quiet = fn => async () => { const w = console.warn; console.warn = () => {}; try { await fn(); } finally { console.warn = w; } };

test('old props only: ink by default, mode prop, no config involved, extra fields present', async () => {
  dark = true;
  const a = await mount(h(ui.MatitaProvider, null, h(Probe)));
  assert.equal(mode(a.box), 'ink');                                       // dark OS does not change an app that does not opt in
  assert.equal(seen.modeSetting, 'ink'); assert.equal(seen.prefersDark, false);
  assert.equal(seen.config.look.mode, 'ink');
  const b = await mount(h(ui.MatitaProvider, { mode: 'pencil', grid: 'dots', roughness: 0.4, lineWeight: 2, hand: 'clean' }, h(Probe)));
  assert.equal(mode(b.box), 'pencil');
  assert.deepEqual([seen.grid, seen.roughness, seen.lineWeight, seen.hand], ['dots', 0.4, 2, 'clean']);
  dark = false;
});

test('mode "system" follows the OS, and reacts to a change', async () => {
  dark = false;
  const { box } = await mount(h(ui.MatitaProvider, { mode: 'system', animate: false }, h(Probe)));
  assert.equal(mode(box), 'ink'); assert.equal(seen.modeSetting, 'system'); assert.equal(seen.mode, 'ink');
  await setDark(true);
  assert.equal(mode(box), 'blueprint'); assert.equal(seen.prefersDark, true); assert.equal(seen.resolved.mode, 'blueprint');
  await setDark(false);
  assert.equal(mode(box), 'ink');
});

test('system mode with the OS already dark starts blueprint, and the listener is removed on unmount', async () => {
  dark = true;
  const { box, root } = await mount(h(ui.MatitaProvider, { config: {}, animate: false }, h(Probe)));   // config alone: default mode is system
  assert.equal(mode(box), 'blueprint');
  assert.ok(listeners.size >= 1);
  const before = listeners.size;
  await act(async () => { root.unmount(); });
  assert.equal(listeners.size, before - 1);
  dark = false;
});

test('systemModes in config picks the modes system maps to', async () => {
  dark = true;
  const { box } = await mount(h(ui.MatitaProvider, { config: { look: { systemModes: { dark: 'pencil' } } }, animate: false }));
  assert.equal(mode(box), 'pencil');
  dark = false;
});

test('a fixed mode does not subscribe to the OS', async () => {
  const before = listeners.size;
  await mount(h(ui.MatitaProvider, { config: { look: { mode: 'pencil' } } }));
  assert.equal(listeners.size, before);
});

test('precedence: config < props < nested provider < set()', async () => {
  const config = { look: { mode: 'pencil', grid: 'lines', lineWeight: 1.5 } };
  const a = await mount(h(ui.MatitaProvider, { config }, h(Probe)));
  assert.deepEqual([seen.mode, seen.grid, seen.lineWeight], ['pencil', 'lines', 1.5]);
  const b = await mount(h(ui.MatitaProvider, { config, mode: 'blueprint', lineWeight: 2 }, h(Probe)));
  assert.deepEqual([seen.mode, seen.grid, seen.lineWeight], ['blueprint', 'lines', 2]);          // props win, config fills the rest
  let outer, inner;
  const O = () => { outer = ui.useMatita(); return null; }, I = () => { inner = ui.useMatita(); return null; };
  await mount(h(ui.MatitaProvider, { config, mode: 'blueprint' }, h(O), h(ui.MatitaProvider, { config: { look: { mode: 'ink', roughness: 0.2 } } }, h(I))));
  assert.deepEqual([outer.mode, inner.mode], ['blueprint', 'ink']);                                // nested wins over parent
  assert.deepEqual([inner.grid, inner.lineWeight, inner.roughness], ['lines', 1.5, 0.2]);        // and inherits what it leaves out
  await act(async () => { inner.set({ mode: 'pencil', grid: 'dots' }); });
  assert.deepEqual([inner.mode, inner.grid, outer.mode], ['pencil', 'dots', 'blueprint']);       // set() beats the nested props, only for that provider
  await act(async () => { inner.set({ mode: 'bogus', grid: 'nope' }); });
  assert.deepEqual([inner.mode, inner.grid], ['pencil', 'dots']);                                  // a bad value keeps the current one
  await act(async () => { inner.set({ mode: 'system' }); });
  assert.equal(inner.modeSetting, 'system');
});

test('nested provider without config stays what it was: ink, no inheritance', async () => {
  let inner; const I = () => { inner = ui.useMatita(); return null; };
  await mount(h(ui.MatitaProvider, { config: { look: { mode: 'pencil', grid: 'dots' } } }, h(ui.MatitaProvider, null, h(I))));
  assert.deepEqual([inner.mode, inner.grid], ['ink', 'none']);
});

test('changing props resets set(), as before; an inline config object does not', async () => {
  const { root, box } = await mount(h(ui.MatitaProvider, { config: { look: { mode: 'ink' } }, animate: false }, h(Probe)));
  await act(async () => { seen.set({ mode: 'pencil' }); });
  assert.equal(mode(box), 'pencil');
  await act(async () => { root.render(h(ui.MatitaProvider, { config: { look: { mode: 'ink' } }, animate: false }, h(Probe))); });   // new object, same content
  assert.equal(mode(box), 'pencil');
  await act(async () => { root.render(h(ui.MatitaProvider, { config: { look: { mode: 'blueprint' } }, animate: false }, h(Probe))); });
  assert.equal(mode(box), 'blueprint');
});

test('invalid config values fall back and warn, never throw', quiet(async () => {
  const { box } = await mount(h(ui.MatitaProvider, { config: { look: { mode: 'neon', grid: 'lines' } }, animate: false }));
  assert.equal(mode(box), 'ink');   // falls back to the default, system, which is light here
  assert.equal(box.querySelector('[data-drawing-root]').getAttribute('data-grid'), 'lines');
}));

test('Tweaks keeps working inside a config provider', async () => {
  const { box } = await mount(h(ui.MatitaProvider, { config: { look: { mode: 'ink' } }, animate: false }, h(ui.Tweaks)));
  const pencil = [...box.querySelectorAll('button')].find(b => b.textContent === 'Pencil');
  await act(async () => { pencil.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
  assert.equal(mode(box), 'pencil');
});
