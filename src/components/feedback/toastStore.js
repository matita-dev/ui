import React from 'react';
/* The list of toasts, kept outside React so show() works from any handler and no toast is lost on a re-render. MatitaProvider makes one;
   a provider inside another shares the outer one, so a single ToastRegion shows them all. */
export const NONE=[];
export function createToastStore(){
  let list=NONE,n=0;const subs=new Set();
  const put=next=>{list=next;subs.forEach(f=>f());};
  return {
    get:()=>list,
    subscribe:f=>{subs.add(f);return()=>{subs.delete(f);};},
    api:{
      show:({tone,title,children,action,duration}={})=>{const id='toast-'+ ++n;put([...list,{id,tone,title,children,action,duration:duration??5000}]);return id;},
      dismiss:id=>{if(list.some(t=>t.id===id))put(list.filter(t=>t.id!==id));},
    },
  };
}
export const ToastCtx=React.createContext(null);
/** show() a message in the page's ToastRegion, dismiss(id) one of them. Both keep their identity, so they are safe in dependency lists. */
export function useToast(){
  const store=React.useContext(ToastCtx);
  if(!store)throw new Error('useToast needs a MatitaProvider above it, with one <ToastRegion /> inside it');
  return store.api;
}
