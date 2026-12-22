import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });

/* No DOM: server rendering of Icon with a config must not touch window. */
assert.equal(typeof window, 'undefined');
const React = (await import('react')).default;
const { renderToString } = await import('react-dom/server');
const ui = await import('../dist/index.js');
const h = React.createElement;
const icon = (props, provider) => {
  const el = h(ui.Icon, props);
  return renderToString(provider ? h(ui.MatitaProvider, provider, el) : el);
};
const svg = html => html.match(/<svg data-sketch[\s\S]*?<\/svg>/)?.[0] ?? '';
const widths = html => [...svg(html).matchAll(/ stroke-width="([\d.]+)"/g)].map(m => +m[1]);

/* Markup of the Icon before the config work (captured from the previous build). */
const BASE_CHECK = '<svg data-sketch="" data-pencil="svg" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex:none"><path d="M4.21 11.97Q7.04 14.59 9.37 17.64Q14.91 12.25 19.8 6.27" stroke-width="1.616"></path></svg>';
const BASE_RED = '<svg data-sketch="" data-pencil="svg" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="red" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex:none;opacity:0.5"><path d="M4.63 16.18C4.44 15.76 3.81 14.57 3.54 13.7C3.27 12.84 2.91 11.86 3.02 10.98C3.13 10.11 3.77 9.27 4.22 8.46C4.67 7.65 5.07 6.78 5.72 6.11C6.36 5.44 7.21 4.82 8.09 4.42C8.97 4.02 10 3.8 10.98 3.68C11.97 3.57 13.06 3.48 14 3.71C14.94 3.94 15.79 4.57 16.62 5.07C17.45 5.57 18.37 6.04 18.98 6.73C19.59 7.42 19.91 8.35 20.27 9.21C20.63 10.07 21.13 10.99 21.15 11.88C21.16 12.78 20.72 13.73 20.37 14.59C20.02 15.45 19.63 16.31 19.07 17.05C18.5 17.79 17.76 18.48 16.96 19.02C16.16 19.55 15.2 20.05 14.24 20.25C13.29 20.45 12.24 20.29 11.24 20.23C10.23 20.17 9.14 20.22 8.21 19.9C7.28 19.58 6.08 18.56 5.65 18.3" stroke-width="1.568"></path><path d="M12.1 7.14Q11.73 10.25 11.81 13.35" stroke-width="1.536"></path><path d="M11.85 16.22l.01 0" stroke-width="2.4800000000000004"></path></svg>';

test('no config: markup equals what the Icon drew before (with and without a bare provider)', () => {
  assert.equal(icon({ name: 'check' }), BASE_CHECK);
  assert.equal(icon({ name: 'circle-alert', size: 20, color: 'red', seed: 3, style: { opacity: 0.5 } }), BASE_RED);
  assert.equal(svg(icon({ name: 'check' }, {})), BASE_CHECK);
  assert.equal(svg(icon({ name: 'check' }, { mode: 'pencil', roughness: 0.3 })), BASE_CHECK);   // other look settings do not touch the stroke
  assert.equal(svg(icon({ name: 'check' }, { config: {} })), BASE_CHECK);                          // an empty config changes nothing
});

test('config icons.* are the defaults; props on the icon win', () => {
  const config = { icons: { size: 24, color: 'tomato', seed: 5, strokeWidth: 2 } };
  const a = svg(icon({ name: 'check' }, { config }));
  assert.match(a, /width="24" height="24"/); assert.match(a, /stroke="tomato"/);
  assert.notEqual(a, BASE_CHECK);
  const b = svg(icon({ name: 'check', size: 10, color: 'teal', strokeWidth: 3 }, { config }));
  assert.match(b, /width="10" height="10"/); assert.match(b, /stroke="teal"/);
  assert.equal(b, svg(icon({ name: 'check', size: 10, color: 'teal', strokeWidth: 3, seed: 5 })));  // props alone give the same drawing
  const s5 = svg(icon({ name: 'circle-alert' }, { config })), s0 = svg(icon({ name: 'circle-alert', seed: 0 }, { config }));
  assert.equal(s5, svg(icon({ name: 'circle-alert', seed: 5, size: 24, color: 'tomato', strokeWidth: 2 })));
  assert.notEqual(s5, s0);                                                                         // seed prop beats icons.seed
});

