/* ===== V44 · Revisión de choques entre tubos =====
   El dibujo realista respeta la posición de cada tubo, así que dos líneas trazadas por el mismo sitio se ven atravesadas.
   Este módulo las encuentra, las señala en el dibujo y dice cuánto falta separarlas. Solo avisa: no mueve ni guarda nada en el plano.
   · Rojo: los tubos se atraviesan, están uno encima del otro, o la punta de uno llega al otro sin empalme.
   · Ámbar: no se tocan, pero queda menos espacio libre que el mínimo elegido (se recuerda en este navegador).
   Compara tubo contra tubo con su diámetro exterior. No revisa accesorios, equipos ni muros. */
(function(root){
'use strict';
if(typeof S==='undefined'||typeof P!=='function'||typeof draw!=='function')return;
const $=id=>document.getElementById(id),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lee=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},pon=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let ON=lee('isoflux_choques','1')!=='0',MIN=+lee('isoflux_choques_min','0.025');if(!(MIN>=0&&MIN<=1))MIN=.025;

/* diámetro exterior (mm) por familia; si el diámetro no está en la tabla se usa el nominal */
const OD={ac:{'1/4':13.7,'3/8':17.1,'1/2':21.3,'3/4':26.7,'1':33.4,'1 1/4':42.2,'1 1/2':48.3,'2':60.3,'2 1/2':73,'3':88.9,'4':114.3,'5':141.3,'6':168.3,'8':219.1,'10':273},
 cu:{'1/2':15.9,'3/4':22.2,'1':28.6,'1 1/4':34.9,'1 1/2':41.3,'2':54,'2 1/2':66.7,'3':79.4,'4':104.8},
 pe:{'1/2':20,'3/4':25,'1':32,'1 1/4':40,'1 1/2':50,'2':63,'2 1/2':75,'3':90,'4':110,'6':160,'8':200}};
const radio=p=>(OD[/cobre/i.test(p.mat)?'cu':/^PE|polietileno/i.test(p.mat)?'pe':'ac'][p.dia]||dmm(p.dia))/2000;

const res=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],en=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t],lim=(x,a,b)=>Math.max(a,Math.min(b,x)),
 cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* puntos más cercanos entre dos tramos (s y t en metros desde el extremo «a» de cada uno). En paralelos, el centro de la parte que comparten */
function cerca(A,B){const w=res(A.o,B.o),c=dot(A.d,B.d),da=dot(A.d,w),db=dot(B.d,w),D=1-c*c;let s,t,par=0;
 if(D<1e-4){const p0=-da,p1=p0+c*B.l,lo=Math.max(0,Math.min(p0,p1)),hi=Math.min(A.l,Math.max(p0,p1));if(hi>lo)par=hi-lo;s=lim((lo+hi)/2,0,A.l);t=lim(dot(res(en(A.o,A.d,s),B.o),B.d),0,B.l);s=lim(dot(res(en(B.o,B.d,t),A.o),A.d),0,A.l);}
 else{s=lim((c*db-da)/D,0,A.l);t=db+c*s;if(t<0||t>B.l){t=lim(t,0,B.l);s=lim(c*t-da,0,A.l);}}
 const pa=en(A.o,A.d,s),pb=en(B.o,B.d,t),v=res(pb,pa);return{s,t,pa,pb,v,d:Math.hypot(...v),par};}

