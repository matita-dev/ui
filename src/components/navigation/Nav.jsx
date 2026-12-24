import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { cx } from '../layout/shared.jsx';
/* The site's or app's own navigation: a nav landmark with a list of links (or buttons), the current one filled and marked aria-current="page". Plain Tab order,
   as in any list of links. In a narrow column it is a list; when the page puts it across the screen it becomes a grid with every item in view (extra.css, by its
   own width). For actions use Menu, for panels Tabs. */
export const Nav=React.forwardRef(function Nav({items=[],value,defaultValue,onSelect,orientation='vertical',compact='auto',renderLink,className,style,...rest},ref){
  const [inner,setInner]=React.useState(defaultValue);const cur=value!==undefined?value:inner;
  const [hov,setHov]=React.useState(null);
  const across=orientation==='horizontal';
  const item=(it,i)=>{
    const id=it.id??String(i),on=id===cur,off=!!it.disabled,hot=hov===id&&!off&&!on;
    const pick=e=>{
      /* a click that opens the link somewhere else leaves this page where it is */
      if(it.href&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;
      setInner(id);onSelect&&onSelect(id,e);
    };
    const props={
      className:'m-nav-item','aria-current':on?'page':undefined,'data-pencil':on?'shade':hot?'tint':undefined,
      onMouseEnter:()=>setHov(id),onMouseLeave:()=>setHov(null),onClick:off?undefined:pick,
      style:{display:'flex',alignItems:'center',gap:10,boxSizing:'border-box',width:'100%',minWidth:0,minHeight:'max(var(--m-hit-row,36px),var(--m-nav-h,0px))',padding:'6px 10px',margin:0,border:0,borderRadius:'var(--radius-control)',
        background:on?'var(--ink-1)':hot?'var(--paper-2)':'transparent',color:on?'var(--paper-0)':'var(--text-primary)',opacity:off?.5:1,cursor:off?'not-allowed':'pointer',
        font:'var(--fw-medium) 14px/1.3 var(--font-sans)',textAlign:'start',textDecoration:'none'},
      children:<>
        {it.icon&&<Icon name={it.icon} size={16}/>}
        <span style={{flex:'1 1 auto',minWidth:0,overflowWrap:'anywhere'}}>{it.label}</span>
        {it.badge!=null&&<span style={{flex:'none',font:'var(--fw-regular) 11px/1 var(--font-mono)',color:on?'inherit':'var(--text-muted)'}}>{it.badge}</span>}
      </>,
    };
    if(!it.href)return <button type="button" disabled={off} {...props}/>;
    if(off)return <a role="link" aria-disabled="true" {...props}/>;
    return renderLink?renderLink({href:it.href,...props},it):<a href={it.href} {...props}/>;
  };
  return <nav ref={ref} {...rest} className={cx('m-nav',className)} data-orientation={across?'horizontal':'vertical'} data-compact={compact} style={{minWidth:0,...style}}>
    {/* role="list": Safari drops the list from the accessibility tree when it has no markers */}
    <ul role="list" className="m-nav-items" style={{listStyle:'none',margin:0,padding:0,'--m-nav-n':Math.min(4,Math.max(1,items.length))}}>
      {items.map((it,i)=><li key={it.id??i} style={{minWidth:0,display:'flex'}}>{item(it,i)}</li>)}
    </ul>
  </nav>;
});
