import React from 'react';
/* Rest props (aria-*, id, data-*) go on the focusable role="switch" element; className, style and ref stay on the label. With a
   `label` and no aria-label, the switch is named by that text; with `name` it posts a hidden input (value when on). */
export const Switch=React.forwardRef(function Switch({label,checked,defaultChecked=false,onChange,disabled=false,invalid=false,required=false,name,value='on',className,style,onKeyDown,...rest},ref){
  const [inner,setInner]=React.useState(defaultChecked);const on=checked??inner;const lid=React.useId();
  const t=()=>{if(disabled)return;setInner(!on);onChange&&onChange(!on)};
  const named=rest['aria-label']||rest['aria-labelledby'];
  return <label ref={ref} className={className} onClick={t} style={{display:'inline-flex',alignItems:'center',gap:10,cursor:disabled?'not-allowed':'pointer',opacity:disabled?.45:1,font:'var(--fw-regular) 14px/1.3 var(--font-sans)',color:'var(--text-primary)',...style}}>
    <span aria-labelledby={label&&!named?lid:undefined} {...rest} role="switch" aria-checked={on} aria-disabled={disabled||undefined} aria-invalid={invalid||undefined} aria-required={required||undefined} tabIndex={disabled?-1:0} onKeyDown={e=>{onKeyDown&&onKeyDown(e);if(e.defaultPrevented)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();t();}}} data-pencil={invalid?'box-red':on?'shade box':'tint box-light field'} style={{position:'relative',width:34,height:18,flex:'none',background:on?'var(--blue-500)':'var(--paper-3)',border:'var(--stroke-frame) solid '+(invalid?'var(--red-500)':on?'var(--blue-500)':'var(--line-field)'),borderRadius:'var(--radius-1)',transition:'background var(--dur-base) var(--ease-draft)'}}>
      <span data-pencil={on?'tint':'shade'} style={{position:'absolute',top:2,left:on?18:2,width:12,height:12,background:on?'var(--text-on-accent)':'var(--ink-1)',borderRadius:1,transition:'left var(--dur-base) var(--ease-draft)'}}/>
    </span>{label&&<span id={lid}>{label}</span>}
    {name&&on&&<input type="hidden" name={name} value={value} disabled={disabled}/>}
  </label>;
});