function revisar(){const T=[],G=new Map(),V1=new Map(),R=[];
 for(const p of S.pipes){const a=N(p.a),b=N(p.b);if(!a||!b||(root.CAPOFF&&CAPOFF(p)))continue;const o=[a.x,a.y,a.z],v=res([b.x,b.y,b.z],o),l=Math.hypot(...v);if(!(l>1e-4))continue;
  const e={p,o,d:v.map(x=>x/l),l,r:radio(p),i:T.length};T.push(e);for(const n of[p.a,p.b]){if(!V1.has(n))V1.set(n,[]);V1.get(n).push(e);}}
 if(T.length<2)return R;
 /* rejilla: cada tramo se anota en las celdas por las que pasa y solo se compara con sus vecinos */
 const rm=Math.max(...T.map(e=>e.r)),C=Math.max(.5,2*rm+MIN),vis=new Set(),cel=(x,y,z)=>x+','+y+','+z;
 /* largo del recorrido por la propia red entre dos puntos, hasta un tope: las piezas de un mismo acople quedan juntas y no son choque */
 const camino=(A,s,B,t,tope)=>{const D=new Map([[A.p.a,s],[A.p.b,A.l-s]]),Q=[A.p.a,A.p.b];while(Q.length){const n=Q.shift(),d=D.get(n);if(d>tope)continue;if(n===B.p.a&&d+t<=tope)return true;if(n===B.p.b&&d+B.l-t<=tope)return true;for(const e of V1.get(n)||[]){const m=e.p.a===n?e.p.b:e.p.a,k=d+e.l;if(k<=tope&&!(D.get(m)<=k)){D.set(m,k);Q.push(m);}}}return false;};
 const libre=(e,s,r)=>{const n=s<=r?e.p.a:s>=e.l-r?e.p.b:null;return n!=null&&V1.get(n).length===1;};
 const par=(A,B)=>{const comun=[A.p.a,A.p.b].filter(n=>n===B.p.a||n===B.p.b);
  if(comun.length===1){const u=A.p.a===comun[0]?A.d:A.d.map(x=>-x),w=B.p.a===comun[0]?B.d:B.d.map(x=>-x);if(dot(u,w)<.9995)return;}
  const q=cerca(A,B),rr=A.r+B.r,h=q.d-rr;if(h>=MIN-1e-6)return;let k=h<-5e-4?'choque':'cerca';
  if(comun.length||(k==='choque'&&q.par>rr&&q.d<rr*.5))k='encima';
  else{if(camino(A,q.s,B,q.t,3*rr+MIN))return;if(k==='choque'&&(libre(A,q.s,B.r)||libre(B,q.t,A.r)))k='sinunir';}
  let n=q.v;if(q.d<1e-3)n=cruz(A.d,B.d);const m=Math.hypot(...n);
  R.push({a:A.p,b:B.p,k,h,falta:MIN-h,x:q.pa.map((x,i)=>(x+q.pb[i])/2),s:q.s,t:q.t,A,B,par:q.par,dir:m>1e-6?Math.abs(n[1])/m:null});};
 for(const e of T){const n=Math.max(1,Math.ceil(e.l/(C*.5))),mias=new Set();for(let i=0;i<=n;i++){const q=en(e.o,e.d,e.l*i/n).map(x=>Math.floor(x/C));for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)mias.add(cel(q[0]+a,q[1]+b,q[2]+c));}
  for(const k of mias){const L=G.get(k);if(!L)continue;for(const f of L){const id=f.i*T.length+e.i;if(!vis.has(id)){vis.add(id);par(f,e);}}}
  for(let i=0;i<=n;i++){const q=en(e.o,e.d,e.l*i/n).map(x=>Math.floor(x/C)),k=cel(...q);const L=G.get(k);if(!L)G.set(k,[e]);else if(L[L.length-1]!==e)L.push(e);}}
 /* un cruce justo sobre la unión de dos tramos sale dos veces: queda el más grave */
 const O={encima:0,choque:1,sinunir:2,cerca:3},F=[];R.sort((a,b)=>O[a.k]-O[b.k]||a.h-b.h);
 const une=(p,q)=>p===q||p.a===q.a||p.a===q.b||p.b===q.a||p.b===q.b,mismo=(f,r)=>(f.a===r.a&&une(f.b,r.b))||(f.a===r.b&&une(f.b,r.a))||(f.b===r.a&&une(f.a,r.b))||(f.b===r.b&&une(f.a,r.a));
 for(const r of R){const dup=F.some(f=>mismo(f,r)&&Math.hypot(...res(f.x,r.x))<r.A.r+r.B.r+MIN);if(!dup)F.push(r);}
 return F;}

/* solo se vuelve a revisar cuando cambia algo que influye */
let firma='',CH=[],SELC=null,ms_=0;
function huella(){let h=0,k=0;const f=x=>{h=(Math.imul(h,31)+Math.round(x*1e4))|0;k=(Math.imul(k^Math.round(x*1e4),16777619)+1)|0;},tx=t=>{t=String(t);for(let i=0;i<t.length;i++)f(t.charCodeAt(i));};
 for(const p of S.pipes){const a=N(p.a),b=N(p.b);if(!a||!b)continue;f(a.x);f(a.y);f(a.z);f(b.x);f(b.y);f(b.z);tx(p.id);tx(p.a);tx(p.b);tx(p.dia);tx(p.mat);f(root.CAPOFF&&CAPOFF(p)?1:0);}
 return S.pipes.length+'|'+h+'|'+k+'|'+MIN;}
