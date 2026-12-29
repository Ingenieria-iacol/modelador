/* ===== V44.3 · Cubo de vistas =====
   Cubo de acero en la esquina superior derecha del dibujo. Un clic lleva la vista a la cara, arista o esquina elegida:
   Planta, Frente, Derecha, Izquierda, Posterior y las 12 intermedias (4 isométricas). Arrastrarlo gira el dibujo.
   Es solo cámara: usa setView, como los botones ISO, Planta y Frente. No cambia el plano ni sale en capturas, PDF ni videos.
   La forma es un cubo de aristas biseladas: sus 26 caras son a la vez lo que se dibuja y las zonas donde se hace clic.
   Tema Entalpía: las aristas llevan los colores de calor del logotipo, del azul (abajo) al naranja (arriba).
   Se muestra u oculta con su botón de la barra inferior (HUDBAR131) y la elección queda guardada (iso_cubo). */
(function(root){
'use strict';
const cw=document.getElementById('cw');if(!cw||typeof setView!=='function'||typeof PM!=='function')return;
let ON=true;try{ON=localStorage.getItem('iso_cubo')!=='0';}catch(e){}
const css=document.createElement('style');css.textContent=`#cubo175{position:absolute;right:52px;top:var(--zt,10px);z-index:5;width:140px;user-select:none;-webkit-user-select:none;touch-action:none}
#cubo175[hidden],body.fs50 #cubo175{display:none}#cubo175 canvas{display:block;width:140px;height:140px;cursor:pointer;touch-action:none;background:none!important}
#cubo175 .b{display:flex;justify-content:center;gap:5px;margin-top:-6px;opacity:.55;transition:opacity .15s}#cubo175:hover .b,#cubo175 .b:focus-within{opacity:1}
#cubo175 .b button{width:28px;height:24px;padding:0;display:grid;place-items:center;background:#0d1826cc;border:1px solid #2b3a52;border-radius:7px;color:#b7c8de;cursor:pointer}#cubo175 .b button:hover{border-color:#ff9a3c;color:#fff}
@media(max-width:700px),(max-height:480px){#cubo175{width:104px;right:48px}#cubo175 canvas{width:104px;height:104px}}`;document.head.appendChild(css);
const box=document.createElement('div');box.id='cubo175';
const ic=d=>`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
box.innerHTML=`<canvas role="img" aria-label="Cubo de vistas: clic en una cara, arista o esquina para ver el dibujo desde ahí"></canvas><div class="b"><button type="button" data-r="-90" title="Girar la vista 90° a la izquierda">${ic('<path d="M4 9h11a5 5 0 0 1 0 10h-3M8 5 4 9l4 4"/>')}</button><button type="button" data-r="iso" title="Vista isométrica con todo el dibujo encuadrado">${ic('<path d="M3 11 12 4l9 7M6 9.500V20h12V9.500"/>')}</button><button type="button" data-r="90" title="Girar la vista 90° a la derecha">${ic('<path d="M20 9H9a5 5 0 0 0 0 10h3M16 5l4 4-4 4"/>')}</button></div>`;
cw.appendChild(box);const c=box.querySelector('canvas'),x=c.getContext('2d');

/* ───── geometría: 6 caras, 12 aristas y 8 esquinas ───── */
const K=.8,Z=[];/* K = media cara plana; el resto es bisel */
for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++){const D=[a,b,d],n=Math.abs(a)+Math.abs(b)+Math.abs(d);if(!n)continue;const L=Math.sqrt(n),N3=D.map(v=>v/L);let V3;
 if(n===1){const i=D.findIndex(v=>v),j=(i+1)%3,k=(i+2)%3;V3=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>{const v=[0,0,0];v[i]=D[i];v[j]=p*K;v[k]=q*K;return v;});}
 else if(n===2){const i=D.findIndex(v=>!v),[j,k]=[0,1,2].filter(z=>z!==i),m=(s,e)=>{const v=[0,0,0];v[i]=e*K;v[j]=D[j]*(s?1:K);v[k]=D[k]*(s?K:1);return v;};V3=[m(1,-1),m(1,1),m(0,1),m(0,-1)];}
 else V3=[0,1,2].map(i=>D.map((v,z)=>v*(z===i?1:K)));
 Z.push({D,N:N3,V:V3,n});}
const NOM={'0,1,0':'PLANTA','0,-1,0':'INFERIOR','0,0,1':'FRENTE','0,0,-1':'POSTERIOR','1,0,0':'DERECHA','-1,0,0':'IZQUIERDA'},LT={'0,0,1':'frente','0,0,-1':'posterior','1,0,0':'derecha','-1,0,0':'izquierda'};
const lados=D=>[[0,0,D[2]],[D[0],0,0]].filter(v=>v.some(Boolean)).map(v=>LT[v]);
/* nada se mira desde abajo: las zonas inferiores llevan a la vista de lado que les corresponde */
const vista=D=>{const y=Math.max(0,D[1]),h=Math.hypot(D[0],D[2]);if(!h)return D[1]>0?{y:0,p:Math.PI/2,t:'Planta'}:null;return{y:Math.atan2(D[0],D[2]),p:Math.atan2(y,h),t:h>1&&y?'Isométrica '+lados(D).join(' '):y?'Desde arriba, '+lados(D)[0]:h>1?'De esquina: '+lados(D).join(' '):lados(D)[0][0].toUpperCase()+lados(D)[0].slice(1)};};

/* ───── material: acero oscuro cepillado con el nombre grabado ───── */
let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
function cara(t){const W=256,q=document.createElement('canvas');q.width=q.height=W;const o=q.getContext('2d'),g=o.createLinearGradient(0,0,W,W);g.addColorStop(0,'#5b6d84');g.addColorStop(.48,'#40516a');g.addColorStop(.56,'#4c5f79');g.addColorStop(1,'#2f3e55');o.fillStyle=g;o.fillRect(0,0,W,W);
 for(let i=0;i<620;i++){const y=az()*W,a=az()*W,w=30+az()*190;o.fillStyle=az()<.5?`rgba(255,255,255,${.02+az()*.045})`:`rgba(0,0,0,${.03+az()*.06})`;o.fillRect(a-w/2,y,w,.7+az());}
 /* marco rebajado */o.lineWidth=5;o.strokeStyle='rgba(0,0,0,.42)';o.strokeRect(15,15,W-30,W-30);o.lineWidth=2;o.strokeStyle='rgba(255,255,255,.20)';o.strokeRect(19,19,W-38,W-38);
 let f=58;o.textAlign='center';o.textBaseline='middle';const fu=()=>o.font=`800 ${f}px Inter,"Segoe UI",Arial,sans-serif`;fu();while(o.measureText(t).width>W-46&&f>20){f--;fu();}
 o.fillStyle='rgba(0,0,0,.75)';o.fillText(t,W/2-1.5,W/2-2);o.fillStyle='rgba(255,255,255,.28)';o.fillText(t,W/2+1.5,W/2+2.5);o.fillStyle='#f3f8ff';o.fillText(t,W/2,W/2);return q;}
const TX={};const tex=k=>TX[k]||(TX[k]=cara(NOM[k]));
/* por dónde corre el texto en cada cara: esquina de inicio, hacia la derecha y hacia abajo */
const EJE={'0,1,0':[[-K,1,-K],[1,0,0],[0,0,1]],'0,-1,0':[[-K,-1,K],[1,0,0],[0,0,-1]],'0,0,1':[[-K,K,1],[1,0,0],[0,-1,0]],'0,0,-1':[[K,K,-1],[-1,0,0],[0,-1,0]],'1,0,0':[[1,K,K],[0,0,-1],[0,-1,0]],'-1,0,0':[[-1,K,-K],[0,0,1],[0,-1,0]]};
const CAL=[[-1,[38,92,190]],[-.2,[96,70,176]],[.35,[206,66,84]],[1,[240,146,62]]];/* calor: azul, violeta, rojo, naranja */
const calor=y=>{let i=0;while(i<CAL.length-2&&y>CAL[i+1][0])i++;const[a,p]=CAL[i],[b,q]=CAL[i+1],t=Math.min(1,Math.max(0,(y-a)/(b-a)));return p.map((v,k)=>v+(q[k]-v)*t);};
const rgb=(p,k,m=0)=>`rgb(${p.map(v=>Math.max(0,Math.min(255,Math.round((v+(70-v)*.18)*k+m)))).join()})`;

/* ───── dibujo ───── */
let U=0,S0=0,clave='',sobre=null,VIS=[];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],uni=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const LUZ=uni([-.42,.72,.62]),MED=uni([LUZ[0],LUZ[1],LUZ[2]+1]);
function base(){const m=PM(),r=uni([m[0],m[2],m[4]]),ab=[m[1],m[3],m[5]],u=uni(ab.map(v=>-v));return{r,u,v:uni([r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]])};}
function dibuja(fz){if(!ON||!box.clientWidth)return;const B=base(),dp=Math.min(3,root.devicePixelRatio||1),W=c.clientWidth;if(!W)return;const k=[...B.r,...B.u].map(v=>v.toFixed(4)).join()+'|'+W+dp+(sobre?sobre.D:'');if(!fz&&k===clave)return;clave=k;
 if(U!==W*dp){U=c.width=c.height=Math.round(W*dp);}S0=U/4.4;const c0=U/2,cy=U*.485,p=v=>[c0+dot(v,B.r)*S0,cy-dot(v,B.u)*S0];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,U,U);
 /* sombra y aro de apoyo sobre el piso, con el norte */
 const Y=-1.02,O=p([0,Y,0]),ex=p([1,Y,0]),ez=p([0,Y,1]);x.save();x.transform(ex[0]-O[0],ex[1]-O[1],ez[0]-O[0],ez[1]-O[1],O[0],O[1]);
 const plano=Math.abs((ex[0]-O[0])*(ez[1]-O[1])-(ex[1]-O[1])*(ez[0]-O[0]))/(S0*S0);
 if(plano>.02){let g=x.createRadialGradient(.12,.1,.7,.12,.1,1.75);g.addColorStop(0,'rgba(0,4,12,.75)');g.addColorStop(1,'rgba(0,4,12,0)');x.fillStyle=g;x.beginPath();x.arc(.12,.1,1.75,0,7);x.fill();
  x.lineWidth=.1;x.strokeStyle='rgba(20,32,50,.9)';x.beginPath();x.arc(0,0,1.66,0,7);x.stroke();x.lineWidth=.035;x.strokeStyle='rgba(120,160,210,.75)';x.beginPath();x.arc(0,0,1.70,0,7);x.stroke();
  x.lineWidth=.12;x.strokeStyle='#ff9a3c';x.beginPath();x.arc(0,0,1.66,-Math.PI/2-.13,-Math.PI/2+.13);x.stroke();}x.restore();
 VIS=Z.filter(z=>dot(z.N,B.v)>.02).map(z=>({z,q:z.V.map(p)}));
 for(const{z,q}of VIS){const nv=[dot(z.N,B.r),dot(z.N,B.u),dot(z.N,B.v)],df=Math.max(0,dot(nv,LUZ)),es=Math.pow(Math.max(0,dot(nv,MED)),z.n===1?26:14),luz=.60+.56*df,ruta=()=>{x.beginPath();q.forEach((a,i)=>i?x.lineTo(a[0],a[1]):x.moveTo(a[0],a[1]));x.closePath();},on=sobre===z;
  if(z.n===1){const[o,h,v]=EJE[z.D],a=p(o),b=p(o.map((w,i)=>w+h[i]*2*K)),d=p(o.map((w,i)=>w+v[i]*2*K));x.save();ruta();x.clip();x.transform((b[0]-a[0])/256,(b[1]-a[1])/256,(d[0]-a[0])/256,(d[1]-a[1])/256,a[0],a[1]);x.imageSmoothingQuality='high';x.drawImage(tex(z.D),0,0);x.restore();
   ruta();x.fillStyle=luz<1?`rgba(4,10,22,${((1-luz)*.95).toFixed(3)})`:`rgba(255,255,255,${((luz-1)*.5).toFixed(3)})`;x.fill();
   /* reflejo que cruza la cara */const g=x.createLinearGradient(q[0][0],q[0][1],q[2][0],q[2][1]);g.addColorStop(0,`rgba(255,255,255,${(.05+es*.30).toFixed(3)})`);g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.16)');ruta();x.fillStyle=g;x.fill();}
  else{const ys=z.V.map(v=>v[1]),lo=ys.indexOf(Math.min(...ys)),hi=ys.indexOf(Math.max(...ys)),k2=.5+.75*df,m=es*120;let f;if(z.D[1]===0){f=x.createLinearGradient(q[lo][0],q[lo][1],q[hi][0],q[hi][1]);for(let i=0;i<=6;i++)f.addColorStop(i/6,rgb(calor(-1+i/3),k2,m));}else f=rgb(calor(z.D[1]),k2,m);
   ruta();x.fillStyle=f;x.fill();x.lineJoin='round';x.lineWidth=Math.max(.6,dp*.6);x.strokeStyle=`rgba(255,255,255,${(.10+es*.45).toFixed(3)})`;x.stroke();}
  if(on){ruta();x.fillStyle=z.n===1?'rgba(255,154,60,.34)':'rgba(255,236,190,.85)';x.fill();x.lineWidth=1.6*dp;x.strokeStyle='#ffd9a8';x.stroke();}}
 /* norte: encima del aro, solo si el cubo no lo tapa */
 const n=p([0,Y,-1.94]);if(plano>.12&&!VIS.some(v=>dentro(n,v.q))){x.font=`700 ${10.5*dp}px Inter,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=3*dp;x.strokeStyle='rgba(5,10,18,.85)';x.strokeText('N',n[0],n[1]);x.fillStyle='#ffb36b';x.fillText('N',n[0],n[1]);}}
