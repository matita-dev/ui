import React from 'react';
import { Icon } from './Icon.jsx';
/* A label, or with onClick a real button (focusable, Enter and Space, the library's focus ring). With onClick and onRemove the root stays a span and holds
   two sibling buttons, since a button inside a button is not valid. Without onClick it is the plain span it always was. */
export const Tag=React.forwardRef(function Tag({children,selected=false,onClick,onRemove,removeLabel='Remove',disabled=false,className,style,...rest},ref){
  const [hov,setHov]=React.useState(false);
  const act=!!onClick,off=act&&disabled;
  const hot=hov&&act&&!off;
  const enter=e=>{rest.onMouseEnter&&rest.onMouseEnter(e);setHov(true)},leave=e=>{rest.onMouseLeave&&rest.onMouseLeave(e);setHov(false)};
  const look={display:'inline-flex',alignItems:'center',gap:6,minHeight:28,maxWidth:'100%',padding:onRemove?'4px 6px 4px 10px':'4px 10px',
    background:selected?'var(--ink-1)':'var(--paper-0)',color:selected?'var(--paper-0)':'var(--ink-2)',
    border:'1px '+(selected?'solid var(--ink-1)':(hot?'solid var(--ink-1)':'dashed var(--line-1)')),borderRadius:'var(--radius-1)',
    font:'var(--fw-regular) 13px/1.2 var(--font-sans)',cursor:off?'not-allowed':act?'pointer':'default',opacity:off?.5:undefined,userSelect:'none'};
  const pencil=selected?'shade box':hot?'box':'box-light dashed';
  /* the x is drawn at 12px, but the button around it is 24x24: the 6px of padding are taken back by a negative margin (the tag's own end padding and the gap),
     so the tag keeps its size and the hit area reaches the tag's edge */
  /* the buttons inside a selected tag draw their focus ring on its dark fill: this hook lets the stylesheet colour that ring (the root needs none) */
  const on=selected?'':undefined;
  const remove=onRemove&&<button type="button" className="m-tag-x" data-selected={on} aria-label={removeLabel} disabled={off} onClick={e=>{e.stopPropagation();onRemove()}} style={{display:'inline-flex',cursor:off?'not-allowed':'pointer',border:0,background:'transparent',color:'inherit',padding:6,margin:-6,borderRadius:'var(--radius-1)'}}><Icon name="x" size={12}/></button>;
  if(!act)return <span ref={ref} {...rest} className={className} data-pencil={pencil} onMouseEnter={enter} onMouseLeave={leave} style={{...look,...style}}>{children}{remove}</span>;
  const reset={appearance:'none',margin:0,textAlign:'start',font:'inherit',color:'inherit',background:'transparent',border:0,padding:0,cursor:'inherit',display:'inline-flex',alignItems:'center',gap:6,minWidth:0};
  if(!onRemove)return <button type="button" ref={ref} {...rest} disabled={off} onClick={onClick} className={className} data-pencil={pencil} onMouseEnter={enter} onMouseLeave={leave} style={{...look,...style}}>{children}</button>;
  /* aria-* (aria-pressed, aria-label, aria-describedby...) describe the control, so they go to the label button; a span ignores aria-pressed. The rest
     (id, data-*, handlers, ref) stays on the span. */
  const aria={},own={};for(const k in rest)(k.startsWith('aria-')?aria:own)[k]=rest[k];
  return <span ref={ref} {...own} onClick={undefined} className={className} data-pencil={pencil} onMouseEnter={enter} onMouseLeave={leave} style={{...look,...style}}>
    <button type="button" {...aria} className="m-tag-main" data-selected={on} disabled={off} onClick={onClick} style={reset}>{children}</button>
    {remove}
  </span>;
});
