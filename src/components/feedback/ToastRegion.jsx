import React from 'react';
import { useIsoLayoutEffect } from '../../useIsoLayoutEffect.js';
import { Toast } from './Toast.jsx';
import { ToastCtx, NONE } from './toastStore.js';
const nothing=()=>()=>{},none=()=>NONE;
const loud=t=>t.tone==='danger'||t.tone==='warning';
/* One toast and its clock. The clock keeps the time that is left, so a pause does not start it over. */
function Item({t,paused,dismiss,dismissLabel,refocus}){
  const el=React.useRef(null),left=React.useRef(t.duration);
  const close=React.useCallback(()=>dismiss(t.id),[dismiss,t.id]);
  React.useEffect(()=>{
    if(paused||!(t.duration>0)||!Number.isFinite(t.duration))return;
    const from=Date.now(),timer=setTimeout(close,Math.max(0,left.current));
    return()=>{clearTimeout(timer);left.current-=Date.now()-from;};
  },[paused,t.duration,close]);
  /* runs just before the box leaves the page: if it holds the focus, hand that on instead of dropping it on the body */
  useIsoLayoutEffect(()=>{const n=el.current;return()=>{if(n&&n.contains(document.activeElement))refocus(n);};},[refocus]);
  return <div ref={el} className="m-toast" onKeyDown={e=>{if(e.key==='Escape'&&!e.defaultPrevented){e.stopPropagation();close();}}}>
    <Toast role="group" tone={t.tone} title={t.title} action={typeof t.action==='function'?t.action(close):t.action} onClose={close} dismissLabel={dismissLabel}>{t.children}</Toast>
  </div>;
}
/* Where the toasts of useToast() appear: put it once inside MatitaProvider. It is not a portal, because the tokens and the drawn lines belong to the
   provider's element. Two live areas are always in the page (a live area added together with its text is often not read): danger and warning interrupt,
   the rest wait. The toasts inside carry no live role of their own, or they would be read twice. */
export const ToastRegion=React.forwardRef(function ToastRegion({position='bottom-right',max=3,label='Notifications',dismissLabel='Dismiss',className,style,onMouseEnter,onMouseLeave,onFocus,onBlur,...rest},ref){
  const store=React.useContext(ToastCtx);
  const list=React.useSyncExternalStore(store?store.subscribe:nothing,store?store.get:none,none);
  const root=React.useRef(null),from=React.useRef(null);
  const setRoot=React.useCallback(n=>{root.current=n;if(typeof ref==='function')ref(n);else if(ref)ref.current=n;},[ref]);
  const [over,setOver]=React.useState(false),[within,setWithin]=React.useState(false),[away,setAway]=React.useState(false);
  const shown=list.slice(0,Math.max(1,max)),some=shown.length>0;
  React.useEffect(()=>{const f=()=>setAway(document.hidden);f();document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f);},[]);
  /* a toast that goes away under the pointer or with the focus sends no leave or blur event */
  React.useEffect(()=>{setWithin(!!root.current&&root.current.contains(document.activeElement));if(!some)setOver(false);},[list,some]);
  const refocus=React.useCallback(gone=>{
    const next=root.current&&[...root.current.querySelectorAll('button:not([disabled]),a[href]')].find(b=>!gone.contains(b));
    const to=next||from.current;if(to&&to.isConnected)to.focus();
  },[]);
  const paused=over||within||away;
  const [v,side]=position.split('-');
  const item=t=><Item key={t.id} t={t} paused={paused} dismiss={store.api.dismiss} dismissLabel={dismissLabel} refocus={refocus}/>;
  return <div ref={setRoot} {...rest} role={some?'region':undefined} aria-label={some?label:undefined} className={'m-toasts'+(className?' '+className:'')} data-side={v==='top'?'top':'bottom'}
    onMouseEnter={e=>{setOver(true);onMouseEnter&&onMouseEnter(e);}} onMouseLeave={e=>{setOver(false);onMouseLeave&&onMouseLeave(e);}}
    onFocus={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))from.current=e.relatedTarget;setWithin(true);onFocus&&onFocus(e);}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setWithin(false);onBlur&&onBlur(e);}}
    style={{alignItems:side==='left'?'flex-start':side==='right'?'flex-end':'center',...style}}>
    <div className="m-toasts-live" aria-live="assertive" aria-relevant="additions text">{shown.filter(loud).map(item)}</div>
    <div className="m-toasts-live" aria-live="polite" aria-relevant="additions text">{shown.filter(t=>!loud(t)).map(item)}</div>
  </div>;
});
