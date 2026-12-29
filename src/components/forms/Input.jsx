import React from 'react';
import { Icon } from '../core/Icon.jsx';
export const Input=React.forwardRef(function Input({label,hint,error,icon,suffix,size='md',value,defaultValue,placeholder,type='text',disabled=false,onChange,onFocus,onBlur,id,'aria-describedby':describedBy,trailing,leading,className,style,...rest},ref){
  const [f,setF]=React.useState(false);const uid=React.useId();const fid=id||uid+'f',mid=uid+'m',sid=uid+'s';
  /* The label holds the label text only, so hint, error and suffix stay out of the field's name; they are its description. */
  const desc=[describedBy,suffix?sid:null,error||hint?mid:null].filter(Boolean).join(' ')||undefined;
  /* `trailing` and `leading` are for the library's own fields: a control at the end of the box, which keeps its own clicks (DatePicker), and a mark before the text (MoneyInput). */
  const toField=e=>{const n=e.currentTarget.querySelector('input');if(e.target!==n){e.preventDefault();n.focus();}};
  const h=size==='sm'?32:size==='lg'?48:40;
  const bc=error?'var(--red-500)':f?'var(--blue-500)':'var(--line-field)';
  return <div className={className} style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,...style}}>
    {label&&<label htmlFor={fid} style={{font:'var(--fw-medium) 11px/1 var(--font-mono)',letterSpacing:'var(--tracking-label)',textTransform:'uppercase',color:'var(--text-muted)'}}>{label}</label>}
    <span onMouseDown={toField} data-pencil={error?'box-red':f?'box-blue':'box-light field'} style={{display:'flex',alignItems:'center',gap:8,height:h,padding:'0 12px',background:disabled?'var(--paper-2)':'var(--paper-0)',
      border:'var(--stroke-frame) solid '+bc,borderRadius:'var(--radius-control)',boxShadow:f?'0 0 0 3px var(--blue-100)':'none',transition:'border-color var(--dur-fast),box-shadow var(--dur-fast)',opacity:disabled?.6:1}}>
      {icon&&<Icon name={icon} size={16} color="var(--ink-3)"/>}
      {leading}
      <input ref={ref} id={fid} className="m-field" aria-invalid={error?true:undefined} aria-describedby={desc} type={type} value={value} defaultValue={defaultValue} placeholder={placeholder} disabled={disabled} onChange={onChange}
        onFocus={e=>{setF(true);onFocus&&onFocus(e);}} onBlur={e=>{setF(false);onBlur&&onBlur(e);}} {...rest}
        style={{flex:1,minWidth:0,height:'100%',border:0,outline:0,background:'transparent',font:'var(--fw-regular) 14px/1 var(--font-sans)',color:'var(--text-primary)',boxShadow:'none'}}/>
      {suffix&&<span id={sid} style={{font:'var(--fw-regular) 12px/1 var(--font-mono)',color:'var(--text-muted)'}}>{suffix}</span>}
      {trailing&&<span onMouseDown={e=>e.stopPropagation()} style={{display:'inline-flex',flex:'none'}}>{trailing}</span>}
    </span>
    {(error||hint)&&<span id={mid} role={error?'alert':undefined} style={{font:'var(--fw-regular) 12px/1.4 var(--font-sans)',color:error?'var(--red-600)':'var(--text-muted)'}}>{error||hint}</span>}
  </div>;
});
