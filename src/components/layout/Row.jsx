import React from 'react';
import { space, ALIGN, JUSTIFY, between, cx } from './shared.jsx';
/* A divided row stays on one line unless told otherwise: a standing line at the end of a wrapped row divides nothing. */
export const Row=React.forwardRef(function Row({as:Tag='div',children,gap=5,align='stretch',justify='start',divided=false,wrap=!divided,reverse=false,collapse=false,className,style,...rest},ref){
  const items=divided?between(children,collapse?'turn':'v'):children;
  const flex={display:'flex',flexDirection:reverse?'row-reverse':'row',flexWrap:wrap?'wrap':'nowrap',gap:space(gap),alignItems:ALIGN[align],justifyContent:JUSTIFY[justify],minWidth:0,'--m-gap':space(gap)};
  /* A collapsing row measures itself, and a container query cannot style the container, so it needs a box around the flex one. */
  if(collapse) return <Tag ref={ref} {...rest} className={cx('m-row','m-row-collapse',className)} style={{width:'100%',minWidth:0,...style}}>
    <div className={cx('m-row-items',reverse&&'m-row-reverse')} style={flex}>{items}</div>
  </Tag>;
  return <Tag ref={ref} {...rest} className={cx('m-row',className)} style={{...flex,...style}}>{items}</Tag>;
});
