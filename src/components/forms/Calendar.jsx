import React from 'react';
import { useIsoLayoutEffect } from '../../useIsoLayoutEffect.js';
import { IconButton } from '../core/IconButton.jsx';
import { toDay, toIso, toMonth, isoMonth, monthOf, firstOf, addMonths, weekday, weekStart, say, number, useToday } from './dates.js';
/* One month of days, to pick one. A grid with one tab stop: arrows move by day and week (on into the next month), Home and End to the ends of the week, Page Up and Page Down
   by month (with Shift by year), Enter or Space picks. A day that cannot be picked is struck through, says so (aria-disabled) and can still be reached, so nobody
   wonders where it went. The chosen day is filled, today is outlined. */
export const Calendar=React.forwardRef(function Calendar({value,defaultValue,onChange,month,defaultMonth,onMonthChange,min,max,disabledDates,locale='en',previousLabel='Previous month',nextLabel='Next month',autoFocus=false,className,style,...rest},ref){
  const today=useToday();
  const [inner,setInner]=React.useState(defaultValue);const sel=toDay(value!==undefined?value:inner);
  const lo=toDay(min)??-Infinity,hi=toDay(max)??Infinity,clamp=n=>Math.min(hi,Math.max(lo,n));
  const blocked=n=>n<lo||n>hi||!!(disabledDates&&disabledDates(toIso(n)));
  /* `at` is the month someone turned to; until then the grid follows the value, then defaultMonth, then today */
  const [at,setAt]=React.useState(null),[cursor,setCursor]=React.useState(null),[hov,setHov]=React.useState(null);
  React.useEffect(()=>{if(sel!=null)setAt(null);},[sel]);
  const shown=toMonth(month)??at??(sel!=null?monthOf(sel):toMonth(defaultMonth)??(today!=null?monthOf(clamp(today)):null));
  /* on the server, with nothing to go by, a month is laid out but not shown: the browser fills in the right one */
  const ym=shown??24000,first=firstOf(ym),next=firstOf(ym+1),inMonth=n=>n!=null&&n>=first&&n<next;
  const stop=[cursor,sel,today==null?null:clamp(today),clamp(first)].find(inMonth)??first;
  const root=React.useRef(null),focus=React.useRef(autoFocus);
  const setRoot=React.useCallback(n=>{root.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  useIsoLayoutEffect(()=>{if(!focus.current)return;focus.current=false;const d=root.current.querySelector('[data-date][tabindex="0"]');d&&d.focus();});
  const turn=to=>{if(to===ym)return;setAt(to);onMonthChange&&onMonthChange(isoMonth(to));};
  const move=n=>{n=clamp(n);focus.current=true;setCursor(n);turn(monthOf(n));};
  const pick=n=>{if(blocked(n))return;setCursor(n);if(value===undefined)setInner(toIso(n));onChange&&onChange(toIso(n));};
  const ws=weekStart(locale),col=n=>(weekday(n)-ws+7)%7;
  const key=(e,n)=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const side=window.getComputedStyle(e.currentTarget).direction==='rtl'?-1:1,k=e.key;
    const to={ArrowRight:n+side,ArrowLeft:n-side,ArrowDown:n+7,ArrowUp:n-7,Home:n-col(n),End:n+6-col(n)}[k]??(k==='PageUp'||k==='PageDown'?addMonths(n,(k==='PageUp'?-1:1)*(e.shiftKey?12:1)):null);
    if(to!=null){e.preventDefault();move(to);}else if(k==='Enter'||k===' '){e.preventDefault();pick(n);}
  };
  const uid=React.useId(),hid=uid+'h';
  const weeks=[];for(let w=first-col(first);w<next;w+=7)weeks.push(w);
  const arrow=(icon,label,to,off)=><IconButton className="m-cal-turn" icon={icon} label={label} variant="ghost" size="sm" aria-disabled={off||undefined} onClick={()=>{if(!off)turn(to);}} style={{flex:'none',width:'var(--m-hit,32px)',height:'var(--m-hit,32px)',...(off?{opacity:.4,cursor:'not-allowed'}:{})}}/>;
  const row={display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:2};
  return <div ref={setRoot} role="group" {...rest} className={className} style={{width:'100%',maxWidth:336,minWidth:0,visibility:shown==null?'hidden':undefined,...style}}>
    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
      {arrow('chevron-left',previousLabel,ym-1,first-1<lo)}
      <div id={hid} aria-live="polite" style={{flex:1,minWidth:0,textAlign:'center',font:'var(--fw-medium) 15px/1.3 var(--font-sans)',color:'var(--text-primary)'}}>{say(first,locale,'month')}</div>
      {arrow('chevron-right',nextLabel,ym+1,next>hi)}
    </div>
    <div role="grid" aria-labelledby={hid} style={{display:'flex',flexDirection:'column',gap:2,minHeight:'calc(28px + 6 * (var(--m-hit,36px) + 2px))'}}>
      <div role="row" style={row}>{[0,1,2,3,4,5,6].map(i=>{const d=weeks[0]+i;return <span key={i} role="columnheader" aria-label={say(d,locale,'weekday')} style={{height:28,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',whiteSpace:'nowrap',font:'var(--fw-medium) 10.5px/1 var(--font-mono)',color:'var(--text-muted)'}}>{say(d,locale,'weekdayShort')}</span>;})}</div>
      {weeks.map(w=><div key={w} role="row" style={row}>{[0,1,2,3,4,5,6].map(i=>{const n=w+i;if(!inMonth(n))return <span key={n} role="gridcell"/>;
        const on=n===sel,off=blocked(n),now=n===today,hot=hov===n&&!off&&!on;
        return <span key={n} role="gridcell" data-date={toIso(n)} aria-label={say(n,locale,'long')} aria-selected={on} aria-current={now?'date':undefined} aria-disabled={off||undefined} tabIndex={n===stop?0:-1}
          data-pencil={on?'shade':now?'box-light':hot?'tint':undefined} onClick={()=>{focus.current=true;setCursor(n);pick(n);}} onKeyDown={e=>key(e,n)} onMouseEnter={()=>setHov(n)} onMouseLeave={()=>setHov(null)}
          style={{display:'flex',alignItems:'center',justifyContent:'center',height:'var(--m-hit,36px)',boxSizing:'border-box',border:'var(--stroke-frame) solid '+(now?'var(--line-field)':'transparent'),borderRadius:'var(--radius-control)',userSelect:'none',
          background:on?'var(--ink-1)':hot?'var(--paper-2)':'transparent',color:on?'var(--paper-0)':off?'var(--text-muted)':'var(--text-primary)',textDecoration:off?'line-through':'none',cursor:off?'not-allowed':'pointer',font:'var(--fw-'+(on||now?'medium':'regular')+') 14px/1 var(--font-sans)'}}>{number(n-first+1,locale)}</span>;})}</div>)}
    </div>
  </div>;
});