test('stroke: icons.strokeWidth x lineWeight; explicit strokeWidth or weight is used as given', () => {
  const unit = widths(icon({ name: 'check', strokeWidth: 1 }))[0];                                 // per-path factor
  const at = (base, props = {}, provider) => widths(icon({ name: 'check', ...props }, provider))[0] / unit;
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} vs ${b}`);
  close(at(0, {}, { lineWeight: 1.5 }), 2.4);                                                      // 1.6 x 1.5, the proposal's example
  close(at(0, {}, { config: { look: { lineWeight: 1.5 } } }), 2.4);
  close(at(0, {}, { config: { look: { lineWeight: 2 }, icons: { strokeWidth: 1.5 } } }), 3);
  close(at(0, {}, { config: { icons: { strokeWidth: 1.2 } } }), 1.2);
  close(at(0, { strokeWidth: 2 }, { lineWeight: 3 }), 2);                                          // explicit: not scaled
  close(at(0, { weight: 1 }, { lineWeight: 3 }), 1);
  close(at(0, { strokeWidth: 2 }, { config: { icons: { strokeWidth: 5 } } }), 2);
  close(at(0, {}, { lineWeight: 0.5 }), 0.8);
  const dot = html => widths(html).at(-1);
  close(dot(icon({ name: 'circle-alert' }, { lineWeight: 2 })), 1.6 * 2 * 1.55);                 // the dot follows too
});

test('a nested provider lineWeight reaches the icon', async () => {
  const ref = {};
  const Probe = () => { ref.m = ui.useMatita(); return h(ui.Icon, { name: 'check' }); };
  const outer = svg(renderToString(h(ui.MatitaProvider, { config: { look: { lineWeight: 2 } } }, h(ui.MatitaProvider, { config: { look: { lineWeight: 1 } } }, h(Probe)))));
  assert.equal(outer, svg(icon({ name: 'check' }, { config: { look: { lineWeight: 1 } } })));      // nested config wins
  assert.equal(ref.m.lineWeight, 1);
});

test('pencil and mirror', () => {
  assert.doesNotMatch(svg(icon({ name: 'check', pencil: false })), /data-pencil/);
  assert.match(svg(icon({ name: 'check', pencil: true })), /data-pencil="svg"/);
  assert.doesNotMatch(svg(icon({ name: 'check' }, { config: { icons: { pencil: false } } })), /data-pencil/);
  assert.match(svg(icon({ name: 'check' }, { config: { icons: { pencil: false, mirror: true } } })), /<g transform="translate\(24 0\) scale\(-1 1\)">/);
  assert.match(svg(icon({ name: 'check', pencil: true }, { config: { icons: { pencil: false } } })), /data-pencil="svg"/);   // prop beats config
  assert.doesNotMatch(svg(icon({ name: 'check', mirror: false }, { config: { icons: { mirror: true } } })), /<g /);
  assert.doesNotMatch(svg(icon({ name: 'check' }, { config: { icons: { mirror: 'auto' } } })), /<g /);
});

test('SSR: a config renders the same icon markup as the equal props, with no window', () => {
  const config = { look: { lineWeight: 1.5 }, icons: { size: 20, color: 'navy', seed: 2 } };
  const viaProps = svg(icon({ name: 'search', size: 20, color: 'navy', seed: 2 }, { lineWeight: 1.5 }));
  assert.equal(svg(icon({ name: 'search' }, { config })), viaProps);
  assert.equal(svg(icon({ name: 'search' }, { config: { ...config, look: { ...config.look, mode: 'system' } } })), viaProps);
});

test('bad icon values in the config fall back and never throw; unknown names draw nothing', () => {
  const w = console.warn; console.warn = () => {};
  try {
    assert.equal(svg(icon({ name: 'check' }, { config: { icons: { size: -4, strokeWidth: 'x', color: 3, seed: NaN, mirror: 'sideways' }, look: { lineWeight: 'heavy' } } })), BASE_CHECK);
  } finally { console.warn = w; }
  assert.equal(icon({ name: 'no-such-icon-xyz' }, { config: { icons: { size: 30 } } }).includes('<svg data-sketch'), false);
});
