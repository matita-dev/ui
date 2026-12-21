import React from 'react';
import { Icon } from '../core/Icon.jsx';
const SIZES={sm:{pad:'clamp(16px,4vw,24px)',ic:28,h:16,fs:13,gap:8},md:{pad:'clamp(24px,6vw,48px)',ic:40,h:20,fs:14,gap:12}};
/* "Nothing here yet": an icon (decoration), a heading of `headingLevel`, a line of text and an optional action. `live` makes it a status region, for when
   it replaces a list that the person just filtered or emptied, so the change is announced. `framed` draws a dashed outline. */
export const EmptyState=React.forwardRef(function EmptyState({icon='inbox',title,children,action,size='md',headingLevel=3,framed=false,live=false,className,style,...rest},ref){
  const s=SIZES[size]||SIZES.md;const H='h'+Math.min(6,Math.max(1,headingLevel));
  return <div ref={ref} {...rest} className={className} role={live?'status':undefined} data-pencil={framed?'box-light dashed':undefined}
    style={{display:'flex',flexDirection:'column',alignItems:'center',textAlign:'center',gap:s.gap,boxSizing:'border-box',width:'100%',minWidth:0,padding:s.pad,color:'var(--text-body)',border:framed?'var(--stroke-frame) dashed var(--line-1)':'0',borderRadius:framed?'var(--radius-card)':0,...style}}>
    {icon&&<span aria-hidden="true" style={{display:'inline-flex',color:'var(--ink-3)'}}><Icon name={icon} size={s.ic}/></span>}
    {title&&<H style={{margin:0,font:'var(--fw-medium) '+s.h+'px/1.3 var(--font-sans)',letterSpacing:'-0.01em',color:'var(--text-primary)',overflowWrap:'anywhere'}}>{title}</H>}
    {children&&<div style={{maxWidth:'44ch',font:'var(--fw-regular) '+s.fs+'px/1.5 var(--font-sans)',color:'var(--text-muted)',overflowWrap:'anywhere'}}>{children}</div>}
    {action&&<div style={{marginTop:4,display:'flex',flexWrap:'wrap',justifyContent:'center',gap:8}}>{action}</div>}
  </div>;
});
