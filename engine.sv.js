/* Shared walking engine for the Herod and Ezekiel walkthroughs (three.js r128).
   Units are cubits. +z is east, +x is north. Pages call WalkEngine(cfg). */
(function(){
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a);
function nav(t){try{if(window.parent!==window){window.parent.postMessage({site:t},'*');return;}}catch(e){}location.href='index.html#'+t;}
function noGL(){$('#nogl').hidden=false;$('#intro').hidden=true;}
document.addEventListener('DOMContentLoaded',()=>{const b=$('#noglHome');if(b)b.addEventListener('click',()=>nav('home'));});

window.WalkEngine=function(cfg){
  if(typeof THREE==='undefined'){noGL();return;}
  const canvas=$('#c');let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true});}catch(e){noGL();return;}
  const isTouch=matchMedia('(pointer:coarse)').matches;
  if(isTouch){document.body.classList.add('touch');const k=$('#introKeys');if(k)k.textContent="Använd den runda styrplattan för att gå och dra var som helst för att se dig omkring.";}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=cfg.exposure||.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(cfg.fogColor||0xe1d4ba,cfg.fogNear||400,cfg.fogFar||1800);
  const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,cfg.far||4000);camera.rotation.order='YXZ';

  /* textures and materials */
  function tex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=maxAniso;return t;}
  function speck(g,w,h,n,cols){for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=rnd(.03,.12);const s=rnd(1,3);g.fillRect(rnd(0,w),rnd(0,h),s,s);}g.globalAlpha=1;}
  function M(o,tile){const m=new THREE.MeshStandardMaterial(o);m.userData.tile=tile||0;return m;}
  const glowTex=tex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,230,170,1)');gr.addColorStop(.3,'rgba(255,180,80,.5)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
  const puffTex=tex(128,128,(g,w,h)=>{for(let i=0;i<14;i++){const x=rnd(34,94),y=rnd(34,94),r=rnd(18,34);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}});
  puffTex.wrapS=puffTex.wrapT=THREE.ClampToEdgeWrapping;
  const skyTex=tex(1024,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);for(const [k,c] of (cfg.skyStops||[[0,'#4a7fc4'],[.38,'#a3c2e2'],[.49,'#eadfc9'],[.52,'#c8b48e'],[1,'#8b7552']]))gr.addColorStop(k,c);g.fillStyle=gr;g.fillRect(0,0,w,h);});
  const envTex=tex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);for(const [k,c] of [[0,'#f4e4c0'],[.45,'#fff4dc'],[.55,'#b89a6a'],[1,'#5e4628']])gr.addColorStop(k,c);g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fffbe8';g.beginPath();g.arc(w*.3,h*.25,18,0,7);g.fill();});
  envTex.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=new THREE.PMREMGenerator(renderer).fromEquirectangular(envTex).texture;
  const sky=new THREE.Mesh(new THREE.SphereGeometry((cfg.far||4000)*.9,32,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false}));scene.add(sky);

  /* geometry helpers */
  const colliders=[];
  function scaleBoxUV(geo,w,h,d,t){const uv=geo.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);uv.setXY(i,uv.getX(i)*dims[f][0]/t,uv.getY(i)*dims[f][1]/t);}uv.needsUpdate=true;}
  function block(x0,x1,y0,y1,z0,z1,mat,o={}){if(x1<x0)[x0,x1]=[x1,x0];if(z1<z0)[z0,z1]=[z1,z0];const w=x1-x0,h=y1-y0,d=z1-z0;const geo=new THREE.BoxGeometry(w,h,d);if(mat.userData.tile)scaleBoxUV(geo,w,h,d,mat.userData.tile);
    const m=new THREE.Mesh(geo,mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=o.cast!==false;m.receiveShadow=true;(o.parent||scene).add(m);if(o.collide)colliders.push([x0,x1,z0,z1,o.when||null]);return m;}
  function add(geo,mat,parent,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
  function plane(w,d,mat,x,y,z,parent){const geo=new THREE.PlaneGeometry(w,d);const t=mat.userData.tile;if(t){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/t,uv.getY(i)*d/t);}const m=new THREE.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;(parent||scene).add(m);return m;}
  function curtain(x0,x1,z,y0,h,mat,parent,folds=8){const w=x1-x0;const geo=new THREE.PlaneGeometry(w,h,32,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)/w)*Math.PI*folds)*.14);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.position.set((x0+x1)/2,y0+h/2,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
  const flames=[];
  const glowMat=new THREE.SpriteMaterial({map:glowTex,color:0xffc56a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
  const flameGeo=new THREE.ConeGeometry(.05,.2,8),flameMat=new THREE.MeshBasicMaterial({color:0xffd27a});
  function flame(parent,x,y,z){const f=new THREE.Mesh(flameGeo,flameMat);f.position.set(x,y,z);parent.add(f);const s=new THREE.Sprite(glowMat);s.position.set(x,y,z);s.scale.set(.55,.55,.55);parent.add(s);flames.push({m:f,ph:Math.random()*9});}
  function fire(parent,x,y,z,spread,n,scale=1){const fm=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
    for(let i=0;i<n;i++){const h=rnd(1,2.4)*scale;const f=new THREE.Mesh(new THREE.ConeGeometry(rnd(.3,.6)*scale,h,8),fm);f.position.set(x+rnd(-spread,spread),y+h/2,z+rnd(-spread,spread));parent.add(f);flames.push({m:f,ph:rnd(0,9)});}
    const s=new THREE.Sprite(glowMat);s.position.set(x,y+1.5*scale,z);s.scale.set(spread*3+4,spread*2.5+3,1);parent.add(s);
    const l=new THREE.PointLight(0xff9a40,1.8,40*scale,2);l.position.set(x,y+3*scale,z);parent.add(l);return l;}
  function menorah(parent,x,y,z,rotY,scale=1,base='round'){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;g.scale.setScalar(scale);parent.add(g);const Gd=mats.gold;
    if(base==='octagon')add(new THREE.CylinderGeometry(.5,.62,.5,8),Gd,g,0,.25,0);else add(new THREE.CylinderGeometry(.3,.5,.25,16),Gd,g,0,.12,0);
    add(new THREE.CylinderGeometry(.065,.08,2.7,10),Gd,g,0,1.45,0);for(const yy of [.9,1.5,2.05,2.4])add(new THREE.SphereGeometry(.11,12,8),Gd,g,0,yy,0);
    for(const r of [.35,.7,1.05]){const a=add(new THREE.TorusGeometry(r,.045,8,28,Math.PI),Gd,g,0,2.8,0);a.rotation.z=Math.PI;}
    for(const cx of [0,-.35,.35,-.7,.7,-1.05,1.05]){add(new THREE.CylinderGeometry(.11,.05,.16,10),Gd,g,cx,2.87,0);flame(g,cx,3.05,0);}return g;}
  function makePerson(robe,head){const g=new THREE.Group();const rm=M({color:robe,roughness:.9,envMapIntensity:.4}),hm=M({color:head,roughness:.85,envMapIntensity:.4});
    add(robeGeo,rm,g,0,0,0);add(headGeo,hm,g,0,0,0);const arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(s*.42,2.75,0);g.add(a);add(new THREE.CylinderGeometry(.09,.08,1.2,6),rm,a,0,-.6,0);arms.push(a);}g.userData.arms=arms;return g;}
  const robeGeo=new THREE.CylinderGeometry(.33,.6,2.9,8);robeGeo.translate(0,1.45,0);
  const headGeo=new THREE.SphereGeometry(.3,10,8);headGeo.translate(0,3.2,0);
  const instMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,envMapIntensity:.4});
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3();
  function crowd(list,parent){const n=list.length,rm=new THREE.InstancedMesh(robeGeo,instMat,n),hm=new THREE.InstancedMesh(headGeo,instMat,n);
    list.forEach((p,i)=>{rm.setColorAt(i,p.c);hm.setColorAt(i,p.h);_q.setFromEuler(_e.set(0,p.yaw,0));_p.set(p.x,p.y||0,p.z);_s.setScalar(p.s||1);_m.compose(_p,_q,_s);rm.setMatrixAt(i,_m);hm.setMatrixAt(i,_m);});
    rm.castShadow=hm.castShadow=true;(parent||scene).add(rm,hm);return{rm,hm};}

  const mats={
    gold:M({color:0xe2b64e,metalness:1,roughness:.24}),
    bronze:M({color:0x8a5527,metalness:.9,roughness:.42,envMapIntensity:.7}),
    darkBronze:M({color:0x5e3a1c,metalness:.8,roughness:.5}),
    silver:M({color:0xd6dbe2,metalness:1,roughness:.25}),
    water:M({color:0x3d6f7a,metalness:.2,roughness:.06}),
    dark:new THREE.MeshBasicMaterial({color:0x1b130c}),
    glow:new THREE.MeshBasicMaterial({color:0xfff1cc}),
    bread:M({color:0x9a6a36,roughness:.95,envMapIntensity:.3}),
    olive:M({color:0x5b6a34,roughness:.95}),trunk:M({color:0x5a4632,roughness:1}),
  };

  /* lights */
  const hemi=new THREE.HemisphereLight(0xdfe8f5,0x8a6e4a,.42);scene.add(hemi);
  const sh=cfg.shadow||{cx:0,cz:0,half:120,size:2048};
  const sun=new THREE.DirectionalLight(0xfff0d6,2.1);sun.position.set(sh.cx-0.55*sh.half*1.2,sh.half*1.1,sh.cz+0.9*sh.half);sun.target.position.set(sh.cx,0,sh.cz);scene.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(sh.size,sh.size);Object.assign(sun.shadow.camera,{left:-sh.half,right:sh.half,top:sh.half,bottom:-sh.half,near:1,far:sh.half*4});sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;

  /* player */
  const EYE=3.7,H=cfg.heightAt||(()=>0);
  const P={x:cfg.start.x,z:cfg.start.z,yaw:cfg.start.yaw||0,pitch:.05,y:0};P.y=H(P.x,P.z)+EYE;
  const keys={};let started=false,flight=null,cur=-1,forced=null,shown=null,walkPh=0;
  const seq={on:false,step:0,play:true,follow:true,t:0};
  function blocked(x,z){const r=.6;for(const c of colliders){if(c[4]&&!c[4]())continue;if(x>c[0]-r&&x<c[1]+r&&z>c[2]-r&&z<c[3]+r)return true;}const b=cfg.bounds;return b?(x<b[0]||x>b[1]||z<b[2]||z>b[3]):false;}
  function canGo(x,z,nx,nz){return !blocked(nx,nz)&&H(nx,nz)-H(x,z)<=1.05;}
  function move(dx,dz){if(canGo(P.x,P.z,P.x+dx,P.z))P.x+=dx;if(canGo(P.x,P.z,P.x,P.z+dz))P.z+=dz;}
  const wrap=a=>((a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  function flyTo(px,py,pz,qx,qy,qz){const tx=qx-px,ty=qy-py,tz=qz-pz;const yaw=Math.atan2(-tx,-tz),pitch=Math.atan2(ty,Math.hypot(tx,tz));
    flight={a:{x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch},b:{x:px,y:py,z:pz,yaw:P.yaw+wrap(yaw-P.yaw),pitch},t:0,d:Math.min(3.6,1.2+Math.hypot(px-P.x,pz-P.z,py-P.y)/60)};}
  const stations=cfg.stations,pois=cfg.pois;
  function go(i){cur=(i+stations.length)%stations.length;const st=stations[cur];sel.value=cur;const y=st.y!=null?st.y:H(st.p[0],st.p[1])+EYE;flyTo(st.p[0],y,st.p[1],st.t[0],st.t[1],st.t[2]);forced={id:st.poi,x:st.p[0],z:st.p[1]};}
  function look(dx,dy,s){P.yaw-=dx*s;P.pitch=Math.max(-1.35,Math.min(1.35,P.pitch-dy*s));flight=null;userMoved();}
  addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||!started)return;keys[e.code]=true;
    if(e.code==='KeyN')seq.on?setStep(seq.step+1,true):go(cur+1);if(e.code==='KeyB')seq.on?setStep(seq.step-1,true):go(cur-1);if(e.code==='KeyP'&&seq.on)togglePlay();if(e.code.startsWith('Arrow'))e.preventDefault();});
  addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
  let locked=false,drag=null;
  canvas.addEventListener('click',()=>{if(isTouch||!started||locked)return;try{const r=canvas.requestPointerLock&&canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(err){}});
  document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;document.body.classList.toggle('locked',locked);});
  document.addEventListener('mousemove',e=>{if(locked)look(e.movementX,e.movementY,.0022);});
  canvas.addEventListener('pointerdown',e=>{if(locked||!started)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{canvas.setPointerCapture(e.pointerId);}catch(err){}});
  canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;look(e.clientX-drag.x,e.clientY-drag.y,isTouch?.006:.004);drag.x=e.clientX;drag.y=e.clientY;});
  const endDrag=e=>{if(drag&&e.pointerId===drag.id)drag=null;};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
  const joy=$('#joy'),knob=$('#knob');let jv={x:0,y:0},jid=null;
  function jmove(e){const r=joy.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}knob.style.transform=`translate(${dx}px,${dy}px)`;jv={x:dx/R,y:dy/R};}
  joy.addEventListener('pointerdown',e=>{jid=e.pointerId;try{joy.setPointerCapture(jid);}catch(err){}jmove(e);e.stopPropagation();});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e);});
  const jend=e=>{if(e.pointerId===jid){jid=null;jv={x:0,y:0};knob.style.transform='';}};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);

  /* cards and tour */
  const card=$('#card'),sel=$('#sel');
  if(innerWidth<600)card.classList.add('collapsed');
  const togLabel=()=>{$('#tog').textContent=card.classList.contains('collapsed')?"Mer":"Mindre";};togLabel();
  $('#tog').addEventListener('click',()=>{card.classList.toggle('collapsed');togLabel();});
  const XKEY='christLayer';let xOn=true,lastP=null;try{const v=localStorage.getItem(XKEY);if(v!==null)xOn=v==='1';}catch(e){}
