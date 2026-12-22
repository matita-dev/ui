import React from 'react';
/* A link to the main content, out of sight until it takes focus (see .m-skip in extra.css). Put it first in the page. The target needs an id
   (Layout gives its content one) and takes focus when the link is used, so the next Tab starts inside the content. */
export const SkipLink=React.forwardRef(function SkipLink({href='#main',children='Skip to content',onClick,className,style,...rest},ref){
  const go=e=>{onClick&&onClick(e);if(e.defaultPrevented||typeof href!=='string'||href[0]!=='#'||href.length<2)return;
    let id=href.slice(1);try{id=decodeURIComponent(id)}catch{/* a malformed escape: use the id as written */}
    const t=document.getElementById(id);if(!t)return;if(t.tabIndex<0&&!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus();};
  return <a ref={ref} {...rest} href={href} onClick={go} className={'m-skip'+(className?' '+className:'')} data-pencil="shade box" style={style}>{children}</a>;
});
