import React from 'react';
import { Icon } from '../core/Icon.jsx';
/* An inline, persistent message. The variant gives the icon, the accent and the role: `error` (or its alias `danger`, as in Toast, Badge and Button) and `warning` are role="alert" (assertive), `info` and `success`
   are role="status" (polite). The icon and the words carry the meaning, colour is only an accent. Announcement caveat: a live region is read out when its
   content changes after it is on the page; an Alert that is already in the page on first render (or is mounted already filled) may not be announced, so for a
   message that must be heard keep a container mounted and render the Alert into it after the event, or move focus to it. `role` can be overridden (for a static note, pass role="note"). */
const V={info:['info','var(--blue-500)','Information','status'],success:['circle-check','var(--green-500)','Success','status'],warning:['triangle-alert','var(--amber-500)','Warning','alert'],error:['circle-alert','var(--red-500)','Error','alert']};
export const Alert=React.forwardRef(function Alert({variant='info',title,children,icon,onDismiss,dismissLabel='Dismiss',variantLabel,action,className,style,...rest},ref){
  const kind=variant==='danger'?'error':V[variant]?variant:'info';
  const [ic,c,word,role]=V[kind];const spoken=variantLabel??word;
  return <div ref={ref} role={role} {...rest} className={className} data-variant={kind} data-pencil="box"
    style={{display:'flex',alignItems:'flex-start',gap:12,boxSizing:'border-box',width:'100%',minWidth:0,padding:'12px 14px 12px 16px',background:'var(--paper-0)',border:'var(--stroke-frame) solid var(--ink-1)',borderLeft:'4px solid '+c,borderRadius:'var(--radius-card)',color:'var(--text-body)',...style}}>
    <span aria-hidden="true" style={{display:'inline-flex',marginTop:2,color:c}}><Icon name={icon||ic} size={16} color={c}/></span>
    <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:4,overflowWrap:'anywhere'}}>
      {spoken&&<span style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)',whiteSpace:'nowrap'}}>{spoken}:</span>}
      {title&&<div style={{font:'var(--fw-medium) 14px/1.35 var(--font-sans)',color:'var(--text-primary)'}}>{title}</div>}
      {children&&<div style={{font:'var(--fw-regular) 13px/1.5 var(--font-sans)',color:'var(--text-muted)'}}>{children}</div>}
      {action&&<div style={{marginTop:6,display:'flex',flexWrap:'wrap',gap:8}}>{action}</div>}
    </div>
    {onDismiss&&<button type="button" aria-label={dismissLabel} onClick={onDismiss} style={{border:0,background:'transparent',padding:8,margin:-6,cursor:'pointer',color:'var(--ink-3)',display:'inline-flex',minWidth:24,minHeight:24,alignItems:'center',justifyContent:'center'}}><Icon name="x" size={14}/></button>}
  </div>;
});
