import React from 'react';
import { space, ALIGN, JUSTIFY, between } from './shared.jsx';
/* Vertical by default; orientation="horizontal" lays the children across (Row is that with collapse and wrapping by default). */
export const Stack=React.forwardRef(function Stack({as:Tag='div',children,orientation='vertical',reverse=false,wrap=false,gap=5,align='stretch',justify='start',divided=false,style,...rest},ref){
  const across=orientation==='horizontal';
  return <Tag ref={ref} {...rest} style={{display:'flex',flexDirection:(across?'row':'column')+(reverse?'-reverse':''),flexWrap:wrap?'wrap':'nowrap',gap:space(gap),alignItems:ALIGN[align],justifyContent:JUSTIFY[justify],minWidth:0,...style}}>
    {divided?between(children,across?'v':'h'):children}
  </Tag>;
});
