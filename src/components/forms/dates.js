import React from 'react';
/* Dates are ISO strings (2026-12-25) outside and whole day numbers (days since 1970, UTC) inside, so no time zone or clock change can move one. What people
   read is always formatted by Intl, in the Gregorian calendar the grid shows. A month is year * 12 + month. */
const DAY=864e5;
const make=(y,m,d)=>{const t=new Date(0);t.setUTCFullYear(y,m-1,d);return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d?t.getTime()/DAY:null;};
export const toDay=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s??'');return m?make(+m[1],+m[2],+m[3]):null;};
export const toIso=n=>new Date(n*DAY).toISOString().slice(0,10);
export const toMonth=s=>{const m=/^(\d{4})-(\d{2})/.exec(s??'');return m&&+m[2]>=1&&+m[2]<=12?+m[1]*12+ +m[2]-1:null;};
export const isoMonth=ym=>toIso(firstOf(ym)).slice(0,7);
export const monthOf=n=>{const d=new Date(n*DAY);return d.getUTCFullYear()*12+d.getUTCMonth();};
export const firstOf=ym=>make(Math.floor(ym/12),ym%12+1,1);
export const addMonths=(n,k)=>{const ym=monthOf(n)+k,first=firstOf(ym);return first+Math.min(new Date(n*DAY).getUTCDate(),firstOf(ym+1)-first)-1;};
export const weekday=n=>((n+4)%7+7)%7;

/* The first day of the week by region (CLDR). A table, because not every browser can tell and the server and the browser must agree; elsewhere it is Monday. */
const FIRST={0:'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW',5:'MV',6:'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'};
export function weekStart(locale){
  let r;try{r=new Intl.Locale(locale).maximize().region;}catch{r='US';}
  for(const d in FIRST)if(FIRST[d].split(' ').includes(r))return +d;
  return 1;
}
const KIND={
  month:{month:'long',year:'numeric'},long:{weekday:'long',day:'numeric',month:'long',year:'numeric'},field:{day:'2-digit',month:'2-digit',year:'numeric'},
  weekday:{weekday:'long'},weekdayShort:{weekday:'short'},time:{hour:'numeric',minute:'2-digit'},
};
const cache=new Map();
const once=(key,f)=>{if(!cache.has(key))cache.set(key,f());return cache.get(key);};
const dtf=(locale,kind)=>once(kind+' '+locale,()=>{const o={...KIND[kind],timeZone:'UTC',calendar:'gregory'};try{return new Intl.DateTimeFormat(locale,o);}catch{return new Intl.DateTimeFormat('en',o);}});
const digits=locale=>once('digits '+locale,()=>{let f;try{f=new Intl.NumberFormat(locale,{useGrouping:false});}catch{f=new Intl.NumberFormat('en',{useGrouping:false});}return f;});
export const say=(n,locale,kind)=>dtf(locale,kind).format(n*DAY);
export const number=(n,locale)=>digits(locale).format(n);
/** '19:30' as the locale writes it; anything else is returned as it is. */
export const sayTime=(s,locale)=>{const m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s);return m?dtf(locale,'time').format((+m[1]*60+ +m[2])*6e4):s;};

/* 'gg/mm/aaaa', 'dd.mm.yyyy' and so on: the order and separators of the locale's own format, with the first letter of its words for day, month and year. */
export const pattern=locale=>once('pattern '+locale,()=>{try{
  const names=new Intl.DisplayNames(locale,{type:'dateTimeField'}),L={day:2,month:2,year:4};
  return dtf(locale,'field').formatToParts(0).map(p=>L[p.type]?[...names.of(p.type)][0].toLocaleLowerCase(locale).repeat(L[p.type]):p.value).join('');
}catch{return undefined;}});
/** The day a person typed in the locale's order: any separator, or none with all eight digits; a two digit year is the nearest one. ISO works everywhere. null when it is no date. */
export function parse(text,locale){
  const parts=dtf(locale,'field').formatToParts(0);let s=text.normalize('NFKC').replace(/[\u200e\u200f\u061c]/g,'');
  for(let i=0;i<10;i++)s=s.split(number(i,locale)).join(String(i));
  for(const p of parts)if(p.type==='literal'&&/\p{L}/u.test(p.value))s=s.split(p.value.trim()).join(' ');
  if(!/^[\d\s./,\-]+$/.test(s))return null;
  const order=parts.map(p=>p.type).filter(t=>t==='day'||t==='month'||t==='year');
  let g=s.match(/\d+/g)||[];
  if(g.length===1&&g[0].length===8){let i=0;g=order.map(t=>g[0].slice(i,i+=t==='year'?4:2));}
  if(g.length!==3)return null;
  const o=g[0].length===4?['year','month','day']:order,v={};o.forEach((t,i)=>{v[t]=g[i];});
  if(v.day.length>2||v.month.length>2||(v.year.length!==4&&v.year.length!==2))return null;
  let y=+v.year;if(v.year.length===2){const now=new Date().getFullYear();y+=Math.floor(now/100)*100;if(y>now+20)y-=100;else if(y<=now-80)y+=100;}
  return make(y,+v.month,+v.day);
}
const never=()=>()=>{},here=()=>{const d=new Date();return make(d.getFullYear(),d.getMonth()+1,d.getDate());},unknown=()=>null;
/** The reader's own today. null on the server and while hydrating: a page built yesterday, or in another time zone, does not know it. */
export const useToday=()=>React.useSyncExternalStore(never,here,unknown);
