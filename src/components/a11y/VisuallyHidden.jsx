import React from 'react';
/* Text for screen readers only: out of sight, out of the layout, still read. */
export const VisuallyHidden=React.forwardRef(function VisuallyHidden({as:Tag='span',children,className,style,...rest},ref){
  return <Tag ref={ref} {...rest} className={className} style={{position:'absolute',width:1,height:1,margin:-1,padding:0,overflow:'hidden',clip:'rect(0 0 0 0)',clipPath:'inset(50%)',whiteSpace:'nowrap',border:0,...style}}>{children}</Tag>;
});
