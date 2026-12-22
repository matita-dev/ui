import React from 'react';
import { space, cx } from '../layout/shared.jsx';
export const ListCtx=React.createContext({divided:false,first:true});
/* A list of rows: ul (or ol with as="ol"), named by aria-label. `divided` draws a line between the rows (by hand in pencil mode); `gap` is a step of the spacing scale. */
/* Fragments are opened up, so rows inside <>...</> are rows of the list, not one. */
const flat=(kids,out=[])=>{React.Children.toArray(kids).forEach(k=>React.isValidElement(k)&&k.type===React.Fragment?flat(k.props.children,out):out.push(k));return out;};
export const List=React.forwardRef(function List({as:Tag='ul',children,divided=false,gap=0,className,style,...rest},ref){
  const kids=flat(children);
  return <Tag ref={ref} {...rest} className={cx('m-list',className)} style={{listStyle:'none',margin:0,padding:0,display:'flex',flexDirection:'column',gap:space(gap),minWidth:0,'--m-list-gap':gap===0?'0px':space(gap),...style}}>
    {kids.map((k,i)=><ListCtx.Provider key={k.key??i} value={{divided,first:i===0}}>{k}</ListCtx.Provider>)}
  </Tag>;
});
