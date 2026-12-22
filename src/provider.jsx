import React from 'react';
import { DrawingMode } from './drawing.jsx';
import { resolveConfig, resolveMode, MODE_CHOICES } from '@matita/icons/config';

/* The look settings every component follows. There is one switch, `mode`: ink and blueprint are always clean, pencil is
   the hand-drawn one (as in the Drafting Grid Design System). `grid` adds the construction grid behind the page. */
export const MODES = ['ink', 'pencil', 'blueprint'];
export const GRIDS = ['none', 'lines', 'dots'];
export const HANDS = ['sketchy', 'clean'];

const useIsoLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;
const DARK = '(prefers-color-scheme: dark)';

const DEFAULT_CONFIG = resolveConfig(undefined);
const Ctx = React.createContext({
  mode: 'ink', modeSetting: 'ink', prefersDark: false, grid: 'none', hand: 'clean', roughness: 1, lineWeight: 1,
  config: DEFAULT_CONFIG, resolved: { ...DEFAULT_CONFIG.look, mode: 'ink', hand: 'clean' }, set: () => {}, redraw: () => {}, _layers: null
});

/* Props that were given become one config layer, so they sit above `config` and below set(). */
function propsLayer({ mode, grid, hand, roughness, lineWeight, lettering, drawOnMount }) {
  const look = {};
  if (mode !== undefined) look.mode = mode;
  if (grid !== undefined) look.grid = grid;
  if (hand !== undefined && (HANDS.includes(hand) || hand === 'auto')) look.hand = hand;
  if (roughness !== undefined) look.roughness = roughness;
  if (lineWeight !== undefined) look.lineWeight = lineWeight;
  if (lettering !== undefined) look.lettering = lettering;
  const out = { look };
  if (drawOnMount !== undefined) out.drawOnMount = drawOnMount;
  return out;
}

/* A patch from set(): only the values that are allowed, so a bad value leaves the current one alone. */
function cleanPatch(p) {
  const o = {};
  if (MODE_CHOICES.includes(p.mode)) o.mode = p.mode;
  if (GRIDS.includes(p.grid)) o.grid = p.grid;
  if (HANDS.includes(p.hand)) o.hand = p.hand;
  if (p.roughness !== undefined && Number.isFinite(Number(p.roughness))) o.roughness = Number(p.roughness);
  if (p.lineWeight !== undefined && Number.isFinite(Number(p.lineWeight))) o.lineWeight = Number(p.lineWeight);
  return o;
}

const keyOf = v => { try { return JSON.stringify(v, (k, x) => (typeof x === 'function' ? 'fn' : x)) ?? ''; } catch { return String(Math.random()); } };

/** Theme provider and page surface. Props set the starting values; `useMatita().set({ mode: 'pencil' })` (or the Tweaks bar)
    changes them later, and `redraw()` re-drafts the pencil linework. `hand` ('sketchy' or 'clean') draws the linework by hand in any mode; left out it follows the
    mode (sketchy in pencil, clean in ink and blueprint) until set. `roughness` (0 to 1) is how loose the hand is and `lineWeight`
    (0.5 to 3) how heavy the lines are, clean or sketchy. All three can also be changed later with set(), in every mode.

    `config` takes a Matita config object (see `@matita/icons/config`). From lowest to highest priority: built-in defaults, `config`, the props
    above, a nested provider's own config and props, set(), and the props on a component. With `config` the default `mode` is 'system' (light
    colour scheme draws ink, dark draws blueprint, following the OS); without `config` and without a `mode` prop it stays 'ink', as before.
    On the server 'system' draws the light mode and corrects itself once mounted. Saving the user's choice is up to the app. */
