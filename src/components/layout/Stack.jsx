import React from 'react';
import { space, ALIGN, JUSTIFY, between } from './shared.jsx';
export const Stack=React.forwardRef(function Stack({as:Tag='div',children,gap=5,align='stretch',justify='start',divided=false,style,...rest},ref){
  return <Tag ref={ref} {...rest} style={{display:'flex',flexDirection:'column',gap:space(gap),alignItems:ALIGN[align],justifyContent:JUSTIFY[justify],minWidth:0,...style}}>
    {divided?between(children,'h'):children}
  </Tag>;
});