function ver(){const f=huella();if(f!==firma){firma=f;const t=performance.now();CH=revisar();ms_=performance.now()-t;if(SELC)SELC=CH.find(c=>c.a.id===SELC.a.id&&c.b.id===SELC.b.id)||null;tablero();}return CH;}

const COL=c=>c.k==='cerca'?'#ffb020':'#ff3b3b',cm=v=>Math.max(1,Math.ceil(v*100-1e-6)),n1=v=>(Math.round(v*1000)/10).toLocaleString('es-CO');
const TIT={choque:'Se atraviesan',encima:'Uno encima del otro',sinunir:'Se tocan sin empalme',cerca:'Muy cerca'};
const haciaD=c=>c.dir==null?'':c.dir>.9?' en altura':c.dir<.1?' en horizontal':'';
const consejo=c=>c.k==='encima'?'Borra el tubo repetido o separa sus ejes '+cm(c.A.r+c.B.r+MIN)+' cm':c.k==='sinunir'?'Empálmalos, o sepáralos '+cm(c.falta)+' cm':(c.k==='cerca'?'Quedan '+n1(Math.max(0,c.h))+' cm libres: sepáralos ':'Sepáralos ')+cm(c.falta)+' cm'+(c.k==='cerca'?' más':'')+haciaD(c);
const nom=p=>(p.tag||p.id)+' Ø'+p.dia+'"';

