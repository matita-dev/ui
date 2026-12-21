import React from 'react';
/* The ids that pair a tab with its panel: Tabs id="views" gives the tab "views-tab-a" and TabPanel tabs="views" for="a" is "views-panel-a". */
/* Letters, digits and '-' stay; anything else (including '_') becomes _<hex>_, so two different tab ids never give the same dom id. */
const clean=v=>String(v).replace(/[^A-Za-z0-9-]/g,c=>'_'+c.codePointAt(0).toString(16)+'_');
export const tabId=(base,id)=>base+'-tab-'+clean(id);
export const panelId=(base,id)=>base+'-panel-'+clean(id);
/* The content of one tab. Give Tabs an `id`, and the panel that same id in `tabs`; `active` is whether its tab is the selected one.
   An inactive panel is hidden (not in the page for anyone); an active one is a tab stop, so a keyboard user reaches the content. */
export const TabPanel=React.forwardRef(function TabPanel({tabs,for:forId,active=false,children,className,style,...rest},ref){
  const paired=tabs!=null&&tabs!==''&&forId!=null;/* without the Tabs id there is nothing to pair with, so no ids rather than "undefined-panel-a" */
  return <div ref={ref} tabIndex={active?0:undefined} {...rest} className={className} role="tabpanel" id={paired?panelId(tabs,forId):rest.id} aria-labelledby={paired?tabId(tabs,forId):rest['aria-labelledby']} hidden={!active} style={style}>{children}</div>;
});
