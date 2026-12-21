import React from 'react';
import { Icon } from '../core/Icon.jsx';
/* Everything that is not the box's own (aria-*, id, data-*, onFocus...) goes on the focusable role="checkbox" element, which is
   what a screen reader and a form need to find. className, style and ref stay on the label that wraps it. With a `label` and no
   aria-label, the box is named by that text; with `name` it also posts a hidden input (value when checked) like a native one. */
export const Checkbox=React.forwardRef(function Checkbox({label,checked,defaultChecked=false,onChange,disabled=false,invalid=false,required=false,name,value='on',className,style,onKeyDown,...rest},ref){
  const [inner,setInner]=React.useState(defaultChecked);const on=checked??inner;const lid=React.useId();
  const t=()=>{if(disabled)return;const n=!on;setInner(n);onChange&&onChange(n)};
  const named=rest['aria-label']||rest['aria-labelledby'];
  return <label ref={ref} className={className} onClick={e=>{e.preventDefault();t()}} style={{display:'inline-flex',alignItems:'center',gap:10,cursor:disabled?'not-allowed':'pointer',opacity:disabled?.45:1,font:'var(--fw-regular) 14px/1.3 var(--font-sans)',color:'var(--text-primary)',...style}}>
    <span aria-labelledby={label&&!named?lid:undefined} {...rest} role="checkbox" aria-checked={on} aria-disabled={disabled||undefined} aria-invalid={invalid||undefined} aria-required={required||undefined} tabIndex={disabled?-1:0} onKeyDown={e=>{onKeyDown&&onKeyDown(e);if(e.defaultPrevented)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();t();}}} data-pencil={invalid?'box-red':on?'shade box':'box-light field'} style={{width:16,height:16,flex:'none',display:'inline-flex',alignItems:'center',justifyContent:'center',
      background:on?'var(--ink-1)':'var(--paper-0)',border:'var(--stroke-frame) solid '+(invalid?'var(--red-500)':on?'var(--ink-1)':'var(--line-field)'),borderRadius:'var(--radius-1)',transition:'background var(--dur-fast)'}}>
      {on&&<Icon name="check" size={12} color="var(--paper-0)"/>}
    </span>{label&&<span id={lid}>{label}</span>}
    {name&&on&&<input type="hidden" name={name} value={value} disabled={disabled}/>}
  </label>;
});