function marcas(){for(const c of CH){const col=COL(c),q=P(...c.x);
  if(q[0]<-200||q[1]<-200||q[0]>cv.width+200||q[1]>cv.height+200)continue;
  ctx.lineCap='round';ctx.strokeStyle=col;
  for(const[e,s]of[[c.A,c.s],[c.B,c.t]]){const m=Math.max(c.par/2,(c.A.r+c.B.r)*2.2),a=P(...en(e.o,e.d,Math.max(0,s-m))),b=P(...en(e.o,e.d,Math.min(e.l,s+m)));ctx.globalAlpha=.42;ctx.lineWidth=Math.max(3,pw(e.p)+4);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
  const r=Math.max(9,(pw(c.a)+pw(c.b))*.62);ctx.globalAlpha=1;ctx.lineWidth=c===SELC?3.5:2;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.stroke();
  if(c===SELC){const t=TIT[c.k]+' · '+consejo(c);ctx.font='600 12px Inter,Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';const w=ctx.measureText(t).width+18,x=lim(q[0]+r+10,6,Math.max(6,cv.width-w-6)),y=Math.max(20,q[1]-r-16);ctx.fillStyle='rgba(20,10,14,.94)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y-12,w,24,6);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(t,x+9,y+.5);}}}
/* en capturas, PDF y videos no se marcan */
{const d0=draw;let niv=0;draw=function(){if(niv)return d0.apply(this,arguments);niv=1;let r;try{r=d0.apply(this,arguments);}finally{niv=0;}
 if(ON&&!(typeof snapF!=='undefined'&&snapF)&&!root.REC){ctx.save();try{ver();ctx.setTransform(1,0,0,1,0,0);ctx.setLineDash([]);marcas();}catch(e){API.error=e.message;}finally{ctx.restore();}}
 return r;};}

function irA(c){SELC=c;const od=(c.A.r+c.B.r);V.s=lim(Math.max(V.s,34/od),40,900);const q=P(...c.x);V.ox+=cv.width/2-q[0];V.oy+=cv.height/2-q[1];try{setMs([{k:'p',id:c.a.id},{k:'p',id:c.b.id}]);panel();}catch(e){}draw();tablero();}

const css=document.createElement('style');css.textContent=`#ch172{position:absolute;left:12px;top:132px;z-index:29;width:max-content;max-width:min(330px,calc(100% - 24px));font:12px/1.4 Inter,system-ui,Arial;color:#eaf3ff}
#ch172[hidden]{display:none}#ch172>button{background:#2a1216;color:#ffd9d9;border:1px solid #ff3b3b;border-radius:9px;padding:6px 10px;font:600 12px Inter,system-ui,Arial;cursor:pointer}
#ch172.am>button{background:#2a2010;color:#ffe6b8;border-color:#ffb020}
#ch172 .c{margin-top:6px;width:310px;max-width:100%;background:#111b2a;border:1px solid #2a3648;border-radius:10px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.45)}#ch172 .c[hidden]{display:none}
#ch172 label{display:flex;gap:6px;align-items:center;margin-bottom:8px}#ch172 input{width:62px}
#ch172 .l{max-height:min(300px,38vh);overflow:auto;display:grid;gap:5px}
#ch172 .l button{display:block;width:100%;text-align:left;background:#182538;color:#eaf3ff;border:1px solid #2a3648;border-left:4px solid var(--k);border-radius:7px;padding:6px 8px;cursor:pointer;font:12px/1.4 Inter,system-ui,Arial;white-space:normal}
#ch172 .l button.on{border-color:#8fe0ff;border-left-color:var(--k)}#ch172 .l span{display:block;opacity:.85}#ch172 p{margin:8px 0 0;opacity:.75;font-size:11px}`;document.head.appendChild(css);
const box=document.createElement('div');box.id='ch172';box.hidden=true;box.innerHTML='<button type="button" aria-expanded="false"></button><div class="c" hidden><label>Espacio libre mínimo entre tubos <input type="number" min="0" max="100" step="0.5"> cm</label><div class="l"></div><p>Haz clic en un caso para verlo en el dibujo. Se revisan los tubos; no los accesorios, equipos ni muros.</p></div>';
const bt=box.firstChild,cu=box.lastChild,li=cu.querySelector('.l'),inp=cu.querySelector('input');let ABI=false;
['pointerdown','mousedown','wheel','dblclick','touchstart'].forEach(k=>box.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
box.addEventListener('keydown',e=>e.stopPropagation());
bt.onclick=()=>{ABI=!ABI;tablero();};
inp.value=+(MIN*100).toFixed(1);inp.onchange=()=>{const v=parseFloat(inp.value);if(v>=0&&v<=100){MIN=v/100;pon('isoflux_choques_min',MIN);draw();}inp.value=+(MIN*100).toFixed(1);};
li.onclick=e=>{const b=e.target.closest('button');if(b&&CH[+b.dataset.i])irA(CH[+b.dataset.i]);};
($('cw')||document.body).appendChild(box);
function tablero(){const g=CH.filter(c=>c.k!=='cerca').length,k=CH.length-g;box.hidden=!ON||(!CH.length&&!ABI);if(box.hidden)return;
 box.classList.toggle('am',!g);bt.textContent=(CH.length?'⚠ ':'✓ ')+([g?g+(g>1?' choques de tubos':' choque de tubos'):'',k?k+(k>1?' cruces muy cercanos':' cruce muy cercano'):''].filter(Boolean).join(' · ')||'Sin choques entre tubos')+(ABI?' ▴':' ▾');
 bt.setAttribute('aria-expanded',ABI);cu.hidden=!ABI;if(!ABI)return;
 li.innerHTML=CH.slice(0,200).map((c,i)=>`<button type="button" data-i="${i}" class="${c===SELC?'on':''}" style="--k:${COL(c)}"><b>${TIT[c.k]}</b><span>${E(nom(c.a))} con ${E(nom(c.b))}</span><span>${E(consejo(c))}</span></button>`).join('')+(CH.length>200?`<span>Y ${CH.length-200} más.</span>`:'');}
const alternar=v=>{ON=v==null?!ON:!!v;pon('isoflux_choques',ON?'1':'0');const b=$('b3ch');if(b)b.classList.toggle('on',ON);if(!ON)SELC=null;draw();tablero();if(ON&&!CH.length)try{toast('Sin choques entre tubos.');}catch(e){}return ON;};
{const a=$('b3et')||$('bk');if(a){const b=document.createElement('button');b.id='b3ch';b.textContent='Choques de tubos';b.title='Señala los tubos que se atraviesan o quedan muy cerca, y dice cuánto separarlos';b.classList.toggle('on',ON);b.onclick=()=>alternar();a.after(b);}}
const API=root.CHOQUES={error:null,alternar,lista:()=>ver(),irA:i=>CH[i]&&irA(CH[i]),consejo,ms:()=>ms_};
try{const v=(root.ISO_VER||[]).find(x=>x.v==='44');if(v)v.c.push('Revisión de choques: señala los tubos que se atraviesan, están uno encima del otro o quedan muy cerca, y dice cuánto separarlos. Se apaga en Vista, con «Choques de tubos».');}catch(e){}
try{draw();}catch(e){API.error=e.message;}
})(window);
