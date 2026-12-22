import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { VisuallyHidden } from '../a11y/VisuallyHidden.jsx';
const TREND={up:['arrow-up','Up'],down:['arrow-down','Down'],flat:['minus','No change']};
/* A figure with its name: reads "label, value, change, hint" (a term and its descriptions). The icon is decoration. The change is told by an
   arrow and by words, never by colour, and the figure wraps instead of overflowing a narrow tile. */
export const Stat=React.forwardRef(function Stat({value,label,icon,delta,trend,trendLabel,hint,className,style,...rest},ref){
  const t=TREND[trend];
  /* The icon sits top right, out of the text's way, so the figure always has the tile's full width. The figure never breaks (not inside a formatted number,
     not between the currency and the amount): it is sized to the width of its own tile (container units, from its length), and shows its full text as the title when even that is not enough.
     The label wraps at its words. */
  const tip=typeof value==='string'||typeof value==='number'?String(value):undefined;
  /* The size container below has no width of its own, so it says how wide it would like to be (a 22px figure) and a shrink-wrapping row (flex, inline-flex,
     an auto grid column) sizes the tile from that. The narrowest a tile goes is set on the tile, not inside it, so its text can never leave the frame. */
  const pad='clamp(12px,3vw,20px)';
  return <div ref={ref} {...rest} className={className?'m-stat '+className:'m-stat'} data-pencil="box-light" style={{display:'block',minWidth:'calc(6rem + 2 * '+pad+' + 2 * var(--stroke-frame))',boxSizing:'border-box',padding:pad,background:'var(--surface-card)',border:'var(--stroke-frame) solid var(--line-1)',borderRadius:'var(--radius-card)',...style}}>
    {icon&&<span aria-hidden="true" data-pencil="box-light" style={{position:'absolute',top:pad,insetInlineEnd:pad,width:30,height:30,display:'inline-flex',alignItems:'center',justifyContent:'center',color:'var(--ink-2)',background:'var(--paper-2)',border:'var(--stroke-frame) solid var(--line-2)',borderRadius:'var(--radius-1)'}}><Icon name={icon} size={16}/></span>}
    <dl style={{margin:0,'--m-stat-n':tip?Math.max(tip.length,1):1,containerType:'inline-size',containIntrinsicInlineSize:'calc(var(--m-stat-n) * .64 * 22px)',display:'flex',flexDirection:'column',gap:6}}>
      <dt style={{font:'var(--fw-medium) 11px/1.3 var(--font-mono)',letterSpacing:'var(--tracking-label)',textTransform:'uppercase',color:'var(--text-muted)',overflowWrap:'break-word',hyphens:'auto',minHeight:icon?30:undefined,paddingInlineEnd:icon?38:undefined}}>{label}</dt>
      <dd title={tip} style={{margin:0,minWidth:0,font:'var(--fw-medium) clamp(11px,calc(100cqw / (var(--m-stat-n,1) * .64)),28px)/1.15 var(--font-mono)',fontVariantNumeric:'tabular-nums',letterSpacing:'-0.02em',color:'var(--text-primary)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{value}</dd>
      {delta!=null&&<dd style={{margin:0,display:'inline-flex',alignItems:'center',gap:4,font:'var(--fw-medium) 13px/1.3 var(--font-sans)',color:'var(--text-body)'}}>
        {t&&<Icon name={t[0]} size={14}/>}{t&&<VisuallyHidden>{trendLabel??t[1]}{': '}</VisuallyHidden>}<span>{delta}</span>
      </dd>}
      {hint&&<dd style={{margin:0,font:'var(--fw-regular) 12px/1.4 var(--font-sans)',color:'var(--text-muted)'}}>{hint}</dd>}
    </dl>
  </div>;
});