const dentro=(a,q)=>{let s=0;for(let i=0;i<q.length;i++){const b=q[i],d=q[(i+1)%q.length],k=(d[0]-b[0])*(a[1]-b[1])-(d[1]-b[1])*(a[0]-b[0]);if(k){if(s&&Math.sign(k)!==s)return false;s=Math.sign(k);}}return true;};
const zona=e=>{const r=c.getBoundingClientRect(),k=U/r.width;return zonaEn([(e.clientX-r.left)*k,(e.clientY-r.top)*k],e.pointerType);};
const zonaEn=(a,tp)=>{
 /* las aristas y esquinas son angostas: con dedo o cerca del borde se les da un poco de ventaja */
 let m=null,dm=(tp==='touch'?.24:.13)*S0;for(const v of VIS)if(v.z.n>1){if(dentro(a,v.q))return v.z;const o=v.q.reduce((s,b)=>[s[0]+b[0]/v.q.length,s[1]+b[1]/v.q.length],[0,0]),d=Math.hypot(a[0]-o[0],a[1]-o[1]);if(v.z.n===3&&d<dm){dm=d;m=v.z;}}
 if(m)return m;const f=VIS.find(v=>dentro(a,v.q));return f?f.z:null;};

/* ───── mover la vista ───── */
let anim=0;const fija=()=>{const l=document.querySelector('#v14hud [data-v14=lock]');if(!l||!l.checked)return false;try{bgToast('La vista está fijada 🔒. Desmarca «Fijar» en la barra inferior para cambiarla.');}catch(e){}return true;};
const TAU=Math.PI*2,quieto=()=>{try{if(spin)document.getElementById('brot').click();}catch(e){}};
function ir(y,p,fin){if(fija())return;quieto();const id=++anim,y0=yaw,p0=pit;let dy=((y-y0)%TAU+TAU)%TAU;if(dy>Math.PI)dy-=TAU;const ya=()=>{setView(((y%TAU)+TAU)%TAU,p);draw();if(fin)fin();};
 if(AXO.on||Math.abs(dy)+Math.abs(p-p0)<.002||root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return ya();
 const t0=performance.now(),T=280;(function f(){if(id!==anim)return;const t=Math.min(1,(performance.now()-t0)/T),k=t*t*(3-2*t);if(t>=1)return ya();setView(y0+dy*k,p0+(p-p0)*k);draw();requestAnimationFrame(f);})();}
const encuadra=()=>{try{document.getElementById('bfit').click();}catch(e){}};
box.querySelector('.b').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;if(b.dataset.r==='iso')return ir(Math.PI/4,.6155,encuadra);
 /* de 45 en 45 no se pierde el rumbo: se parte del múltiplo más cercano */const g=Math.PI/4;ir(Math.round(yaw/g)*g+(+b.dataset.r)*Math.PI/180,pit);});
