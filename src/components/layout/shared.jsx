import React from 'react';
/* What Stack, Row and Layout share: the spacing scale, alignment names and the drawn line between parts. */
export const space=g=>typeof g==='number'?'var(--space-'+g+')':g;
export const ALIGN={start:'flex-start',center:'center',end:'flex-end',stretch:'stretch',baseline:'baseline'};
export const JUSTIFY={start:'flex-start',center:'center',end:'flex-end',between:'space-between',around:'space-around',evenly:'space-evenly'};
export const cx=(...names)=>names.filter(Boolean).join(' ');

/* axis 'h' lies across, 'v' stands up. 'turn' stands up and lies across once its container is narrow: both lines are
   there and the container query in extra.css shows one, because the hand needs to know a line's direction up front. */
export function Rule({axis='h'}){
  const h=<span aria-hidden="true" className={axis==='turn'?'m-rule-h':undefined} data-pencil="h-flow" style={{flex:'none',alignSelf:'stretch',height:1,background:'var(--line-1)'}}/>;
  const v=<span aria-hidden="true" className={axis==='turn'?'m-rule-v':undefined} data-pencil="v-flow" style={{flex:'none',alignSelf:'stretch',width:1,background:'var(--line-1)'}}/>;
  return axis==='h'?h:axis==='v'?v:<>{v}{h}</>;
}
export const between=(children,axis)=>React.Children.toArray(children).map((child,i)=><React.Fragment key={child.key??i}>{i>0&&<Rule axis={axis}/>}{child}</React.Fragment>);