function xHTML(p){if(!xOn||!p.c||!p.c.length)return'';return"<div class=\"christ\"><h3>Pekar på Kristus</h3>"+p.c.map(([k,t])=>`<p><span class="tag">${k==='nt'?"I Nya testamentet":"En kristen läsning"}</span>${t}</p>`).join('')+'</div>';}
  function fillCard(p){$('#ct').textContent=p.t;$('#cr').textContent=p.f;$('#cb').innerHTML=p.b.map(x=>`<p>${x}</p>`).join('')+(p.n?`<p class="note">${p.n}</p>`:'')+xHTML(p);lastP=p;card.classList.remove('hide');card.scrollTop=0;}
  if($('#btnChrist')){const b=$('#btnChrist');const upd=()=>b.setAttribute('aria-pressed',xOn);upd();b.addEventListener('click',()=>{xOn=!xOn;try{localStorage.setItem(XKEY,xOn?'1':'0');}catch(e){}upd();if(lastP&&!card.classList.contains('hide'))fillCard(lastP);b.blur();});}
  function showCard(id){if(id===shown)return;shown=id;if(!id){card.classList.add('hide');return;}fillCard(pois[id]);}
  function nearest(){if(forced){if(flight||Math.hypot(P.x-forced.x,P.z-forced.z)<12)return forced.id;forced=null;}let best=null,bv=1;for(const id in pois){const p=pois[id];for(const [x,z] of p.at){const v=Math.hypot(P.x-x,P.z-z)/p.r;if(v<bv){bv=v;best=id;}}}return best;}
  sel.innerHTML=stations.map((s,i)=>`<option value="${i}">${i+1}. ${pois[s.poi].t}</option>`).join('');
  function start(mode){started=true;document.body.classList.add('started');$('#intro').hidden=true;P.x=cfg.start.x;P.z=cfg.start.z;P.yaw=cfg.start.yaw||0;P.pitch=.05;P.y=H(P.x,P.z)+EYE;
    if(mode==='tour')go(0);else{cur=-1;sel.selectedIndex=-1;}if(mode==='seq')setSeq(true);onResize();}
  $('#goTour').addEventListener('click',()=>start('tour'));$('#goFree').addEventListener('click',()=>start('free'));
  if($('#goSeq'))$('#goSeq').addEventListener('click',()=>start('seq'));
  $('#goHome').addEventListener('click',()=>nav('home'));
  $('#swap').addEventListener('click',()=>{if(document.exitPointerLock)document.exitPointerLock();nav('home');});
  $('#prev').addEventListener('click',()=>go(cur<0?0:cur-1));$('#next').addEventListener('click',()=>go(cur+1));
  sel.addEventListener('change',()=>{go(+sel.value);sel.blur();});
  $('#btnHelp').addEventListener('click',()=>{$('#help').hidden=false;if(document.exitPointerLock)document.exitPointerLock();});
  $('#closeHelp').addEventListener('click',()=>{$('#help').hidden=true;});

  /* sequence */
  const steps=cfg.seq?cfg.seq.steps:[];
  const ssel=$('#ssel');if(ssel)ssel.innerHTML=steps.map((s,i)=>`<option value="${i}">${i+1}. ${s.t}</option>`).join('');
  function setFollow(v){seq.follow=v;const b=$('#follow');b.setAttribute('aria-pressed',v);b.textContent=v?"Kameran följer":"Fri kamera";if(v)stepCam();}
  function userMoved(){if(seq.on&&seq.follow)setFollow(false);}
  function stepCam(){const c=steps[seq.step]&&steps[seq.step].cam;if(seq.follow&&c)flyTo(...c);}
  function updPlay(){const b=$('#splay');b.textContent=seq.play?'❚❚':'▶';b.setAttribute('aria-label',seq.play?"Paus":"Spela");}
  function togglePlay(){seq.play=!seq.play;updPlay();}
  function setStep(i,user){i=Math.max(0,Math.min(steps.length-1,i));seq.step=i;seq.t=0;ssel.value=i;fillCard(steps[i]);shown='seq';if(hooks.onStep)hooks.onStep(i,user);stepCam();}
  function setSeq(on){seq.on=on;document.body.classList.toggle('sequence',on);$('#btnSeq').setAttribute('aria-pressed',on);if(hooks.onSeq)hooks.onSeq(on);
    if(on){forced=null;seq.play=true;updPlay();seq.follow=true;$('#follow').setAttribute('aria-pressed',true);$('#follow').textContent="Kameran följer";setStep(0,true);}
    else{shown=null;card.classList.add('hide');}}
  if(cfg.seq){$('#btnSeq').addEventListener('click',()=>{setSeq(!seq.on);$('#btnSeq').blur();});$('#splay').addEventListener('click',togglePlay);
    $('#sprev').addEventListener('click',()=>setStep(seq.step-1,true));$('#snext').addEventListener('click',()=>setStep(seq.step+1,true));
    ssel.addEventListener('change',()=>{setStep(+ssel.value,true);ssel.blur();});$('#follow').addEventListener('click',()=>setFollow(!seq.follow));}

  /* plan */
  const mapC=$('#map'),mg=mapC.getContext('2d'),mc=cfg.map;let MW=200,MH=100;
  mapC.style.aspectRatio=`${mc.Z1-mc.Z0}/${mc.X1-mc.X0}`;
  const mx=z=>(z-mc.Z0)/(mc.Z1-mc.Z0)*MW,my=x=>(mc.X1-x)/(mc.X1-mc.X0)*MH;
  function mrect(x0,x1,z0,z1,c){mg.fillStyle=c;mg.fillRect(mx(z0),my(x1),mx(z1)-mx(z0),my(x0)-my(x1));}
  function drawMap(){mg.clearRect(0,0,MW,MH);mc.draw(mrect,mg,mx,my);
    const px=Math.max(4,Math.min(MW-4,mx(P.z))),py=Math.max(4,Math.min(MH-4,my(P.x))),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),sx=fz,sy=-fx;
    mg.fillStyle='rgba(255,240,200,.3)';mg.beginPath();mg.moveTo(px,py);mg.lineTo(px+(sx*Math.cos(.5)-sy*Math.sin(.5))*22,py+(sx*Math.sin(.5)+sy*Math.cos(.5))*22);mg.lineTo(px+(sx*Math.cos(-.5)-sy*Math.sin(-.5))*22,py+(sx*Math.sin(-.5)+sy*Math.cos(-.5))*22);mg.fill();
    mg.fillStyle='#e0334c';mg.strokeStyle='#fff';mg.lineWidth=1.5;mg.beginPath();mg.arc(px,py,4,0,7);mg.fill();mg.stroke();}
  function sizeMap(){const r=mapC.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio,2);mapC.width=Math.round(r.width*d);mapC.height=Math.round(r.height*d);mg.setTransform(d,0,0,d,0,0);MW=r.width;MH=r.height;
    const mw=$('#mapw').getBoundingClientRect();$('#tools').style.top=(mw.bottom+8)+'px';}
  function onResize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();sizeMap();}
  addEventListener('resize',onResize);

  const E={THREE,scene,camera,renderer,rnd,tex,speck,M,mats,block,add,plane,curtain,flame,fire,flames,menorah,makePerson,crowd,glowMat,glowTex,puffTex,colliders,H,P,EYE,seq,hemi,sun,isTouch,
    flyTo,setStep,get started(){return started;},refreshCard(){shown=null;}};
  const hooks=cfg.build(E)||{};

  const clock=new THREE.Clock();let frame=0,lastLoc='';const orb=cfg.orbit;
  function tick(){const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
    if(!started){const a=t*.04;camera.position.set(orb.cx+Math.sin(a)*orb.r,orb.y,orb.cz+Math.cos(a)*orb.r);camera.lookAt(orb.cx,orb.ty,orb.cz);}
    else{let f=0,s=0;if(keys.KeyW||keys.ArrowUp)f++;if(keys.KeyS||keys.ArrowDown)f--;if(keys.KeyA)s--;if(keys.KeyD)s++;
      if(keys.ArrowLeft){P.yaw+=1.8*dt;flight=null;userMoved();}if(keys.ArrowRight){P.yaw-=1.8*dt;flight=null;userMoved();}
      f-=jv.y;s+=jv.x;const gy=H(P.x,P.z)+EYE;
      if(Math.abs(f)>.05||Math.abs(s)>.05){flight=null;const l=Math.max(1,Math.hypot(f,s));f/=l;s/=l;const sp=(keys.ShiftLeft||keys.ShiftRight?16:7)*dt,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);move((-sn*f+cs*s)*sp,(-cs*f-sn*s)*sp);walkPh+=dt*9*Math.hypot(f,s);P.y+=(H(P.x,P.z)+EYE-P.y)*Math.min(1,dt*8);userMoved();}
      else if(!flight&&Math.abs(P.y-gy)<1.5)P.y+=(gy-P.y)*Math.min(1,dt*8);
      if(seq.on){if(seq.play){seq.t+=dt;if(seq.t>=steps[seq.step].dur){if(seq.step<steps.length-1)setStep(seq.step+1);else{seq.play=false;updPlay();}}}}
      if(flight){flight.t+=dt/flight.d;const k=Math.min(1,flight.t),q=k<.5?2*k*k:1-(-2*k+2)**2/2,A=flight.a,B=flight.b;P.x=A.x+(B.x-A.x)*q;P.y=A.y+(B.y-A.y)*q;P.z=A.z+(B.z-A.z)*q;P.yaw=A.yaw+(B.yaw-A.yaw)*q;P.pitch=A.pitch+(B.pitch-A.pitch)*q;if(k>=1)flight=null;}
      camera.position.set(P.x,P.y+Math.sin(walkPh)*.05,P.z);camera.rotation.set(P.pitch,P.yaw,0);
      if(frame%8===0){if(!seq.on)showCard(nearest());const loc=cfg.region(P.x,P.z);if(loc!==lastLoc){$('#loc').textContent=loc;lastLoc=loc;}}
      drawMap();}
    for(const fl of flames)fl.m.scale.y=1+.2*Math.sin(t*14+fl.ph)+.08*Math.sin(t*31+fl.ph*2);
    if(hooks.update)hooks.update(dt,t);
    renderer.render(scene,camera);frame++;requestAnimationFrame(tick);}
  onResize();tick();
};
})();
