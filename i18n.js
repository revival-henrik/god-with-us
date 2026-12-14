/* Shared language support: English / Svenska switch, remembered per reader, passed between the opening page and the pages inside it.
   Swedish Bible references are linked to the same verse in Svenska Folkbibeln (bible.com, SFB98). */
window.I18N=(function(){
const KEY='gwu-lang';
function initial(){
  try{const q=new URLSearchParams(location.search).get('lang');if(q==='sv'||q==='en')return q;}catch(e){}
  try{const s=localStorage.getItem(KEY);if(s==='sv'||s==='en')return s;}catch(e){}
  return 'en';
}
let lang=initial();
const subs=[],orig=new Map();
document.documentElement.lang=lang;

function set(l,quiet){
  if(l!=='sv'&&l!=='en'||l===lang)return;
  lang=l;document.documentElement.lang=l;
  try{localStorage.setItem(KEY,l);}catch(e){}
  if(!quiet){try{if(parent!==window)parent.postMessage({lang:l},'*');}catch(e){}}
  subs.forEach(f=>{try{f(l);}catch(e){console.error(e);}});
}
function on(f){subs.push(f);}

/* replace the inner HTML of elements by selector; English originals are kept and restored */
function apply(pairs){
  if(lang==='en'){orig.forEach((h,el)=>{el.innerHTML=h;});return;}
  for(const [sel,html] of pairs){
    const m=sel.split('::'),el=m[1]!==undefined?document.querySelectorAll(m[0])[+m[1]]:document.querySelector(sel);if(!el)continue;
    if(!orig.has(el))orig.set(el,el.innerHTML);
    el.innerHTML=html;
  }
}

/* a switch button: shows the other language */
function button(btn){
  const paint=()=>{btn.textContent=lang==='sv'?'English':'Svenska';btn.setAttribute('aria-label',lang==='sv'?'Switch to English':'Byt till svenska');btn.lang=lang==='sv'?'en':'sv';};
  paint();on(paint);
  btn.addEventListener('click',()=>set(lang==='sv'?'en':'sv'));
}

/* Swedish book names -> USFM codes */
const B={'1 Mos':'GEN','2 Mos':'EXO','3 Mos':'LEV','4 Mos':'NUM','5 Mos':'DEU','Jos':'JOS','Dom':'JDG','Rut':'RUT','1 Sam':'1SA','2 Sam':'2SA','1 Kung':'1KI','2 Kung':'2KI','1 Krön':'1CH','2 Krön':'2CH','Esra':'EZR','Neh':'NEH','Est':'EST','Job':'JOB','Ps':'PSA','Ords':'PRO','Pred':'ECC','Jes':'ISA','Jer':'JER','Klag':'LAM','Hes':'EZK','Dan':'DAN','Hos':'HOS','Joel':'JOL','Amos':'AMO','Ob':'OBA','Jona':'JON','Mika':'MIC','Nah':'NAM','Hab':'HAB','Sef':'ZEP','Hagg':'HAG','Sak':'ZEC','Mal':'MAL','Matt':'MAT','Mark':'MRK','Luk':'LUK','Joh':'JHN','Apg':'ACT','Rom':'ROM','1 Kor':'1CO','2 Kor':'2CO','Gal':'GAL','Ef':'EPH','Fil':'PHP','Kol':'COL','1 Tess':'1TH','2 Tess':'2TH','1 Tim':'1TI','2 Tim':'2TI','Tit':'TIT','Filem':'PHM','Hebr':'HEB','Jak':'JAS','1 Petr':'1PE','2 Petr':'2PE','1 Joh':'1JN','2 Joh':'2JN','3 Joh':'3JN','Jud':'JUD','Upp':'REV'};
const url=(b,c,v,w)=>`https://www.bible.com/bible/160/${b}.${c}${v?'.'+v+(w?'-'+w:''):''}.SFB98`;
const RX=/((?:[1-5] )?[A-ZÅÄÖ][a-zåäö]+)?(\s?)(\d+)(?! [A-ZÅÄÖ])(?::(\d+)(?:[–-](\d+)(:\d+)?)?)?/g;
function firstBook(s){const m=String(s||'').match(/^((?:[1-5] )?[A-ZÅÄÖ][a-zåäö]+)/);return m&&B[m[1]]?m[1]:null;}
/* link references in text; inside parentheses a bare 3:15 uses the last book named, or the default book */
function linkGroup(txt,def){
  let cur=def;
  return txt.replace(RX,(all,book,sp,c,v,w,x)=>{if(x)w=null;
    if(book){if(!B[book]){cur=null;return all;}cur=book;}
    else if(!v)return all;
    if(!cur)return all;
    const shown=book?all:all.replace(/^\s/,''),lead=book?'':all.match(/^\s?/)[0];
    return lead+`<a class="ref" href="${url(B[cur],c,v,w)}" target="_blank" rel="noopener" title="Läs i Svenska Folkbibeln">${shown}</a>`;
  });
}
function links(html,def){
  if(lang!=='sv')return html;
  return String(html).replace(/\(([^()<>]*\d[^()<>]*)\)/g,(m,inner)=>'('+linkGroup(inner,def)+')');
}
function linksLine(line){ /* a reference line like "Joh 2:1–11 · Mark 1" */
  if(lang!=='sv')return line;
  return String(line).split(' · ').map(p=>linkGroup(p,firstBook(p))).join(' · ');
}
const css=document.createElement('style');
css.textContent='a.ref{color:inherit;text-decoration:underline;text-decoration-color:rgba(216,178,90,.6);text-underline-offset:2px}a.ref:hover{text-decoration-color:currentColor}';
document.head.appendChild(css);
return {get lang(){return lang;},set,on,apply,button,links,linksLine,firstBook};
})();
