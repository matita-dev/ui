import React from 'react';
/* A multi-line field that looks and behaves like Input: label, hint, error, invalid, required, rows. `maxLength` also shows a "n/max" counter that is part of the
   field's description (read on focus, not announced on every key press). `autoSize` grows the box with its text (up to `maxRows`). The ref is the <textarea>. */
const LH=21,PAD=10;
const setRef=(r,v)=>{if(typeof r==='function')r(v);else if(r)r.current=v;};
export const Textarea=React.forwardRef(function Textarea({label,hint,error,invalid=false,required=false,rows:rowsProp,maxLength,autoSize=false,maxRows,size='md',value,defaultValue,placeholder,disabled=false,onChange,onFocus,onBlur,id,className,style,...rest},ref){
  const rows=rowsProp??(size==='sm'?2:3);
  const [f,setF]=React.useState(false);const uid=React.useId();const fid=id||uid+'-f';const hid=uid+'-h',eid=uid+'-e',cid=uid+'-c';
  const [len,setLen]=React.useState(()=>String(value!=null?value:defaultValue!=null?defaultValue:'').length);
  const el=React.useRef(null);
  const bad=!!error||invalid;
  const fit=React.useCallback(()=>{const t=el.current;if(!t||!autoSize)return;t.style.height='auto';const max=maxRows?maxRows*LH+PAD*2:Infinity;t.style.height=Math.min(t.scrollHeight,max)+'px';t.style.overflowY=t.scrollHeight>max?'auto':'hidden';},[autoSize,maxRows]);
  React.useEffect(()=>{fit();});
  const n=value!=null?String(value).length:len;
  const near=maxLength&&n>=maxLength*0.9;
  const desc=[hint&&!error?hid:null,error?eid:null,maxLength?cid:null].filter(Boolean).join(' ')||undefined;
  const minH=rows*LH+PAD*2;
  return <div className={className} style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,...style}}>
    {label&&<label htmlFor={fid} style={{font:'var(--fw-medium) 11px/1 var(--font-mono)',letterSpacing:'var(--tracking-label)',textTransform:'uppercase',color:'var(--text-muted)'}}>{label}{required&&<span aria-hidden="true"> *</span>}</label>}
    <span data-pencil={bad?'box-red':f?'box-blue':'box-light field'} style={{display:'flex',minWidth:0,background:disabled?'var(--paper-2)':'var(--paper-0)',
      border:'var(--stroke-frame) solid '+(bad?'var(--red-500)':f?'var(--blue-500)':'var(--line-field)'),borderRadius:'var(--radius-control)',outline:f?'2px solid var(--blue-500)':'none',outlineOffset:2,transition:'border-color var(--dur-fast)',opacity:disabled?.6:1}}>
      <textarea ref={n2=>{el.current=n2;setRef(ref,n2);}} id={fid} className="m-field" rows={rows} maxLength={maxLength} required={required} disabled={disabled} placeholder={placeholder} value={value} defaultValue={defaultValue}
        aria-invalid={bad?true:undefined} aria-describedby={desc}
        onChange={e=>{setLen(e.target.value.length);fit();onChange&&onChange(e);}} onFocus={e=>{setF(true);onFocus&&onFocus(e);}} onBlur={e=>{setF(false);onBlur&&onBlur(e);}} {...rest}
        style={{flex:1,minWidth:0,minHeight:minH,boxSizing:'border-box',padding:PAD+'px 12px',margin:0,border:0,outline:0,background:'transparent',boxShadow:'none',resize:autoSize||disabled?'none':'vertical',font:'var(--fw-regular) 14px/'+LH+'px var(--font-sans)',color:'var(--text-primary)'}}/>
    </span>
    {(hint&&!error||error||maxLength)&&<span style={{display:'flex',gap:12,justifyContent:'space-between',alignItems:'flex-start'}}>
      <span style={{flex:1,minWidth:0}}>
        {error?<span id={eid} role="alert" style={{font:'var(--fw-regular) 12px/1.4 var(--font-sans)',color:'var(--red-600)'}}>{error}</span>
          :hint?<span id={hid} style={{font:'var(--fw-regular) 12px/1.4 var(--font-sans)',color:'var(--text-muted)'}}>{hint}</span>:null}
      </span>
      {maxLength&&<span id={cid} style={{flex:'none',font:'var(--fw-regular) 12px/1.4 var(--font-mono)',color:near?'var(--red-600)':'var(--text-muted)'}}>{n}/{maxLength}</span>}
    </span>}
  </div>;
});
