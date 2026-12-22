import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });
const css = readFileSync('dist/ui.css', 'utf8');

test('ui.css carries the design system tokens for all three modes', () => {
  assert.match(css, /\[data-mode="pencil"\]\{/);
  assert.match(css, /\[data-mode="blueprint"\]\{/);
  assert.match(css, /--paper-1:#F6F4EE/);
  assert.match(css, /:root,\[data-mode="ink"\]\{/);
});

test('every font and texture the css points at ships next to it', () => {
  const urls = [...css.matchAll(/url\('\.\/((?:fonts|textures)\/[^']+)'\)/g)].map(m => m[1]);
  assert.ok(urls.length > 10);
  for (const u of urls) assert.ok(existsSync('dist/' + u), u);
  assert.ok(!css.includes('../assets/'));
});

test('the build ships the font licenses', () => {
  for (const f of ['geist-sans', 'geist-mono', 'instrument-serif', 'architects-daughter']) assert.ok(existsSync(`dist/fonts/LICENSE-${f}.txt`), f);
});

test('the library css is scoped to .m-root, not the host page', () => {
  assert.ok(!/(^|\n)body\{/.test(css));
  assert.ok(!/(^|\n)\*,\*::before/.test(css));
});

/* The skip link is the first thing a keyboard user sees: its text must stay readable in every mode and `.m-root a` must not take over. */
test('SkipLink: link rules do not override it, and its colours meet AA in ink, pencil and blueprint', () => {
  assert.match(css, /\.m-root a\.m-skip,\s*\.m-root a\.m-skip:hover,\s*\.m-root a\.m-skip:focus\s*\{[^}]*color:\s*var\(--paper-0\)[^}]*text-decoration:\s*none/);
  assert.match(css, /\.m-skip\s*\{[^}]*background:\s*var\(--ink-1\)/);
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const tok = (file, name) => readFileSync('src/tokens/' + file, 'utf8').match(new RegExp('--' + name + ':(#[0-9A-Fa-f]{6})'))[1];
  for (const f of ['colors.css', 'pencil.css', 'blueprint.css']) assert.ok(ratio(tok(f, 'ink-1'), tok(f, 'paper-0')) >= 4.5, f);
});

/* Badge text sits on its own tint (outline on the page): every pair must reach AA in every mode. */
test('Badge: every tone has at least 4.5:1 between text and background in ink, pencil and blueprint', () => {
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const tones = [...readFileSync('src/components/core/Badge.jsx', 'utf8').matchAll(/(\w+):\['([^']+)','([^']+)','[^']+'\]/g)].map(m => [m[1], m[2], m[3]]);
  assert.equal(tones.length, 7);
  for (const f of ['colors.css', 'pencil.css', 'blueprint.css']) {
    const src = readFileSync('src/tokens/' + f, 'utf8');
    const tok = v => src.match(new RegExp(v.slice(4, -1) + ':(#[0-9A-Fa-f]{6})'))[1];
    for (const [tone, bg, fg] of tones) for (const b of bg === 'transparent' ? ['var(--paper-0)', 'var(--paper-1)', 'var(--paper-2)'] : [bg]) {
      const r = ratio(tok(fg), tok(b));
      assert.ok(r >= 4.5, `${f} ${tone}: ${r.toFixed(2)}`);
    }
  }
});

test('Table: the wrapper scrolls sideways and the table clips nothing', () => {
  assert.match(css, /\.m-table-scroll \{[^}]*overflow-x: auto/);
  assert.doesNotMatch(css, /\.m-table-scroll > table \{[^}]*overflow/, 'clipping the table would cut menus opened in a cell');
});

test('fields and focus: placeholders use a readable token in every mode, and no input loses its focus ring', () => {
  assert.doesNotMatch(css, /:is\(input,select\):focus-visible/);
  assert.match(css, /:where\(\.m-field\)::placeholder \{ color: var\(--text-placeholder\); opacity: 1; \}/);
  assert.doesNotMatch(css, /\.m-root\)? ::placeholder/, 'native inputs keep the browser placeholder');
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const f of ['colors.css', 'pencil.css', 'blueprint.css']) {
    const src = readFileSync('src/tokens/' + f, 'utf8');
    assert.match(src, /--text-placeholder:var\(--ink-3\)/);
    const tok = n => src.match(new RegExp('--' + n + ':(#[0-9A-Fa-f]{6})'))[1];
    assert.ok(ratio(tok('ink-3'), tok('paper-0')) >= 4.5, f);
  }
});

test('field outline token is at least 3:1 against the field and the page in every mode', () => {
  const chan = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = c => .2126 * chan(c[0]) + .7152 * chan(c[1]) + .0722 * chan(c[2]);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const f of ['colors.css', 'pencil.css', 'blueprint.css']) {
    const src = readFileSync('src/tokens/' + f, 'utf8');
    const tok = n => rgb(src.match(new RegExp('--' + n + ':(#[0-9A-Fa-f]{6})'))[1]);
    const [r, g, b, a] = src.match(/--line-field:rgba\((\d+),(\d+),(\d+),([.\d]+)\)/).slice(1).map(Number);
    const over = bg => [r, g, b].map((v, i) => a * v + (1 - a) * bg[i]);
    /* the field is paper-0, its border is painted over that, and the page behind is paper-0 or paper-1 */
    for (const page of ['paper-0', 'paper-1'])
      assert.ok(ratio(over(tok('paper-0')), tok('paper-0')) >= 3 && ratio(over(tok('paper-0')), tok(page)) >= 3, f + ' on ' + page);
  }
  for (const n of ['Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Switch', 'SegmentedControl']) assert.match(readFileSync('src/components/forms/' + n + '.jsx', 'utf8'), /var\(--line-field\)/, n);
});

/* The row's direction is an inline style, so only !important lets the narrow layout win; without it the row never stacks. */
test('Row collapse: the narrow layout overrides the inline direction, reversed or not', () => {
  assert.match(css, /\.m-row-collapse > \.m-row-items \{[^}]*flex-direction: column !important/);
  assert.match(css, /\.m-row-collapse > \.m-row-items\.m-row-reverse \{[^}]*flex-direction: column-reverse !important/);
  assert.match(readFileSync('src/components/layout/Row.jsx', 'utf8'), /reverse&&'m-row-reverse'/);
});
