import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });

/* No DOM here on purpose: server rendering must not touch window. */
assert.equal(typeof window, 'undefined');
const React = (await import('react')).default;
const { renderToString } = await import('react-dom/server');
const ui = await import('../dist/index.js');
const h = React.createElement;
const page = (props, probe) => renderToString(h(ui.MatitaProvider, props, h('p', null, 'hello'), probe));

test('SSR: config renders the same markup as the equal props', () => {
  const props = { mode: 'pencil', grid: 'dots', roughness: 0.5, lineWeight: 1.5, hand: 'sketchy', lettering: 'plain' };
  const config = { look: { mode: 'pencil', grid: 'dots', roughness: 0.5, lineWeight: 1.5, hand: 'sketchy', lettering: 'plain' } };
  assert.equal(page({ config }), page(props));
  assert.equal(page({ config, mode: 'ink' }), page({ mode: 'ink', grid: 'dots', roughness: 0.5, lineWeight: 1.5, hand: 'sketchy', lettering: 'plain' }));
});

test('SSR: the old props markup is unchanged by the new code (ink default)', () => {
  const html = page({});
  assert.match(html, /data-mode="ink"/); assert.match(html, /data-grid="none"/); assert.match(html, /data-lettering="hand"/);
  assert.equal(html, page({ mode: 'ink', grid: 'none', roughness: 1, lineWeight: 1, animate: true }));
});

test('SSR: mode "system" renders the light mode without touching window, and equals ink', () => {
  const sys = page({ mode: 'system' });
  assert.match(sys, /data-mode="ink"/);
  assert.equal(sys, page({ mode: 'ink' }));
  assert.equal(page({ config: {} }), sys);                                  // config default is system
  assert.match(page({ config: { look: { systemModes: { light: 'pencil' } } } }), /data-mode="pencil"/);
});

test('SSR: extra fields on useMatita are present and stable', () => {
  let seen; const P = () => { seen = ui.useMatita(); return null; };
  page({ config: {} }, h(P));
  assert.equal(seen.modeSetting, 'system'); assert.equal(seen.mode, 'ink'); assert.equal(seen.prefersDark, false);
  assert.equal(seen.config.look.mode, 'system'); assert.equal(seen.resolved.mode, 'ink');
});

test('defineMatita is re-exported and returns its argument', () => { const c = { look: { mode: 'ink' } }; assert.equal(ui.defineMatita(c), c); });
