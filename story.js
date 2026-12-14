/* Shared engine for the map-and-stations pages. Each page sets window.STORY = {S, PL, G, V, VH, sonTitle, xTitle, geo}
   and may set window.STORY_SV with the same shape in Swedish, plus html (selector, HTML pairs), pl (place names),
   labels (English map label -> Swedish) and title. i18n.js supplies the language switch. */
{
const $=s=>document.querySelector(s);
const EN=window.STORY,SV=window.STORY_SV,I=window.I18N;
const PL=EN.PL,geo=EN.geo;
const UI={en:{st:(i,n)=>`Station ${i} of ${n}`,prev:'Previous station',next:'Next station'},sv:{st:(i,n)=>`Station ${i} av ${n}`,prev:'Föregående station',next:'Nästa station'}};
const sv=()=>!!(SV&&I&&I.lang==='sv');
/* the data in the current language */
function D(){
  if(!sv())return {S:EN.S,G:EN.G,V:EN.V,VH:EN.VH,sonTitle:EN.sonTitle,xTitle:EN.xTitle,pn:i=>PL[i].n,lab:t=>t,ui:UI.en,L:x=>x,LL:x=>x};
  return {S:EN.S.map((s,i)=>Object.assign({},s,SV.S[i],{p:s.p,go:s.go&&s.go.map((g,k)=>[g[0],(SV.S[i].go||[])[k]||g[1]])})),
    G:EN.G.map((g,k)=>[SV.G[k]||g[0],g[1],g[2]]),V:SV.V||EN.V,VH:SV.VH||EN.VH,sonTitle:SV.sonTitle,xTitle:SV.xTitle,
    pn:i=>(SV.pl&&SV.pl[i])||PL[i].n,lab:t=>(SV.labels&&SV.labels[t])||t,ui:UI.sv,L:I.links,LL:I.linksLine};
}

/* map geography, given in longitude/latitude */
let P=null;
if(geo){const [lo,la,sx,sy]=geo.proj;P=([a,b])=>[+((a-lo)*sx).toFixed(1),+((la-b)*sy).toFixed(1)];
 PL.forEach(p=>{if(p.lon!==undefined){const [x,y]=P([p.lon,p.lat]);p.x=x;p.y=y;}});}
function drawBase(d){
 const base=$('#base');if(!geo||!base)return;
 base.innerHTML=geo.shapes.map(s=>{const p=s.pts.map((q,i)=>(i?'L':'M')+P(q).join(' ')).join('')+(s.open?'':'Z');
  return `<path d="${p}" fill="${s.fill||'none'}" stroke="${s.stroke||'none'}" stroke-width="${s.w||1}" stroke-linejoin="round"${s.dash?` stroke-dasharray="${s.dash}"`:''}/>`;}).join('')+
  (geo.labels||[]).map(l=>{const [x,y]=P(l.at);return `<text x="${x}" y="${y}" text-anchor="middle" font-style="italic" font-size="${l.fs||14}" fill="${l.c||'#5b4126'}"${l.ls?` letter-spacing="${l.ls}"`:''}>${d.lab(l.t)}</text>`;}).join('');
}
/* hand-drawn map labels in the page's own SVG */
const svgTexts=[...document.querySelectorAll('#map > g text, #map > text')].map(t=>[t,t.textContent]);
function drawLabels(d){svgTexts.forEach(([t,en])=>{t.textContent=d.lab(en);});}
function drawPlaces(d){
 $('#places').innerHTML=PL.map((p,i)=>`<g class="pl" data-i="${i}" tabindex="0" role="button" aria-label="${d.pn(i)}">
 <circle cx="${p.x}" cy="${p.y}" r="14" fill="transparent"/>
 <circle class="d" cx="${p.x}" cy="${p.y}" r="6" fill="#f3e7c9" stroke="#3a2716" stroke-width="2"/>
 <text x="${p.x+(p.lx||10)}" y="${p.y+(p.ly||5)}" text-anchor="${p.a||'start'}" font-size="${p.fs||15}" fill="#2b1e13" stroke="#e6cf9e" stroke-width="3" paint-order="stroke">${d.pn(i)}</text></g>`).join('');
}
function drawStrip(d){
 $('#strip').innerHTML=d.G.map(g=>`<div class="grp" style="flex:${g[2]-g[1]+1}"><span class="gl">${g[0]}</span><span class="ds">${
  d.S.slice(g[1],g[2]+1).map((s,k)=>`<button class="cell" type="button" data-s="${g[1]+k}" aria-label="${g[1]+k+1}. ${s.t}" title="${g[1]+k+1}. ${s.t}"><span class="dot"></span></button>`).join('')}</span></div>`).join('');
 $('#chips').innerHTML=d.S.map((s,i)=>`<button type="button" data-s="${i}">${i+1}. ${s.t}</button>`).join('');
}
function drawTable(d){
 if(!d.V||!$('#vs'))return;
 $('#vs').innerHTML=`<div class="row h"><span></span><span>${d.VH[0]}</span><span>${d.VH[1]}</span></div>`+d.V.map(r=>`<div class="row"><span class="k">${r[0]}</span><span data-a="${d.VH[0]}">${r[1]}<small>${d.LL(r[2])}</small></span><span data-b="${d.VH[1]}">${r[3]}<small>${d.LL(r[4])}</small></span></div>`).join('');
}

let cur=-1,dd=D();const art=$('#station');
const xy=i=>{const p=PL[dd.S[i].p];return p.x+' '+p.y;};
function show(i,scroll){
 const d=dd,S=d.S;
 i=Math.max(0,Math.min(S.length-1,i));cur=i;const s=S[i],bk=I&&I.firstBook(s.f),L=t=>d.L(t,bk);
 art.innerHTML=`<div class="top"><span class="num">${d.ui.st(i+1,S.length)} · ${d.pn(s.p)}</span>
  <span class="nav"><button type="button" data-d="-1" aria-label="${d.ui.prev}" ${i?'':'disabled'}>‹</button><button type="button" data-d="1" aria-label="${d.ui.next}" ${i<S.length-1?'':'disabled'}>›</button></span></div>
  <h2>${s.t}</h2>${s.w?`<span class="when">${s.w}</span>`:''}<p class="refs">${d.LL(s.f)}</p>
  ${s.h.map(t=>`<p>${L(t)}</p>`).join('')}
  <div class="part f"><h3>${d.sonTitle}</h3><p>${L(s.son)}</p></div>
  <div class="part c"><h3>${d.xTitle}</h3>${s.x.map(([g,t])=>`<p><span class="tag">${g}</span>${L(t)}</p>`).join('')}</div>
  ${s.go?`<div class="gos">${s.go.map(([k,l])=>`<button type="button" data-site="${k}">${l}</button>`).join('')}</div>`:''}
  <div class="foot">${i?`<button type="button" data-d="-1">‹ ${S[i-1].t}</button>`:'<span></span>'}${i<S.length-1?`<button type="button" data-d="1">${S[i+1].t} ›</button>`:''}</div>`;
 document.querySelectorAll('.cell').forEach(c=>{const k=+c.dataset.s;c.classList.toggle('cur',k===i);c.classList.toggle('seen',k<i);});
 document.querySelectorAll('#chips button').forEach(c=>c.setAttribute('aria-current',+c.dataset.s===i));
 document.querySelectorAll('#places .pl').forEach((g,k)=>{const c=g.querySelector('.d');const on=k===s.p,past=S.slice(0,i).some(t=>t.p===k);
  c.setAttribute('r',on?10:6);c.setAttribute('fill',on?'#9b1c30':past?'#d8b25a':'#f3e7c9');if(on)g.parentNode.appendChild(g);});
 $('#trail').setAttribute('d',S.slice(0,i+1).map((t,k)=>(k?'L':'M')+xy(k)).join(''));
 $('#leg').setAttribute('d',i?`M${xy(i-1)}L${xy(i)}`:'');
 try{history.replaceState(null,'',location.pathname+location.search+'#station-'+(i+1));}catch(e){}
 if(scroll&&innerWidth<=900)art.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
const enTitle=document.title;
function render(){
 dd=D();
 drawBase(dd);drawLabels(dd);drawPlaces(dd);drawStrip(dd);drawTable(dd);
 if(SV&&I){I.apply((SV.html||[]).map(([q,h])=>[q,q==='#home'||q==='#christ'?h:I.links(h)]));document.title=sv()?(SV.title||enTitle):enTitle;}
 show(cur<0?0:cur,false);
}
function goHome(site){try{if(parent!==window){parent.postMessage({site:site||'home'},'*');return;}}catch(e){}location.href='index.html'+(site?'#'+site:'');}

/* language switch, only where a Swedish version exists */
if(SV&&I){const bar=$('#bar'),b=document.createElement('button');b.type='button';b.id='lang';
 const chr=$('#christ');if(chr){const w=document.createElement('span');w.className='barR';chr.replaceWith(w);w.append(b,chr);}else bar.appendChild(b);
 I.button(b);I.on(render);}

document.addEventListener('click',e=>{
 const b=e.target.closest('button,.pl');if(!b)return;
 if(b.id==='home')return goHome();
 if(b.id==='lang')return;
 if(b.id==='christ'){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);document.body.classList.toggle('noc',!on);return;}
 if(b.dataset.site)return goHome(b.dataset.site);
 if(b.dataset.d)return show(cur+ +b.dataset.d,false);
 if(b.dataset.s!==undefined)return show(+b.dataset.s,true);
 if(b.classList.contains('pl')){const k=+b.dataset.i,list=dd.S.map((s,j)=>s.p===k?j:-1).filter(j=>j>=0);if(!list.length)return;const at=list.indexOf(cur);show(at>=0?list[(at+1)%list.length]:list[0],true);}
});
$('#places').addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('.pl');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('.pl'))return;if(e.key==='ArrowRight')show(cur+1,false);if(e.key==='ArrowLeft')show(cur-1,false);});

const m=location.hash.match(/^#station-(\d+)$/);
cur=m?+m[1]-1:0;
render();
}
