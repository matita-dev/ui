import React from 'react';
/* Does a row of controls fit its box? Measured from the controls, not from scrollWidth: in pencil the drawn lines reach past their element and count as
   scroll content, so a row that fits looked like one that did not (faded, scrollable). A row that fits is not a scroll box at all, so nothing clips its
   drawn lines or focus rings. `fits` is null until the row has been laid out (and on the server): it can scroll then. */
const UNKNOWN={fits:null,l:false,r:false};
/* there is no layout to measure on the server, and useLayoutEffect warns there */
const useIso=typeof window!=='undefined'?React.useLayoutEffect:React.useEffect;
export function useRowFit(root,selector,wrap){
  const [st,setSt]=React.useState(UNKNOWN);
  /* what was last set: an equal measure is not set again, so it never queues a render at all (with an updater React may still render once before it
     bails out). A guard, not a proven fix: no loop has been reproduced with the updater form (see CHANGELOG). */
  const last=React.useRef(UNKNOWN);
  const measure=React.useCallback(()=>{const n=root.current;if(!n||!n.clientWidth)return;const all=[...n.querySelectorAll(selector)];if(!all.length)return;
    /* from the outermost edges, so it holds right to left too, where the hidden ones are on the left and scrollLeft is negative */
    const from=Math.min(...all.map(c=>c.offsetLeft)),to=Math.max(...all.map(c=>c.offsetLeft+c.offsetWidth)),fits=!!wrap||to-from<=n.clientWidth+1;
    const rtl=window.getComputedStyle(n).direction==='rtl',x=Math.abs(n.scrollLeft),past=x>2,more=x+n.clientWidth<(rtl?n.clientWidth-from:to)-2;
    const l=!fits&&(rtl?more:past),r=!fits&&(rtl?past:more);
    const p=last.current;if(p.fits===fits&&p.l===l&&p.r===r)return;last.current={fits,l,r};setSt(last.current);},[root,selector,wrap]);
  /* the controls are watched too: their width changes with the text and the mode's lettering while the row's may not */
  useIso(()=>{const n=root.current;if(!n)return;measure();if(typeof ResizeObserver==='undefined')return;const ro=new ResizeObserver(measure);ro.observe(n);n.querySelectorAll(selector).forEach(c=>ro.observe(c));return()=>ro.disconnect();});
  return [st,measure];
}