let a0=null;const marca=z=>{if(z===sobre)return;sobre=z;const v=z&&vista(z.D);c.title=v?v.t:'Arrastra para girar el dibujo';c.style.cursor=v?'pointer':'grab';dibuja(true);};
c.addEventListener('pointerdown',e=>{if(e.button)return;e.stopPropagation();e.preventDefault();c.setPointerCapture(e.pointerId);a0={x:e.clientX,y:e.clientY,z:zona(e),mv:false};});
c.addEventListener('pointermove',e=>{if(!a0){marca(zona(e));return;}const dx=e.clientX-a0.x,dy=e.clientY-a0.y;if(!a0.mv){if(Math.hypot(dx,dy)<5)return;if(fija()){a0=null;return;}a0.mv=true;anim++;quieto();marca(null);c.style.cursor='grabbing';}
 a0.x=e.clientX;a0.y=e.clientY;setView(yaw-dx*.012,Math.min(Math.PI/2,Math.max(.14,pit+dy*.010)));draw();});
c.addEventListener('pointerup',e=>{const a=a0;a0=null;if(!a||a.mv)return;const v=a.z&&vista(a.z.D);if(v){ir(v.y,v.p);if(e.pointerType==='touch')marca(null);}});
c.addEventListener('pointercancel',()=>{a0=null;});c.addEventListener('pointerleave',()=>{if(!a0)marca(null);});
c.addEventListener('contextmenu',e=>e.preventDefault());box.addEventListener('dblclick',e=>e.stopPropagation());
const cv0=document.getElementById('cv');if(cv0)cv0.addEventListener('pointerdown',()=>{anim++;},true);/* si la persona toma el dibujo, la animación se detiene */

