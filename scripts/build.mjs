import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

/* ui.css = the Drafting Grid Design System tokens in the design system's own order, then the few rules the library adds
   (src/extra.css). Fonts and textures sit next to it. */
const CSS = ['fonts', 'colors', 'typography', 'spacing', 'effects', 'pencil', 'blueprint', 'base'].map(n => `src/tokens/${n}.css`).concat('src/extra.css');
const css = CSS.map(f => readFileSync(f, 'utf8')).join('\n');

function assets(dir) {
  mkdirSync(`${dir}/fonts`, { recursive: true }); mkdirSync(`${dir}/textures`, { recursive: true });
  for (const f of readdirSync('src/fonts')) copyFileSync(`src/fonts/${f}`, `${dir}/fonts/${f}`);
  for (const f of readdirSync('src/textures')) copyFileSync(`src/textures/${f}`, `${dir}/textures/${f}`);
  writeFileSync(`${dir}/ui.css`, css);
}

/* `@matita/icons/config` ships from @matita/icons 0.9.0. Where the installed icons package has it, it stays an import (the app and ui then share
   one copy). Where it does not yet (the 0.5.x in node_modules before the 0.9.0 release), the build bundles the sibling checkout's copy so
   dist still runs. Once the peer range is raised to the release that has it, this fallback never triggers. */
const require_ = createRequire(import.meta.url);
let hasConfig = true;
try { require_.resolve('@matita/icons/config'); } catch { hasConfig = false; }
const sibling = new URL('../../icons/dist/esm/config.js', import.meta.url);
const configFallback = { name: 'matita-config', setup(b) { b.onResolve({ filter: /^@matita\/icons\/config$/ }, () => ({ path: sibling.pathname.replace(/^\/([A-Za-z]:)/, '$1') })); } };
if (!hasConfig) { if (!existsSync(sibling)) throw new Error('@matita/icons/config not found: build ../icons first or install @matita/icons 0.9.0'); console.warn('note: @matita/icons/config bundled from ../icons (installed icons package is older)'); }

mkdirSync('dist', { recursive: true });
await build({
  plugins: hasConfig ? [] : [configFallback],
  entryPoints: ['src/index.js'], outfile: 'dist/index.js', bundle: true, format: 'esm', jsx: 'automatic',
  loader: { '.js': 'jsx' }, external: ['react', 'react/jsx-runtime', '@matita/icons/engine', ...(hasConfig ? ['@matita/icons/config'] : [])],
});
assets('dist');
copyFileSync('src/index.d.ts', 'dist/index.d.ts');

console.log('built');
