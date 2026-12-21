import React from 'react';
import { space, Rule, cx } from './shared.jsx';
/* The page shell: header, sidebar beside the content, footer. Under 40rem of its own width the sidebar moves above the
   content (below it when it sits on the right). */
export const Layout=React.forwardRef(function Layout({children,header,sidebar,footer,sidebarWidth=240,sidebarSide='left',sidebarLabel,contentAs:Content='main',contentId='main',padding='clamp(12px,3vw,24px)',divided=true,className,style,...rest},ref){
  const pad=space(padding);
  const side=sidebar&&<aside key="side" className="m-layout-side" aria-label={sidebarLabel} style={{flex:'var(--m-side-flex, 0 0 '+(typeof sidebarWidth==='number'?sidebarWidth+'px':sidebarWidth)+')',minWidth:0,padding:pad}}>{sidebar}</aside>;
  const main=<Content key="main" id={contentId} tabIndex={-1} className="m-layout-content" style={{flex:'1 1 auto',minWidth:0,padding:pad}}>{children}</Content>;
  const rule=side&&divided&&<Rule key="rule" axis="turn"/>;
  return <div ref={ref} {...rest} className={cx('m-layout',className)} style={{display:'flex',flexDirection:'column',width:'100%',minWidth:0,...style}}>
    {header&&<><header style={{padding:pad}}>{header}</header>{divided&&<Rule/>}</>}
    <div className="m-layout-body" style={{display:'flex',flex:'1 0 auto',minWidth:0}}>
      {sidebarSide==='right'?[main,rule,side]:[side,rule,main]}
    </div>
    {footer&&<>{divided&&<Rule/>}<footer style={{padding:pad}}>{footer}</footer></>}
  </div>;
});
