import React from 'react';
import { sayTime } from './dates.js';
/* Times to choose one from: a radiogroup, so one tab stop, arrows move and pick, Home and End jump; a slot that is taken is skipped, struck through and drawn dashed.
   A `value` like 19:30 is written the way the locale does, unless the slot has a `label`. Name the group with aria-label or aria-labelledby. */
export const TimeSlotList=React.forwardRef(function TimeSlotList({slots=[],value,defaultValue,onChange,columns='auto',name,locale='en',className,style,onKeyDown,...rest},ref){
  const [inner,setInner]=React.useState(defaultValue);const cur=value!==undefined?value:inner;const [hov,setHov]=React.useState(null);
  const free=slots.filter(s=>!s.disabled).map(s=>s.value),tab=free.includes(cur)?cur:free[0];
  const pick=v=>{if(value===undefined)setInner(v);onChange&&onChange(v);};
  const nav=e=>{onKeyDown&&onKeyDown(e);const k=e.key;if(e.defaultPrevented||!free.length||!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(k))return;e.preventDefault();
    const back=window.getComputedStyle(e.currentTarget).direction==='rtl'?'ArrowRight':'ArrowLeft',i=free.indexOf(tab);
    const n=k==='Home'?0:k==='End'?free.length-1:(i+(k==='ArrowUp'||k===back?-1:1)+free.length)%free.length;
    pick(free[n]);e.currentTarget.querySelectorAll('[role="radio"]:not([aria-disabled])')[n].focus();};
  return <div ref={ref} {...rest} className={className} role="radiogroup" onKeyDown={nav} style={{display:'grid',gridTemplateColumns:typeof columns==='number'?'repeat('+columns+',minmax(0,1fr))':'repeat(auto-fill,minmax(min(88px,100%),1fr))',gap:8,minWidth:0,...style}}>
    {slots.map(s=>{const on=s.value===cur,off=!!s.disabled,hot=hov===s.value&&!off&&!on;
      return <button key={s.value} type="button" role="radio" aria-checked={on} aria-disabled={off||undefined} tabIndex={s.value===tab?0:-1} data-pencil={on?'shade box':off?'box-light dashed':hot?'box':'box-light field'} onClick={off?undefined:()=>pick(s.value)} onMouseEnter={()=>setHov(s.value)} onMouseLeave={()=>setHov(null)}
        style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,minWidth:0,minHeight:'var(--m-hit,40px)',padding:'8px 6px',boxSizing:'border-box',background:on?'var(--ink-1)':off?'transparent':'var(--paper-0)',color:on?'var(--paper-0)':off?'var(--text-muted)':'var(--text-primary)',
        border:'var(--stroke-frame) '+(off&&!on?'dashed var(--line-1)':'solid '+(on||hot?'var(--ink-1)':'var(--line-field)')),borderRadius:'var(--radius-control)',cursor:off?'not-allowed':'pointer',font:'var(--fw-medium) 14px/1.2 var(--font-sans)',textAlign:'center',overflowWrap:'anywhere'}}>
        <span style={{textDecoration:off?'line-through':'none'}}>{s.label??sayTime(s.value,locale)}</span>
        {s.hint!=null&&<>{' '}<span style={{font:'var(--fw-regular) 11px/1.2 var(--font-sans)',color:on?'inherit':'var(--text-muted)'}}>{s.hint}</span></>}
      </button>;})}
    {name&&cur!=null&&<input type="hidden" name={name} value={cur}/>}
  </div>;
});
