import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { useRowFit } from '../navigation/useRowFit.js';
const H={sm:28,md:34};
/* The edges fade where more segments are hidden: the cue that the row scrolls (the same fade as Tabs). */
const fade=e=>'linear-gradient(to right,'+(e.l?'transparent 0,#000 32px':'#000 0')+','+(e.r?'#000 calc(100% - 32px),transparent 100%':'#000 100%')+')';
/* One choice out of a few, set like Tabs' segmented look but with a radiogroup's meaning: it changes a value, not a panel. One tab stop (the selected
   segment); arrows move and select, Home and End jump. The chosen segment is filled and aria-checked. Name the group with aria-label or aria-labelledby. */
export const SegmentedControl=React.forwardRef(function SegmentedControl({options=[],value,defaultValue,onChange,size='md',disabled=false,name,className,style,onKeyDown,...rest},ref){
  const vals=options.map(o=>typeof o==='string'?o:o.value);
  const [inner,setInner]=React.useState(defaultValue);const cur=value??inner;const tab=vals.includes(cur)?cur:vals[0];
  const pick=v=>{if(disabled)return;setInner(v);onChange&&onChange(v)};
  const nav=e=>{onKeyDown&&onKeyDown(e);if(e.defaultPrevented||disabled||!vals.length)return;const k=e.key;if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(k))return;e.preventDefault();
    const i=Math.max(0,vals.indexOf(tab));const n=k==='Home'?0:k==='End'?vals.length-1:(i+(k==='ArrowRight'||k==='ArrowDown'?1:-1)+vals.length)%vals.length;pick(vals[n]);e.currentTarget.querySelectorAll('[role="radio"]')[n].focus();};
  const h=H[size]||H.md;
  const root=React.useRef(null);const setRoot=React.useCallback(n=>{root.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const [edge,measure]=useRowFit(root,'[role="radio"]');const fits=edge.fits;
  /* A row wider than its space keeps the selected segment in view: on mount at once, afterwards smoothly unless the user asks for reduced motion.
     Effects do not run on the server. */
  const first=React.useRef(true),moved=React.useRef(false),fitsNow=React.useRef(fits);fitsNow.current=fits;
  const reveal=React.useCallback(init=>{const n=root.current,t=n&&n.querySelector('[role="radio"][aria-checked="true"]');if(!t||!n.clientWidth||fitsNow.current)return;
    const pad=36,rtl=window.getComputedStyle(n).direction==='rtl',a=t.offsetLeft-pad,b=t.offsetLeft+t.offsetWidth+pad-n.clientWidth,x=n.scrollLeft;let to=null;
    if(a<x)to=rtl?a:Math.max(0,a);else if(b>x)to=b;if(to==null)return;
    const calm=init||(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(!calm&&typeof n.scrollTo==='function')n.scrollTo({left:to,behavior:'smooth'});else{n.scrollLeft=to;measure();}},[measure]);
  React.useEffect(()=>{const init=first.current;first.current=false;if(fits)return;reveal(init);},[cur,fits,reveal]);
  /* The first scroll can run before the web fonts are in: the segments then grow and the selected one ends up cut at the edge. So the step runs again,
     at once, whenever the row or a segment changes size and when the fonts are ready, until the user scrolls the row by hand. */
  React.useEffect(()=>{const n=root.current;if(!n)return;let live=true;const again=()=>{if(live&&!moved.current)reveal(true);};
    let ro;if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(again);ro.observe(n);n.querySelectorAll('[role="radio"]').forEach(c=>ro.observe(c));}
    if(typeof document!=='undefined'&&document.fonts&&document.fonts.ready)document.fonts.ready.then(again,()=>{});
    return()=>{live=false;ro&&ro.disconnect();};},[reveal,options.length]);
  const byHand=()=>{moved.current=true;};
  return <div ref={setRoot} {...rest} className={className?'m-seg '+className:'m-seg'} role="radiogroup" aria-disabled={disabled||undefined} onKeyDown={nav} onScroll={e=>{rest.onScroll&&rest.onScroll(e);measure()}} onWheel={e=>{rest.onWheel&&rest.onWheel(e);byHand()}} onTouchStart={e=>{rest.onTouchStart&&rest.onTouchStart(e);byHand()}} data-more={edge.l&&edge.r?'both':edge.l?'start':edge.r?'end':undefined} data-pencil="box-light field"
    style={{display:'flex',width:'fit-content',maxWidth:'100%',minWidth:0,boxSizing:'border-box',padding:3,gap:0,...(fits?{}:{overflowX:'auto',overflowY:'hidden',scrollbarWidth:'none'}),...(edge.l||edge.r?{WebkitMaskImage:fade(edge),maskImage:fade(edge)}:{}),background:'var(--paper-0)',border:'var(--stroke-frame) solid var(--line-field)',borderRadius:'var(--radius-1)',opacity:disabled?.45:1,...style}}>
    {options.map(o=>{const v=typeof o==='string'?o:o.value;const l=typeof o==='string'?o:(o.label??o.value);const ic=typeof o==='string'?undefined:o.icon;const on=v===cur;
      return <button key={v} type="button" role="radio" aria-checked={on} aria-disabled={disabled||undefined} tabIndex={v===tab&&!disabled?0:-1} className="m-seg-opt" data-pencil={on?'shade':undefined} onClick={()=>pick(v)}
        style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:6,flex:'none',whiteSpace:'nowrap',minHeight:'max('+h+'px,var(--m-hit,0px))',padding:'0 clamp(9px,3vw,14px)',border:0,borderRadius:1,background:on?'var(--ink-1)':'transparent',color:on?'var(--paper-0)':'var(--ink-3)',
        font:'var(--fw-medium) clamp(12.5px,3.6vw,14px)/1 var(--font-sans)',cursor:disabled?'not-allowed':'pointer',transition:'color var(--dur-fast),background var(--dur-fast)'}}>
        {ic&&<Icon name={ic} size={14}/>}{l}
      </button>;})}
    {name&&cur!=null&&<input type="hidden" name={name} value={cur} disabled={disabled}/>}
  </div>;
});
