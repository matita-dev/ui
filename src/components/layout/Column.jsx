import React from 'react';
import { space, cx } from './shared.jsx';
/* span is out of 12 and counts the row's gap, so spans that add up to 12 fill exactly one line. */
export const Column=React.forwardRef(function Column({as:Tag='div',children,span,width,minWidth,gap=5,className,style,...rest},ref){
  const size=width!==undefined?(typeof width==='number'?width+'px':width)
    :span!==undefined?'calc((100% + var(--m-gap, 0px)) * '+span+' / 12 - var(--m-gap, 0px))':null;
  const min=minWidth===undefined?0:'min('+(typeof minWidth==='number'?minWidth+'px':minWidth)+', 100%)';
  return <Tag ref={ref} {...rest} className={cx('m-col',className)} style={{display:'flex',flexDirection:'column',gap:space(gap),flex:'var(--m-col-flex, '+(size?'0 1 '+size:'1 1 0px')+')',minWidth:min,...style}}>{children}</Tag>;
});
