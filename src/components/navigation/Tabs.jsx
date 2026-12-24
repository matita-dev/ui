import React from 'react';
import { tabId, panelId } from './TabPanel.jsx';
import { VisuallyHidden } from '../a11y/VisuallyHidden.jsx';
import { useRowFit } from './useRowFit.js';
const fade=e=>'linear-gradient(to right,'+(e.l?'transparent 0,#000 32px':'#000 0')+','+(e.r?'#000 calc(100% - 32px),transparent 100%':'#000 100%')+')';
export const Tabs=React.forwardRef(function Tabs({items=[],value,defaultValue,onChange,variant='underline',numbered=false,wrap=false,id:base,className,style,...rest},ref){
  const [inner,setInner]=React.useState(defaultValue??(items[0]&&(items[0].id??items[0])));const cur=value??inner;
  /* A row wider than its space scrolls inside itself: the edges fade where more tabs are hidden, and the selected tab is kept in view. With `wrap` it goes to
     more lines instead. */
  const root=React.useRef(null);
  const setRoot=React.useCallback(n=>{root.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const [edge,measure]=useRowFit(root,'[role="tab"]',wrap);const scrolls=!wrap&&edge.fits===false;
  React.useEffect(()=>{const n=root.current,t=n&&n.querySelector('[role="tab"][aria-selected="true"]');if(!t||!n.clientWidth)return;const pad=36,a=t.offsetLeft-pad,b=t.offsetLeft+t.offsetWidth+pad-n.clientWidth;
    if(a<n.scrollLeft)n.scrollLeft=window.getComputedStyle(n).direction==='rtl'?a:Math.max(0,a);else if(b>n.scrollLeft)n.scrollLeft=b;},[cur]);
  const seg=variant==='segmented';const ids=items.map(it=>it.id??it);const pick=id=>{setInner(id);onChange&&onChange(id)};
  const nav=e=>{const k=e.key;if(!['ArrowRight','ArrowLeft','Home','End'].includes(k))return;e.preventDefault();const i=ids.indexOf(cur);const n=k==='Home'?0:k==='End'?ids.length-1:(i+(k==='ArrowRight'?1:-1)+ids.length)%ids.length;pick(ids[n]);e.currentTarget.querySelectorAll('[role="tab"]')[n].focus();};
  return <div ref={setRoot} {...rest} id={base} className={className?'m-tabs '+className:'m-tabs'} role="tablist" data-scrolls={scrolls||undefined} onKeyDown={nav} onScroll={measure} data-more={edge.l&&edge.r?'both':edge.l?'start':edge.r?'end':undefined} data-pencil={seg?'box-light field':'rule-b rule-light'} style={{display:'flex',gap:seg?0:'clamp(16px,5vw,28px)',borderBottom:seg?'none':'var(--stroke-frame) solid var(--line-1)',border:seg?'var(--stroke-frame) solid var(--line-field)':undefined,width:seg?'fit-content':undefined,borderRadius:seg?'var(--radius-1)':0,padding:seg?2:0,background:seg?'var(--paper-0)':'transparent',maxWidth:'100%',minWidth:0,...(wrap?{flexWrap:'wrap',rowGap:seg?2:12}:edge.fits?{}:{overflowX:'auto',overflowY:'hidden',scrollbarWidth:'none'}),...(edge.l||edge.r?{WebkitMaskImage:fade(edge),maskImage:fade(edge)}:{}),...style}}>
    {items.map((it,i)=>{const id=it.id??it;const lab=it.label??it;const on=id===cur;
      return <button key={id} type="button" role="tab" className="m-tab" id={base?tabId(base,id):undefined} aria-controls={base?panelId(base,id):undefined} aria-selected={on} tabIndex={on?0:-1} data-pencil={on?(seg?'shade':'rule-b'):undefined} onClick={()=>pick(id)}
        style={{display:'inline-flex',alignItems:'center',gap:'clamp(5px,1.6vw,8px)',background:seg&&on?'var(--ink-1)':'transparent',color:seg?(on?'var(--paper-0)':'var(--ink-3)'):(on?'var(--ink-1)':'var(--ink-3)'),
        border:0,borderBottom:seg?0:'calc(var(--stroke-frame) * 2) solid '+(on?'var(--ink-1)':'transparent'),marginBottom:seg?0:-1,padding:seg?'0 clamp(9px,3vw,14px)':'0 0 12px',height:seg?30:'auto',borderRadius:seg?1:0,
        flex:'none',whiteSpace:'nowrap',font:'var(--fw-medium) clamp(12.5px,3.6vw,14px)/1 var(--font-sans)',cursor:'pointer',transition:'color var(--dur-fast)'}}>
        {numbered&&<span style={{font:'var(--fw-medium) 11px/1 var(--font-mono)',color:seg&&on?'inherit':on?'var(--blue-500)':'var(--ink-3)'}}>{String(i+1).padStart(2,'0')}</span>}
        {lab}
        {it.count!=null&&<span style={{font:'var(--fw-regular) 11px/1 var(--font-mono)',color:seg&&on?'inherit':'var(--ink-3)'}}>{it.count}{it.countLabel&&<VisuallyHidden>{' '}{it.countLabel}</VisuallyHidden>}</span>}
      </button>;})}
  </div>;
});