/* siempre a la izquierda de la barra de herramientas, que se corre cuando se abre el panel de propiedades */
const zb=document.getElementById('v14z');let dx=-1;function lugar(){if(!ON)return;const r=zb&&zb.offsetWidth?zb.getBoundingClientRect():null,d=r?Math.round(cw.getBoundingClientRect().right-r.left+10):10;if(d!==dx){dx=d;box.style.right=d+'px';}}
setInterval(()=>{if(!document.hidden)lugar();},600);
/* el mismo cubo para otra vista (visor de Psinapsis): se dibuja con ese giro, se copia y se repone. u,v de 0 a 1: zona tocada */
function otra(y,p,f){const a=yaw,b=pit,s=sobre;try{yaw=y;pit=p;sobre=null;dibuja(true);return f();}finally{yaw=a;pit=b;sobre=s;dibuja(true);}}
const API=root.CUBO175={error:null,copia:(q,y,p)=>{if(ON)otra(y,p,()=>{if(q.width!==U)q.width=q.height=U;const o=q.getContext('2d');o.clearRect(0,0,U,U);o.drawImage(c,0,0);});},toca:(u,v,y,p,tp)=>otra(y,p,()=>{const z=zonaEn([u*U,v*U],tp);return z&&vista(z.D);}),on:()=>ON,set(v){ON=!!v;try{localStorage.setItem('iso_cubo',ON?'1':'0');}catch(e){}box.hidden=!ON;dibuja(true);try{HUDBAR131.refresh();}catch(e){}},ir,vista,zonas:()=>VIS.map(v=>({D:v.z.D,q:v.q.map(a=>[a[0]*c.clientWidth/U,a[1]*c.clientWidth/U])}))};
box.hidden=!ON;const d0=draw;draw=function(){const r=d0.apply(this,arguments);if(ON&&!snapF&&!(window.SOFIA180&&SOFIA180.dentro))try{lugar();dibuja();}catch(e){API.error=e.message;}return r;};
addEventListener('resize',()=>dibuja(true));try{dibuja(true);HUDBAR131.refresh();}catch(e){API.error=e.message;}
})(window);
