import React from 'react';
import { Icon } from './Icon.jsx';
import { VisuallyHidden } from '../a11y/VisuallyHidden.jsx';
const SIZES={sm:{h:32,px:12,fs:13,ic:14},md:{h:40,px:16,fs:14,ic:16},lg:{h:48,px:22,fs:15,ic:16}};
const V={
  primary:{bg:'var(--ink-1)',fg:'var(--paper-0)',bd:'var(--ink-1)',plate:'var(--shadow-plate-blue)',pencil:'shade box'},
  accent:{bg:'var(--blue-500)',fg:'var(--text-on-accent)',bd:'var(--blue-500)',plate:'var(--shadow-plate)',pencil:'shade box'},
  secondary:{bg:'var(--paper-0)',fg:'var(--ink-1)',bd:'var(--ink-1)',plate:'var(--shadow-plate)',pencil:'box'},
  ghost:{bg:'transparent',fg:'var(--ink-1)',bd:'transparent',hbg:'var(--paper-2)'},
  danger:{bg:'var(--red-500)',fg:'var(--text-on-accent)',bd:'var(--red-500)',plate:'var(--shadow-plate)',pencil:'shade box'},
  link:{bg:'transparent',fg:'var(--blue-500)',bd:'transparent'}
};
export const Button=React.forwardRef(function Button({variant='primary',size='md',icon,iconRight,disabled=false,loading=false,fullWidth=false,href,target,rel,download,newTabLabel='(opens in a new tab)','aria-label':ariaLabel,type,onClick,children,className,style,...rest},ref){
  const [hov,setHov]=React.useState(false);const [down,setDown]=React.useState(false);
  const s=SIZES[size]||SIZES.md;const v=V[variant]||V.primary;
  const off=disabled||loading;/* loading blocks clicks but keeps focus, so it uses aria-disabled; disabled is the native one */
  const lift=hov&&!down&&!off&&v.plate;
  const isLink=variant==='link';
  const st={display:fullWidth?'flex':'inline-flex',width:fullWidth?'100%':undefined,alignItems:'center',justifyContent:'center',gap:8,minHeight:isLink?undefined:s.h,maxWidth:'100%',textAlign:'center',padding:isLink?0:'8px '+s.px+'px',
    font:'var(--fw-medium) '+s.fs+'px/1.25 var(--font-sans)',letterSpacing:'-0.005em',textDecoration:isLink&&hov?'underline':'none',textUnderlineOffset:3,
    background:hov&&v.hbg&&!off?v.hbg:v.bg,color:v.fg,border:'var(--stroke-frame) solid '+v.bd,borderRadius:'var(--radius-control)',cursor:disabled?'not-allowed':loading?'progress':'pointer',
    opacity:disabled?.4:1,transform:lift?'translate(-2px,-2px)':'none',boxShadow:lift?v.plate:'none',
    transition:'transform var(--dur-fast) var(--ease-draft),box-shadow var(--dur-fast) var(--ease-draft),background var(--dur-fast)',...style};
  const Tag=href?'a':'button';
  /* target, rel and download belong to a live link only. A new tab gets a safe rel unless you give one, and says so to a screen reader. */
  const link=href&&!disabled?{href,target,rel:rel??(target==='_blank'?'noopener noreferrer':undefined),download}:undefined;
  const says=link&&target==='_blank'&&newTabLabel?newTabLabel:undefined;
  return <Tag ref={ref} className={className} data-pencil={v.pencil||(variant==='ghost'&&hov&&!off?'tint':undefined)} {...link} aria-label={ariaLabel&&says?ariaLabel+' '+says:ariaLabel} type={Tag==='button'?type||'button':type} onClick={off?e=>e.preventDefault():onClick} disabled={Tag==='button'?disabled:undefined} aria-disabled={Tag==='a'&&disabled||loading?true:undefined} aria-busy={loading||undefined} tabIndex={Tag==='a'&&disabled?-1:undefined} role={Tag==='a'&&disabled?'link':undefined} style={st}
    onMouseEnter={()=>setHov(true)} onMouseLeave={()=>{setHov(false);setDown(false)}} onMouseDown={()=>setDown(true)} onMouseUp={()=>setDown(false)} {...rest}>
    {loading?<span className="m-spinner" aria-hidden="true" style={{width:s.ic,height:s.ic}}/>:icon&&<Icon name={icon} size={s.ic}/>}{children}{says&&!ariaLabel&&<VisuallyHidden>{' '}{says}</VisuallyHidden>}{iconRight&&<Icon name={iconRight} size={s.ic}/>}
  </Tag>;
});