export function MatitaProvider({ config, mode, grid, hand, roughness, lineWeight, animate = true, drawOnMount, lettering, className = '', style, children, ...rest }) {
  const parent = React.useContext(Ctx);
  const own = propsLayer({ mode, grid, hand, roughness, lineWeight, lettering, drawOnMount });
  const hasConfig = config != null;
  /* Without `config` the provider is what it always was: ink unless told otherwise, no inheritance. */
  const key = keyOf([config, own]);
  const base = React.useMemo(() => {
    const own_ = propsLayer({ mode, grid, hand, roughness, lineWeight, lettering, drawOnMount });
    if (!hasConfig) return [{ look: { mode: 'ink' } }, own_];
    return [...(parent._layers || []), config, own_];
  }, [key, parent._layers]);          // eslint-disable-line react-hooks/exhaustive-deps
  const [ov, setOv] = React.useState({});
  React.useEffect(() => { setOv(o => (Object.keys(o).length ? {} : o)); }, [key]);
  const set = React.useCallback(patch => setOv(o => ({ ...o, ...cleanPatch(patch || {}) })), []);
  const layers = React.useMemo(() => [...base, { look: ov }], [base, ov]);
  const cfg = React.useMemo(() => resolveConfig(layers), [layers]);

  /* 'system': the server and the first client render use the light mode (so markup matches); a layout effect then reads the OS setting. */
  const system = cfg.look.mode === 'system';
  const [dark, setDark] = React.useState(false);
  const quiet = React.useRef(false);
  useIsoLayoutEffect(() => {
    if (!system || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(DARK);
    const read = first => { if (first) quiet.current = true; setDark(mq.matches); };
    read(true);
    const on = () => read(false);
    if (mq.addEventListener) { mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }
    mq.addListener?.(on); return () => mq.removeListener?.(on);
  }, [system]);
  React.useEffect(() => { quiet.current = false; });
  const modeNow = resolveMode(cfg, dark);

  const [redrawKey, setKey] = React.useState(0);
  const redraw = React.useCallback(() => setKey(k => k + 1), []);
  const hand_ = cfg.look.hand === 'auto' ? (modeNow === 'pencil' ? 'sketchy' : 'clean') : cfg.look.hand, sketchy = hand_ === 'sketchy';
  const look = cfg.look;
  const value = React.useMemo(() => ({
    mode: modeNow, modeSetting: look.mode, prefersDark: dark, grid: look.grid, hand: hand_, roughness: look.roughness, lineWeight: look.lineWeight,
    config: cfg, resolved: { ...look, mode: modeNow, hand: hand_ }, set, redraw, _layers: layers
  }), [modeNow, dark, look, hand_, cfg, layers, set, redraw]);
  /* Clean lines are CSS borders, so line weight scales the stroke tokens they use; the hand (pencil or sketchy) scales its own strokes instead. */
  const w = sketchy || modeNow === 'pencil' ? 1 : look.lineWeight;
  const weights = w === 1 ? undefined : { '--stroke-hair': w + 'px', '--stroke-frame': w + 'px', '--stroke-bold': w * 1.5 + 'px' };
  return (
    <Ctx.Provider value={value}>
      <DrawingMode mode={modeNow} drawKey={redrawKey} sketch={sketchy && modeNow !== 'pencil'} roughness={sketchy ? look.roughness : 0} lineWeight={look.lineWeight} animate={animate && !quiet.current} drawOnMount={cfg.drawOnMount} lettering={look.lettering}
        className={'m-root ' + className} data-grid={look.grid} style={{ ...weights, ...style }} {...rest}>{children}</DrawingMode>
    </Ctx.Provider>
  );
}

/** Give the children their own mode (ink, pencil or blueprint) inside the current page. It adds no box of its own. */
export function Scope({ mode = 'ink', children }) {
  return <DrawingMode mode={mode} animate={false} className="m-scope" style={{ minHeight: 0 }}>{children}</DrawingMode>;
}

/** Give a component a `mode` attribute: it renders in its own scope. Without it the component renders as is. */
export function withScope(Component) {
  const Scoped = React.forwardRef(({ mode, ...props }, ref) => (mode === undefined ? <Component ref={ref} {...props} /> : <Scope mode={mode}><Component ref={ref} {...props} /></Scope>));
  Scoped.displayName = Component.displayName || Component.name;
  return Scoped;
}

export const useMatita = () => React.useContext(Ctx);
