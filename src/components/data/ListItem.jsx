import React from 'react';
import { ListCtx } from './List.jsx';
import { cx } from '../layout/shared.jsx';
const reset={appearance:'none',margin:0,padding:'8px 0',border:0,background:'transparent',color:'inherit',font:'inherit',textAlign:'left',textDecoration:'none',cursor:'pointer',display:'flex',alignItems:'center',flex:1,alignSelf:'stretch',width:'100%',minWidth:0};
/* One row: a `leading` control or icon, the content, `meta`, and `actions`. The row is a plain li; with `href` or `onClick` (or `interactive`) the content
   is the link or button, so the actions beside it stay separate controls in reading order. `done` strikes the content through (the state itself
   is the checkbox's). `revealActions` shows the actions on hover only for a mouse, always on touch, and always while anything in the row has focus. */
export const ListItem=React.forwardRef(function ListItem({leading,children,meta,actions,selected=false,done=false,interactive=false,href,onClick,revealActions=false,as:Tag='li',className,style,...rest},ref){
  const {divided,first}=React.useContext(ListCtx);const [hov,setHov]=React.useState(false);
  const act=!!(href||onClick||interactive);const Ctl=href?'a':'button';
  const body=<span style={{display:'block',minWidth:0,flex:1,overflowWrap:'anywhere',font:'var(--fw-regular) 14px/1.4 var(--font-sans)',color:done?'var(--text-muted)':'var(--text-primary)',textDecoration:done?'line-through':'none'}}>{children}</span>;
  return <Tag ref={ref} {...rest} className={cx('m-li',revealActions&&'m-li-reveal',className)} aria-current={selected?'true':undefined} data-selected={selected||undefined} data-done={done||undefined}
    onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{position:'relative',display:'flex',alignItems:'center',gap:12,minHeight:'var(--m-hit-row,44px)',padding:'0 8px',boxSizing:'border-box',minWidth:0,
      background:selected?'var(--surface-accent-soft)':act&&hov?'var(--paper-2)':'transparent',boxShadow:selected?'inset 2px 0 0 var(--blue-500)':'none',transition:'background var(--dur-fast)',...style}}>
    {divided&&!first&&<span aria-hidden="true" data-pencil="h-flow" style={{position:'absolute',left:0,right:0,top:'calc(var(--m-list-gap,0px) / -2)',height:1,background:'var(--line-1)'}}/>}
    {leading&&<span className="m-li-leading" style={{flex:'none',display:'inline-flex',alignItems:'center',color:'var(--ink-2)'}}>{leading}</span>}
    <div className="m-li-main" style={{flex:'1 1 0',minWidth:0,alignSelf:'stretch',display:'flex',alignItems:'center',padding:act?0:'8px 0'}}>{act?<Ctl {...(href?{href}:{type:'button'})} onClick={onClick} className="m-li-ctl" style={reset}>{body}</Ctl>:body}</div>
    {meta&&<span className="m-li-meta" style={{flex:'none',font:'var(--fw-regular) 12px/1.3 var(--font-mono)',color:'var(--text-muted)'}}>{meta}</span>}
    {actions&&<span className="m-li-actions" style={{flex:'none',display:'inline-flex',alignItems:'center',gap:4}}>{actions}</span>}
  </Tag>;
});
