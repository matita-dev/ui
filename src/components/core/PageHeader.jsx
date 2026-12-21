import React from 'react';
import { cx } from '../layout/shared.jsx';
/* The top of a page or view: an eyebrow, one heading (a node, so <em> can stress a word in the serif italic), a description, and actions that
   wrap under the text when there is no room beside it (no container query, so it also works as a shrink-to-fit item of a Row). The heading takes focus by `headingRef` (tabIndex -1), so an app can move focus
   there when the route changes. */
export const PageHeader=React.forwardRef(function PageHeader({eyebrow,title,description,actions,breadcrumb,level=1,headingRef,className,style,...rest},ref){
  const H='h'+Math.min(6,Math.max(1,level));
  return <header ref={ref} {...rest} className={cx('m-ph',className)} style={{display:'flex',flexDirection:'column',gap:12,minWidth:0,...style}}>
    {breadcrumb}
    <div className="m-ph-row" style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'12px 24px',flexWrap:'wrap',minWidth:0}}>
      <div style={{display:'flex',flexDirection:'column',gap:8,flex:'1 1 20rem',minWidth:0}}>
        {eyebrow&&<div style={{font:'var(--fw-medium) 11px/1 var(--font-mono)',letterSpacing:'var(--tracking-label)',textTransform:'uppercase',color:'var(--text-muted)'}}>{eyebrow}</div>}
        <H ref={headingRef} tabIndex={-1} className="m-ph-title" style={{margin:0,font:'var(--fw-medium) clamp(28px,7vw,'+(level===1?40:32)+'px)/1.1 var(--font-sans)',letterSpacing:'var(--tracking-display)',color:'var(--text-primary)',overflowWrap:'anywhere'}}>{title}</H>
        {description&&<p style={{margin:0,maxWidth:'60ch',font:'var(--fw-regular) 15px/1.55 var(--font-sans)',color:'var(--text-body)'}}>{description}</p>}
      </div>
      {actions&&<div className="m-ph-actions" style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:8,flex:'none',maxWidth:'100%'}}>{actions}</div>}
    </div>
  </header>;
});
