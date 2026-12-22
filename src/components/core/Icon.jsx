import React from 'react';
import { drawIcon } from '@matita/icons/engine';
import { useMatita } from '../../provider.jsx';

/* The design system's Icon, drawn from @matita/icons instead of an outside icon set. Same props: `name`, `size`, `color`.
   The glyphs are hand-drawn in every mode; pencil mode adds its graphite grain through data-pencil="svg".

   Defaults come from the provider's config (`icons.size`, `icons.color`, `icons.seed`, `icons.strokeWidth`, `icons.pencil`, `icons.mirror`);
   a prop on the icon always wins. Stroke: an explicit `strokeWidth` (or `weight`) is used as given. Otherwise the stroke is
   `icons.strokeWidth` (1.6 unless configured) times `look.lineWeight` (1 unless configured), so with no config nothing changes.
   `pencil={false}` keeps the grain off even in pencil mode ('auto' and true follow the mode, as before).
   `mirror` true draws the icon flipped left to right; 'auto' (the config default) does not flip yet (the alias/direction step is separate). */
export const Icon = React.forwardRef(function Icon({ name, size, color, seed, strokeWidth, weight, pencil, mirror, style, ...rest }, ref) {
  const { config, lineWeight } = useMatita();
  const d = config.icons;
  const sz = size ?? d.size, col = color ?? d.color, sd = seed ?? d.seed;
  const sw = strokeWidth ?? weight ?? d.strokeWidth * lineWeight;
  const pen = pencil ?? d.pencil, flip = (mirror ?? d.mirror) === true;
  const g = React.useMemo(() => { try { return drawIcon(name, { seed: sd }); } catch { return null; } }, [name, sd]);
  if (!g) return null;
  const paths = [
    ...g.ink.map(([p, w], i) => <path key={i} d={p} strokeWidth={w * sw} />),
    ...(g.dot ? [<path key="dot" d={g.dot} strokeWidth={sw * 1.55} />] : [])
  ];
  return (
    <svg ref={ref} data-sketch="" data-pencil={pen === false ? undefined : 'svg'} width={sz} height={sz} viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill="none" stroke={col} strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', flex: 'none', ...style }} {...rest}>
      {flip ? <g transform="translate(24 0) scale(-1 1)">{paths}</g> : paths}
    </svg>
  );
});
