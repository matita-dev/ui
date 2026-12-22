import React from 'react';
import { useIsoLayoutEffect } from '../../useIsoLayoutEffect.js';
import { Icon } from '../core/Icon.jsx';
const norm=o=>typeof o==='string'?{value:o,label:o}:o;
/* A listbox, not the browser's <select>: the open list is at least as wide as the field and grows to fit its longest option,
   up to a cap, beyond which options wrap; it stays inside the viewport (shifts to the field's right edge if needed), flips upward at the bottom edge, and scrolls when it has many options. Keyboard: arrows, Home, End, Enter or Space to pick, Escape, type to jump.
   `hint`, `error` and `required` follow Input and Textarea. `id`, `aria-*`, `data-*` and handlers go on the field's button; a caller's aria-describedby is kept beside the message. */
export const Select=React.forwardRef(function Select({label,options=[],value,defaultValue,onChange,name,placeholder='Select…',disabled=false,hint,error,required=false,id,className,style,
  onClick,onKeyDown,onFocus,onBlur,'aria-describedby':describedBy,'aria-invalid':ariaInvalid,'aria-labelledby':labelledBy,...rest},ref){
  const opts=options.map(norm);
  const [inner,setInner]=React.useState(defaultValue??(value===undefined&&opts[0]?opts[0].value:undefined));
  const cur=value??inner;const idx=opts.findIndex(o=>o.value===cur);
  const [open,setOpen]=React.useState(false);const [act,setAct]=React.useState(0);const [f,setF]=React.useState(false);const [up,setUp]=React.useState(false);const [end,setEnd]=React.useState(false);
  const root=React.useRef(null),btn=React.useRef(null),list=React.useRef(null),buf=React.useRef({s:'',t:0});
  const setBtn=React.useCallback(n=>{btn.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const uid=React.useId(),lid=uid+'l',bid=id||uid+'b',tid=uid+'t',mid=uid+'m';
  const bad=!!error;const msg=error||hint;
  const desc=[describedBy,msg?mid:null].filter(Boolean).join(' ')||undefined;
  const show=()=>{if(disabled)return;setAct(Math.max(idx,0));setOpen(true);};
  const pick=i=>{const o=opts[i];if(!o)return;if(value===undefined)setInner(o.value);onChange&&onChange(o.value);setOpen(false);};
  const key=e=>{
    const k=e.key;
    if(!open){if(['ArrowDown','ArrowUp','Enter',' '].includes(k)){e.preventDefault();show();}return;}
    if(k==='Escape'){e.preventDefault();e.stopPropagation();setOpen(false);}
    else if(k==='Tab')setOpen(false);
    else if(k==='ArrowDown'){e.preventDefault();setAct(a=>Math.min(a+1,opts.length-1));}
    else if(k==='ArrowUp'){e.preventDefault();setAct(a=>Math.max(a-1,0));}
    else if(k==='Home'){e.preventDefault();setAct(0);}
    else if(k==='End'){e.preventDefault();setAct(opts.length-1);}
    else if(k==='Enter'||k===' '){e.preventDefault();pick(act);}
    else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const b=buf.current,now=Date.now();b.s=(now-b.t>600?'':b.s)+k.toLowerCase();b.t=now;
      const start=b.s.length===1?act+1:act;
      for(let j=0;j<opts.length;j++){const i=(start+j)%opts.length,l=typeof opts[i].label==='string'?opts[i].label:opts[i].value;if(String(l).toLowerCase().startsWith(b.s)){setAct(i);break;}}
    }
  };
  React.useEffect(()=>{if(!open)return;const h=e=>{if(root.current&&!root.current.contains(e.target))setOpen(false)};document.addEventListener('mousedown',h);return()=>document.removeEventListener('mousedown',h);},[open]);
  /* at the bottom edge the list opens upwards, if there is more room there */
  useIsoLayoutEffect(()=>{if(!open){setUp(false);setEnd(false);return;}const p=list.current&&list.current.parentNode,t=btn.current;if(!p||!t)return;const r=p.getBoundingClientRect(),b=t.getBoundingClientRect();if(!r.height)return;
    setUp(r.bottom>window.innerHeight-8&&b.top-r.height-6>=8);
    /* too wide to open rightwards from the field's left edge: align to its right edge instead, when that fits better */
    setEnd(r.right>window.innerWidth-8&&b.right-r.width>=8);},[open]);
  React.useEffect(()=>{if(open&&list.current){const n=list.current.children[act];n&&n.scrollIntoView&&n.scrollIntoView({block:'nearest'});}},[open,act]);
  const sel=idx>=0?opts[idx]:null;
  return <div ref={root} className={className} style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,...style}}>
    {label&&<span id={tid} style={{font:'var(--fw-medium) 11px/1 var(--font-mono)',letterSpacing:'var(--tracking-label)',textTransform:'uppercase',color:'var(--text-muted)'}}>{label}{required&&<span aria-hidden="true"> *</span>}</span>}
    <div style={{position:'relative',display:'flex',minWidth:0}}>
      <button ref={setBtn} id={bid} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open?lid:undefined} aria-activedescendant={open?lid+act:undefined}
        aria-labelledby={labelledBy??(label&&!rest['aria-label']?tid+' '+bid:undefined)} aria-describedby={desc} aria-invalid={bad?true:ariaInvalid} aria-required={required||undefined} disabled={disabled} data-pencil={bad?'box-red':f||open?'box-blue':'box-light field'} {...rest}
        onClick={e=>{onClick&&onClick(e);if(!e.defaultPrevented)open?setOpen(false):show();}} onKeyDown={e=>{onKeyDown&&onKeyDown(e);if(!e.defaultPrevented)key(e);}} onFocus={e=>{setF(true);onFocus&&onFocus(e);}} onBlur={e=>{setF(false);onBlur&&onBlur(e);}}
        style={{display:'flex',alignItems:'center',textAlign:'left',width:'100%',height:40,padding:'0 36px 0 12px',background:'var(--paper-0)',border:'var(--stroke-frame) solid '+(bad?'var(--red-500)':f||open?'var(--blue-500)':'var(--line-field)'),
        borderRadius:'var(--radius-control)',boxShadow:f||open?'0 0 0 3px var(--blue-100)':'none',font:'var(--fw-regular) 14px/1 var(--font-sans)',color:'var(--text-primary)',cursor:disabled?'not-allowed':'pointer',outline:bad&&f?'2px solid var(--blue-500)':0,outlineOffset:2,opacity:disabled?.5:1}}>
        <span style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',color:sel?undefined:'var(--text-placeholder)'}}>{sel?sel.label:placeholder}</span>
      </button>
      <Icon name="chevron-down" size={16} color="var(--ink-3)" style={{position:'absolute',right:12,top:12,pointerEvents:'none'}}/>
      {name&&<input type="hidden" name={name} value={cur??''}/>}
      {open&&<div data-pencil="box" style={{position:'absolute',...(end?{right:0}:{left:0}),minWidth:'100%',width:'max-content',maxWidth:'min(480px,calc(100vw - 16px))',boxSizing:'border-box',zIndex:'var(--z-overlay)',...(up?{bottom:'calc(100% + 6px)'}:{top:'calc(100% + 6px)'}),background:'var(--paper-0)',border:'var(--stroke-frame) solid var(--ink-1)',boxShadow:'var(--shadow-plate)'}}>
        <ul ref={list} id={lid} role="listbox" aria-labelledby={label?tid:bid} style={{margin:0,padding:4,listStyle:'none',maxHeight:'min(280px,45vh)',overflowY:'auto'}}>
          {opts.map((o,i)=><li key={o.value} id={lid+i} role="option" aria-selected={i===idx} onMouseDown={e=>e.preventDefault()} onClick={()=>pick(i)} onMouseEnter={()=>setAct(i)}
            style={{display:'flex',alignItems:'center',gap:10,minHeight:'var(--m-hit-row,34px)',padding:'6px 10px',borderRadius:1,background:i===act?'var(--paper-2)':'transparent',cursor:'pointer',
            font:'var(--fw-'+(i===idx?'medium':'regular')+') 14px/1.3 var(--font-sans)',color:'var(--ink-1)'}}>
            <span style={{flex:1,minWidth:0}}>{o.label}</span>{i===idx&&<Icon name="check" size={14}/>}
          </li>)}
        </ul>
      </div>}
    </div>
    {msg&&<span id={mid} role={error?'alert':undefined} style={{font:'var(--fw-regular) 12px/1.4 var(--font-sans)',color:error?'var(--red-600)':'var(--text-muted)'}}>{msg}</span>}
  </div>;
});
