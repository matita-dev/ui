import React from 'react';
import { Icon } from '../core/Icon.jsx';
/* The trigger button and the animated panel, shared by Collapsible and Accordion. The panel animates its height (grid rows 0fr to 1fr),
   keeps its content out of the tab order and the accessibility tree while closed, and follows prefers-reduced-motion through the root CSS.
   It clips only while it moves or is closed (.m-panel), so focus rings, menus and lists inside an open panel are never cut. */
export function Trigger({id,panelId,open,disabled,locked,group,onClick,onKeyDown,children}){
  return <button type="button" id={id} data-trigger={group} aria-expanded={open} aria-controls={panelId} aria-disabled={locked||undefined} disabled={disabled} onClick={onClick} onKeyDown={onKeyDown}
    style={{display:'flex',alignItems:'center',gap:12,width:'100%',minHeight:'var(--m-hit-row,34px)',padding:'12px 0',margin:0,background:'transparent',border:0,borderRadius:'var(--radius-control)',textAlign:'start',
    font:'var(--fw-medium) 15px/1.35 var(--font-sans)',color:'var(--text-primary)',cursor:disabled?'not-allowed':locked?'default':'pointer',opacity:disabled?.5:1}}>
    <span style={{flex:1,minWidth:0,overflowWrap:'anywhere'}}>{children}</span>
    <Icon name="chevron-down" size={16} color="var(--ink-3)" style={{transform:open?'rotate(180deg)':'none',transition:'transform var(--dur-base) var(--ease-draft)'}}/>
  </button>;
}
export function Panel({id,labelledBy,open,region=true,children}){
  return <div id={id} role={region?'region':undefined} aria-labelledby={region?labelledBy:undefined} data-state={open?'open':'closed'} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gridTemplateRows:open?'1fr':'0fr',transition:'grid-template-rows var(--dur-base) var(--ease-draft)'}}>
    <div className="m-panel" data-state={open?'open':'closed'} style={{minHeight:0,minWidth:0,visibility:open?'visible':'hidden',transition:'visibility 0s linear '+(open?'0s':'var(--dur-base)')}}>
      <div style={{padding:'2px 0 14px',font:'var(--fw-regular) 15px/1.55 var(--font-sans)',color:'var(--text-body)'}}>{children}</div>
    </div>
  </div>;
}
/* One section that opens and closes. Controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`. */
export const Collapsible=React.forwardRef(function Collapsible({trigger,children,open,defaultOpen=false,onOpenChange,disabled=false,className,style,...rest},ref){
  const [inner,setInner]=React.useState(defaultOpen);const cur=open??inner;
  const uid=React.useId(),bid=uid+'b',pid=uid+'p';
  const toggle=()=>{const n=!cur;if(open===undefined)setInner(n);onOpenChange&&onOpenChange(n);};
  return <div ref={ref} {...rest} className={className} data-state={cur?'open':'closed'} data-pencil="rule-b rule-light" style={{borderBottom:'var(--stroke-frame) solid var(--line-1)',...style}}>
    <Trigger id={bid} panelId={pid} open={cur} disabled={disabled} onClick={toggle}>{trigger}</Trigger>
    <Panel id={pid} labelledBy={bid} open={cur}>{children}</Panel>
  </div>;
});
