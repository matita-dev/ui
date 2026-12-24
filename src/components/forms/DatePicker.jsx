import React from 'react';
import { useIsoLayoutEffect } from '../../useIsoLayoutEffect.js';
import { IconButton } from '../core/IconButton.jsx';
import { Input } from './Input.jsx';
import { Calendar } from './Calendar.jsx';
import { toDay, toIso, say, pattern, parse } from './dates.js';
/* A date to type or to pick. What is typed is read in the locale's order when the field is left or Enter is pressed; text that is no date, or a day that cannot be picked, stays
   in the field with a message, and the value is null until it is put right (so a form never sends the date that was there before). The calendar opens from the
   button, or with Alt and the down arrow; Escape or a choice closes it and the focus goes back to where it was. */
export const DatePicker=React.forwardRef(function DatePicker({value,defaultValue,onChange,min,max,disabledDates,locale='en',error,name,disabled=false,readOnly=false,placeholder,openLabel='Choose date',previousLabel,nextLabel,
  invalidMessage='This is not a date',unavailableMessage='This day is not available',onBlur,onKeyDown,className,style,...rest},ref){
  const [inner,setInner]=React.useState(defaultValue??null);const cur=toDay(value!==undefined?value:inner);
  const blocked=n=>n<(toDay(min)??-Infinity)||n>(toDay(max)??Infinity)||!!(disabledDates&&disabledDates(toIso(n)));
  /* `draft` is the text while it is typed, and after that only if it could not be taken */
  const [draft,setDraft]=React.useState(null),[bad,setBad]=React.useState(null),[open,setOpen]=React.useState(false),[at,setAt]=React.useState({});
  const box=React.useRef(null),input=React.useRef(null),pop=React.useRef(null),back=React.useRef(null);
  const setInput=React.useCallback(n=>{input.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const uid=React.useId(),pid=uid+'p';
  const give=n=>{if(n===cur)return;const v=n==null?null:toIso(n);if(value===undefined)setInner(v);onChange&&onChange(v);};
  const read=()=>{
    if(draft===null)return;
    if(!draft.trim()){setDraft(null);setBad(null);give(null);return;}
    const n=parse(draft,locale),why=n==null?'invalid':blocked(n)?'unavailable':null;
    setBad(why);if(why)give(null);else{setDraft(null);give(n);}
  };
  /* a date from outside replaces what was typed */
  React.useEffect(()=>{if(cur!=null){setDraft(null);setBad(null);}},[cur]);
  const why=bad==='invalid'?invalidMessage:bad?unavailableMessage:'';
  React.useEffect(()=>{input.current&&input.current.setCustomValidity(why);},[why]);
  const off=disabled||readOnly;
  const show=()=>{if(off)return;back.current=document.activeElement;setAt({});setOpen(true);};
  const hide=()=>{setOpen(false);const b=back.current;b&&b.isConnected&&b.focus&&b.focus();};
  /* under the field (over it when there is no room below), moved sideways as far as the screen asks. Measured with the root's client size: on a
     phone window.innerHeight grows while something, like this box before it is moved, reaches past the edge */
  useIsoLayoutEffect(()=>{if(!open||!pop.current)return;const p=pop.current.getBoundingClientRect(),r=box.current.getBoundingClientRect(),f=input.current.parentNode.getBoundingClientRect(),{clientWidth:W,clientHeight:H}=document.documentElement;if(!p.height)return;
    const up=f.bottom+6+p.height>H-8&&f.top-p.height-6>=8;
    setAt({left:Math.max(8,Math.min(f.left,W-8-p.width))-r.left,...(up?{bottom:r.bottom-f.top+6}:{top:f.bottom-r.top+6})});},[open]);
  React.useEffect(()=>{if(!open)return;const h=e=>{if(box.current&&!box.current.contains(e.target))setOpen(false);};document.addEventListener('mousedown',h);return()=>document.removeEventListener('mousedown',h);},[open]);
  const down=e=>{if(e.altKey&&e.key==='ArrowDown'&&!open){e.preventDefault();show();}};
  return <div ref={box} className={className} style={{position:'relative',minWidth:0,...style}} onBlur={e=>{if(open&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
    <Input autoComplete="off" {...rest} ref={setInput} disabled={disabled} readOnly={readOnly} error={error||why||undefined} placeholder={placeholder??pattern(locale)} value={draft??(cur!=null?say(cur,locale,'field'):'')} onChange={e=>{setDraft(e.target.value);setBad(null);}}
      onBlur={e=>{read();onBlur&&onBlur(e);}} onKeyDown={e=>{onKeyDown&&onKeyDown(e);if(e.defaultPrevented)return;if(e.key==='Enter')read();else down(e);}}
      trailing={<IconButton icon="calendar" label={cur!=null?openLabel+', '+say(cur,locale,'long'):openLabel} title={openLabel} variant="ghost" size="sm" disabled={off} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?pid:undefined}
        onClick={()=>{if(open)setOpen(false);else show();}} onKeyDown={down} style={{flex:'none',width:'var(--m-hit,32px)',height:'var(--m-hit,32px)',marginInlineEnd:-8}}/>}/>
    {name&&<input type="hidden" name={name} value={cur!=null?toIso(cur):''} disabled={disabled}/>}
    {open&&<div ref={pop} id={pid} role="dialog" aria-label={openLabel} data-pencil="box" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hide();}}}
      style={{position:'absolute',left:0,...at,zIndex:'var(--z-overlay)',width:'min(304px,calc(100vw - 16px))',padding:10,boxSizing:'border-box',background:'var(--paper-0)',border:'var(--stroke-frame) solid var(--ink-1)',boxShadow:'var(--shadow-plate)'}}>
      <Calendar autoFocus value={cur!=null?toIso(cur):null} min={min} max={max} disabledDates={disabledDates} locale={locale} previousLabel={previousLabel} nextLabel={nextLabel} onChange={v=>{setDraft(null);setBad(null);give(toDay(v));hide();}}/>
    </div>}
  </div>;
});
