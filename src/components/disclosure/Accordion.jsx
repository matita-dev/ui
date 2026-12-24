import React from 'react';
import { Trigger, Panel } from './Collapsible.jsx';
/* A stack of collapsible sections. type="single" (default) keeps one open, type="multiple" lets any number be open.
   Keyboard: arrows move between the section headers, Home and End jump to the first and last. Only this accordion's own headers count:
   a Tabs, a Select or another Accordion inside a section keeps its keys to itself. Each header sits in a heading of `headingLevel`. */
const arr=v=>v==null?[]:Array.isArray(v)?v:[v];
export const Accordion=React.forwardRef(function Accordion({items=[],type='single',value,defaultValue,onChange,collapsible=true,headingLevel=3,className,style,...rest},ref){
  const H='h'+Math.min(6,Math.max(1,headingLevel));
  const multi=type==='multiple';
  const [inner,setInner]=React.useState(()=>arr(defaultValue));
  const cur=arr(value!==undefined?value:inner);
  const uid=React.useId();const root=React.useRef(null);
  const setRoot=React.useCallback(n=>{root.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const toggle=id=>{
    const on=cur.includes(id);if(on&&!multi&&!collapsible)return;
    const next=multi?(on?cur.filter(x=>x!==id):[...cur,id]):on?[]:[id];
    if(value===undefined)setInner(next);
    onChange&&onChange(multi?next:next[0]??null);
  };
  const nav=e=>{
    const k=e.key;if(!['ArrowDown','ArrowUp','Home','End'].includes(k))return;
    const bs=[...root.current.querySelectorAll('button[data-trigger]')].filter(b=>b.dataset.trigger===uid&&!b.disabled);const i=bs.indexOf(e.currentTarget);if(i<0)return;
    e.preventDefault();bs[k==='Home'?0:k==='End'?bs.length-1:(i+(k==='ArrowDown'?1:-1)+bs.length)%bs.length].focus();
  };
  /* more than six named regions would crowd a screen reader's landmark list */
  const region=items.length<=6;
  return <div ref={setRoot} {...rest} className={className} data-pencil="box-light" style={{border:'var(--stroke-frame) solid var(--line-1)',borderRadius:'var(--radius-card)',background:'var(--surface-card)',padding:'0 clamp(14px,3vw,20px)',...style}}>
    {items.map((it,i)=>{const id=it.id??String(i),on=cur.includes(id),bid=uid+'b'+i,pid=uid+'p'+i,last=i===items.length-1;
      return <div key={id} data-state={on?'open':'closed'} data-pencil={last?undefined:'rule-b rule-light'} style={{borderBottom:last?0:'var(--stroke-frame) solid var(--line-1)'}}>
        <H style={{margin:0,font:'inherit',letterSpacing:'inherit'}}><Trigger id={bid} panelId={pid} group={uid} open={on} disabled={it.disabled} locked={on&&!multi&&!collapsible} onClick={()=>toggle(id)} onKeyDown={nav}>{it.title}</Trigger></H>
        <Panel id={pid} labelledBy={bid} open={on} region={region}>{it.content}</Panel>
      </div>;})}
  </div>;
});
