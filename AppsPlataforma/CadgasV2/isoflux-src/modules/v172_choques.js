/* ===== V44 · Avisos del dibujo en Psinapsis: choques entre tubos, extremos abiertos y piso =====
   El dibujo realista respeta la posición de cada tubo, así que dos líneas trazadas por el mismo sitio se ven atravesadas.
   Este módulo las encuentra y dice cuánto falta separarlas. Solo avisa: no mueve ni guarda nada en el plano.
   Los avisos viven en Psinapsis (🧠), no sobre el lienzo: el botón lleva un contador, la lista está en «Avisos del dibujo» y se puede
   preguntar por ellos. En el dibujo se marca solo el caso elegido, o todos si se enciende Cálculo › «Choques de tubos».
   · Rojo: los tubos se atraviesan, están uno encima del otro, o la punta de uno llega al otro sin empalme.
   · Ámbar: no se tocan, pero queda menos espacio libre que el mínimo elegido (se recuerda en este navegador).
   Compara tubo contra tubo con su diámetro exterior. No revisa accesorios, equipos ni muros. */
(function(root){
'use strict';
if(typeof S==='undefined'||typeof P!=='function'||typeof draw!=='function')return;
const $=id=>document.getElementById(id),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lee=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},pon=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let VER=lee('isoflux_choques_ver','0')==='1',MIN=+lee('isoflux_choques_min','0.025');if(!(MIN>=0&&MIN<=1))MIN=.025;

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
function ver(){const f=huella();if(f!==firma){firma=f;const t=performance.now();CH=revisar();ms_=performance.now()-t;if(SELC)SELC=CH.find(c=>c.a.id===SELC.a.id&&c.b.id===SELC.b.id)||null;}return CH;}

const COL=c=>c.k==='cerca'?'#ffb020':'#ff3b3b',cm=v=>Math.max(1,Math.ceil(v*100-1e-6)),n1=v=>(Math.round(v*1000)/10).toLocaleString('es-CO');
const TIT={choque:'Se atraviesan',encima:'Uno encima del otro',sinunir:'Se tocan sin empalme',cerca:'Muy cerca'};
const haciaD=c=>c.dir==null?'':c.dir>.9?' en altura':c.dir<.1?' en horizontal':'';
const consejo=c=>c.k==='encima'?'Borre el tubo repetido o separe sus ejes '+cm(c.A.r+c.B.r+MIN)+' cm':c.k==='sinunir'?'Empálmelos, o sepárelos '+cm(c.falta)+' cm':(c.k==='cerca'?'Quedan '+n1(Math.max(0,c.h))+' cm libres: sepárelos ':'Sepárelos ')+cm(c.falta)+' cm'+(c.k==='cerca'?' más':'')+haciaD(c);
const nom=p=>(p.tag||p.id)+' Ø'+p.dia+'"';

const sel_=c=>isS('p',c.a.id)||isS('p',c.b.id);
function marcas(){if(SELC&&!sel_(SELC)){SELC=null;tablero();}/* al elegir otra cosa se quita la marca */
 for(const c of VER?CH:SELC?[SELC]:[]){const col=COL(c),q=P(...c.x);
  if(q[0]<-200||q[1]<-200||q[0]>cv.width+200||q[1]>cv.height+200)continue;
  ctx.lineCap='round';ctx.strokeStyle=col;
  for(const[e,s]of[[c.A,c.s],[c.B,c.t]]){const m=Math.max(c.par/2,(c.A.r+c.B.r)*2.2),a=P(...en(e.o,e.d,Math.max(0,s-m))),b=P(...en(e.o,e.d,Math.min(e.l,s+m)));ctx.globalAlpha=.42;ctx.lineWidth=Math.max(3,pw(e.p)+4);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
  const r=Math.max(9,(pw(c.a)+pw(c.b))*.62);ctx.globalAlpha=1;ctx.lineWidth=c===SELC?3.5:2;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.stroke();
  if(c===SELC){const t=TIT[c.k]+' · '+consejo(c);ctx.font='600 12px Inter,Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';const w=ctx.measureText(t).width+18,x=lim(q[0]+r+10,6,Math.max(6,cv.width-w-6)),y=Math.max(20,q[1]-r-16);ctx.fillStyle='rgba(20,10,14,.94)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y-12,w,24,6);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(t,x+9,y+.5);}}}
/* la revisión corre aparte del dibujo, como mucho cada 0,4 s y nunca mientras se arrastra, para no frenar planos grandes */
let reloj=0,puls=false;for(const[k,v]of[['pointerdown',true],['pointerup',false],['pointercancel',false],['blur',false]])root.addEventListener(k,()=>{puls=v;},true);
const luego=()=>{if(!reloj)reloj=setTimeout(function f(){if(puls){reloj=setTimeout(f,300);return;}reloj=0;try{const a=firma,h=fugas();ver();if(a!==firma||h){avisos();if(a!==firma&&(VER||SELC))draw();}}catch(e){API.error=e.message;}},400);};
/* en capturas, PDF y videos no se marcan */
{const d0=draw;let niv=0;draw=function(){if(niv)return d0.apply(this,arguments);niv=1;let r;try{r=d0.apply(this,arguments);}finally{niv=0;}
 if(!(typeof snapF!=='undefined'&&snapF)){luego();if((VER||SELC)&&!root.REC){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.setLineDash([]);marcas();}catch(e){API.error=e.message;}finally{ctx.restore();}}}
 return r;};}

/* lleva al sitio, en la parte del lienzo que la ventana de Psinapsis deja libre */
function centroX(){let x=cv.width/2;try{const w=document.querySelector('#ps79.open .win'),k=cv.getBoundingClientRect(),r=w&&w.getBoundingClientRect(),e=cv.width/k.width;if(r&&r.width&&r.left-k.left>260)x=Math.min(x,(r.left-k.left)*e/2);}catch(e){}return x;}
function irA(c){SELC=c;V.s=lim(Math.max(V.s,34/(c.A.r+c.B.r)),40,900);const x=centroX();
 const q=P(...c.x);V.ox+=x-q[0];V.oy+=cv.height/2-q[1];/* se seleccionan sin abrir el panel de propiedades */ms=[{k:'p',id:c.a.id},{k:'p',id:c.b.id}];sel=null;draw();tablero();}

/* ───── dentro de Psinapsis ───── */
const css=document.createElement('style');css.textContent=`#bps79{position:relative}#bps79 .n172{position:absolute;right:-5px;top:-6px;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:#e5343a;color:#fff;font:700 10px/16px Inter,system-ui,Arial;text-align:center;pointer-events:none}#bps79 .n172.am{background:#ffb020;color:#231803}
#av172{flex:none;border-bottom:1px solid var(--bd,#2a3648);font:12px/1.4 Inter,system-ui,Arial;color:#eaf3ff}#av172[hidden]{display:none}
#av172 summary{cursor:pointer;padding:8px 12px;font-weight:600}#av172 .c{padding:0 12px 10px}
#av172 label{display:flex;gap:6px;align-items:center;margin:0 0 8px;font-size:12px}#av172 input{width:62px}
#av172 .l{max-height:min(210px,24vh);overflow:auto;display:grid;gap:5px}
#av172 .l button{display:block;width:100%;text-align:left;background:#182538;color:#eaf3ff;border:1px solid #2a3648;border-left:4px solid var(--k);border-radius:7px;padding:6px 8px;cursor:pointer;font:12px/1.4 Inter,system-ui,Arial;white-space:normal}
#av172 .l button.on{background:#21406a;border-color:#8fe0ff;border-left-color:var(--k)}#av172 .l span{display:block;opacity:.85}#av172 p{margin:8px 0 0;opacity:.8;font-size:11.5px}#av172 .v{margin-top:8px}#av172 .f{margin-top:10px;padding:8px;border:1px solid #8a641f;border-radius:8px;background:#2a2010}#av172 .f[hidden]{display:none}#av172 .f b{color:#ffd480}#av172 .k{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0;max-height:88px;overflow:auto}#av172 .k button{padding:2px 8px;font-size:11.5px;width:auto}#av172 .f label{margin:0;font-size:11.5px}#av172 .f input{width:auto}`;document.head.appendChild(css);
const box=document.createElement('details');box.id='av172';box.hidden=true;box.innerHTML='<summary></summary><div class="c"><div class="q"><label>Espacio libre mínimo entre tubos <input type="number" min="0" max="100" step="0.5"> cm</label><div class="l"></div><button type="button" class="v"></button><p>Haga clic en un caso para verlo en el dibujo. Se revisan los tubos; no los accesorios, equipos ni muros.</p></div><div class="f"><b></b><div class="k"></div><label><input type="checkbox"> No sumar estas fugas al cálculo durante el dibujo</label></div><div class="f e"><b></b><div class="l"></div><button type="button" class="v">🔎 Revisar conexiones</button></div><p class="t"></p></div>';
const fg=box.querySelector('.f'),fe=box.querySelector('.e'),li=box.querySelector('.l'),inp=box.querySelector('input'),bv=box.querySelector('.v');
box.addEventListener('keydown',e=>e.stopPropagation());box.addEventListener('toggle',()=>tablero());
inp.value=+(MIN*100).toFixed(1);inp.onchange=()=>{const v=parseFloat(inp.value);if(v>=0&&v<=100){MIN=v/100;pon('isoflux_choques_min',MIN);ver();avisos();draw();}inp.value=+(MIN*100).toFixed(1);};
li.onclick=e=>{const b=e.target.closest('button');if(b&&CH[+b.dataset.i])irA(CH[+b.dataset.i]);};bv.onclick=()=>alternar();
/* extremos por los que el gas saldría sin control: la detección y el caudal son los de FUGAS (V33.13) */
let AB=[],firAB='';
function fugas(){let L=[];try{L=root.FUGAS?FUGAS.servidos():[];}catch(e){}const h=L.map(x=>x.id+':'+x.tag+':'+Math.round((x.q||0)*10)).join()+'|'+!!root.OPENQ_OFF;AB=L;const c=h!==firAB;firAB=h;return c;}
const nAb=()=>AB.length+(AB.length>1?' extremos abiertos sin taponar':' extremo abierto sin taponar'),qAb=()=>{const q=AB.reduce((a,x)=>a+(x.q||0),0);return root.OPENQ_OFF?'no se suman al cálculo':q>0?'fuga estimada ≈ '+q.toLocaleString('es-CO',{maximumFractionDigits:1})+' m³/h, sumada al cálculo':'';};
function irAb(id,tipo){const n=N(id);if(!n)return;try{V26buscar.ir({k:'n',id,tag:n.tag||id,tipo:tipo||'extremo abierto'});}catch(e){sel={k:'n',id};ms=[];}V.ox+=centroX()-cv.width/2;draw();}
fg.onclick=e=>{const b=e.target.closest('[data-n]');if(b)irAb(b.dataset.n);};fg.querySelector('input').onchange=e=>{try{FUGAS.sinSumar(e.target.checked);}catch(x){API.error=x.message;}fugas();avisos();};
/* conexiones eléctricas y de telemetría: la revisión es la de ELEC90; aquí solo se informa */
let EL=[],firEL='';
const altas=()=>EL.filter(x=>x.sev==='alta').length,
 nEl=()=>{const n=altas();return n?n+(n>1?' conexiones eléctricas o de telemetría con error':' conexión eléctrica o de telemetría con error'):'';};
/* un cable o equipo eléctrico abre su propia ficha: se corre junto con la vista para no tapar la lista */
function irEl(r){ELEC90.ir(r);const d=centroX()-cv.width/2,f=$('ed90');V.ox+=d;if(f){const c=f.getBoundingClientRect(),k=cv.getBoundingClientRect().width/cv.width;f.style.left=Math.max(8,c.left+d*k-c.width/2)+'px';}draw();}
fe.onclick=e=>{const b=e.target.closest('[data-e]');if(b){const x=EL[+b.dataset.e],r=x&&x.el&&x.el[0];if(r)r.k==='n'?irAb(r.id,'conexión por revisar'):irEl(r);}else if(e.target.closest('.v'))ELEC90.revisarUI();};
const cuenta=()=>{const g=CH.filter(c=>c.k!=='cerca').length;return[g,CH.length-g];},
 frase=()=>{const[g,k]=cuenta();return[g?g+(g>1?' choques de tubos':' choque de tubos'):'',k?k+(k>1?' cruces muy cercanos':' cruce muy cercano'):''].filter(Boolean).join(' · ');},
 propios=()=>[AB.length?nAb():'',frase()].filter(Boolean).join(' · '),
 todo=()=>[AB.length?nAb():'',nEl(),frase(),API.mas?API.mas():''/* v174 */].filter(Boolean).join(' · ');
const piso=()=>{let y=0;try{y=PISO();}catch(e){}const b=S.pipes.filter(p=>{const a=N(p.a),c=N(p.b);return a&&c&&Math.max(a.y,c.y)<y-.02;}).length;return{y,b,t:'Piso a '+y.toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})+' m · '+(b?b+(b>1?' tramos enterrados':' tramo enterrado'):'ningún tramo enterrado')};};
function avisos(){const[g,k]=cuenta(),b=$('bps79');if(b){let n=b.querySelector('.n172');const T=CH.length+AB.length+altas();if(!T){if(n)n.remove();}else{if(!n){n=document.createElement('span');n.className='n172';b.appendChild(n);}n.textContent=T>99?'99+':T;n.classList.toggle('am',!g&&!AB.length&&!altas());}
  b.title='🧠 Psinapsis · pregúntale al dibujo'+(todo()?'\n⚠ '+todo():'');}tablero();}
function tablero(){box.hidden=!S.nodes.length;if(box.hidden)return;box.firstChild.textContent=todo()?'⚠ '+todo():'✓ Avisos del dibujo: sin pendientes';if(!box.open)return;
 fg.hidden=!AB.length&&!root.OPENQ_OFF;if(!fg.hidden){fg.querySelector('b').textContent=AB.length?'⚠ '+nAb()+(qAb()?' · '+qAb():''):'Sin extremos abiertos';fg.querySelector('.k').innerHTML=AB.slice(0,200).map(x=>`<button type="button" data-n="${E(x.id)}" title="Ir al extremo">${E(x.tag)}</button>`).join('')+(AB.length>200?` y ${AB.length-200} más`:'');fg.querySelector('input').checked=!!root.OPENQ_OFF;}
 fe.hidden=!EL.length;if(EL.length){fe.querySelector('b').textContent=nEl()?'⚠ '+nEl():'Conexiones eléctricas y de telemetría por completar';fe.querySelector('.l').innerHTML=EL.slice(0,100).map((x,i)=>`<button type="button" data-e="${i}" style="--k:${{alta:'#ff4d4d',media:'#ffb020'}[x.sev]||'#4aa3ff'}"><b>${E(x.t)}</b><span>${E(x.sug)}</span></button>`).join('')+(EL.length>100?`<span>Y ${EL.length-100} más.</span>`:'');}
 box.querySelector('.t').textContent='🟫 '+piso().t;box.querySelector('p').hidden=li.hidden=bv.hidden=!CH.length;
 bv.textContent=VER?'Quitar las marcas del dibujo':'Marcar todos en el dibujo';
 li.innerHTML=CH.slice(0,200).map((c,i)=>`<button type="button" data-i="${i}" class="${c===SELC?'on':''}" style="--k:${COL(c)}"><b>${TIT[c.k]}</b><span>${E(nom(c.a))} con ${E(nom(c.b))}</span><span>${E(consejo(c))}</span></button>`).join('')+(CH.length>200?`<span>Y ${CH.length-200} más.</span>`:'');}
const alternar=v=>{VER=v==null?!VER:!!v;pon('isoflux_choques_ver',VER?'1':'0');const b=$('b3ch');if(b)b.classList.toggle('on',VER);ver();avisos();draw();if(VER&&!CH.length)try{toast('Sin choques entre tubos.');}catch(e){}return VER;};
{const a=$('b3et')||$('bk');if(a){const b=document.createElement('button');b.id='b3ch';b.textContent='Choques de tubos';b.title='Marca en el dibujo todos los tubos que se atraviesan o quedan muy cerca. La lista está en Psinapsis (🧠)';b.classList.toggle('on',VER);b.onclick=()=>alternar();a.after(b);}}
const abrirLista=()=>{box.open=true;tablero();};
{const m=$('ps79m'),Q=root.PS79;if(m)m.before(box);
 if(Q&&Q.regla){const li_=c=>`<li>${c.k==='cerca'?'🟠':'🔴'} <b>${TIT[c.k]}</b>: ${E(nom(c.a))} con ${E(nom(c.b))}<br><span class="u79">→ ${E(consejo(c))}</span></li>`;
  const resp=()=>{ver();avisos();if(!CH.length)return{s:'revision_ok',h:'<p class="ok">Revisé todos los tubos y ninguno se atraviesa ni queda a menos de '+n1(MIN)+' cm de otro.</p>'};
   return{s:'choques',h:`<p>Encontré <b>${frase()}</b>. ${CH.length>5?'Los más graves:':''}</p><ul>${CH.slice(0,5).map(li_).join('')}</ul><p class="u79">Lo mido entre tubos, por su diámetro exterior; no incluye accesorios, equipos ni muros.</p>`,a:[Q.btn('📍 Ir al primero',()=>CH[0]&&irA(CH[0])),Q.btn('📋 Ver la lista completa',abrirLista),Q.btn('Marcar todos en el dibujo',()=>alternar(true))]};};
  Q.regla('choques',/(choque|choca|atravies|se cruza|cruce|interferencia|superpuest|encima|colision|muy cerca)/,resp,1.28/* por debajo de «normas» (1,3) */);
  Q.regla('piso',/(enterrad|bajo el piso|nivel del piso|cota del piso|bajo tierra|terreno)/,()=>({h:`<p>${E(piso().t)}.</p><p class="u79">Se ajusta en Edición ▸ Piso / terreno.</p>`}),1.1);
  const respAb=()=>{fugas();avisos();if(!AB.length)return{s:'revision_ok',h:'<p class="ok">No hay extremos abiertos: todas las puntas a las que llega el gas están tapadas o terminan en un equipo.</p>'};
   return{s:'revision',h:`<p>Hay <b>${nAb()}</b>: por ahí el gas saldría sin control${qAb()?' ('+qAb()+')':''}.</p><p>${AB.slice(0,12).map(x=>E(x.tag)).join(' · ')}${AB.length>12?` y ${AB.length-12} más`:''}</p><p class="u79">Instale un tapón, una brida ciega o el equipo correspondiente en cada extremo.</p>`,a:[Q.btn('📍 Ir al primero',()=>AB[0]&&irAb(AB[0].id)),Q.btn('📋 Ver todos',abrirLista)]};};
  Q.regla('abiertos',/(extremos? abiert|puntas? abiert|sin tapon|sin tapar|fuga|escap)/,respAb,1.28);
  if(root.FUGAS&&FUGAS.sinSumar){FUGAS.enPsinapsis=true;FUGAS.scan();}
  if(root.ELEC90&&ELEC90.ir){ELEC90.enPsinapsis=true;ELEC90.alRevisar=L=>{EL=L;const h=JSON.stringify(L.map(x=>[x.sev,x.t,x.el]));if(h!==firEL){firEL=h;avisos();}};}
  /* «¿qué debo mejorar?» también los menciona */
  const r=Q.reglas.find(x=>x.id==='revision');if(r){const f0=r.fn;r.fn=function(){const o=f0.apply(this,arguments);try{ver();fugas();if(o&&(CH.length||AB.length)&&S.nodes.length){o.h=o.h.replace('no encontré observaciones. La red cumple los límites configurados.','la red cumple los límites configurados.')+`<p><b>Avisos del dibujo</b>: ${propios()/* lo eléctrico ya viene en la revisión */}.</p>`;o.s='revision';o.a=[...(o.a||[]),Q.btn('⚠ Ver los avisos',abrirLista)];}}catch(e){}return o;};}}}
const API=root.CHOQUES={error:null,avisos,alternar,lista:()=>ver(),piso,irA:i=>CH[i]&&irA(CH[i]),consejo,ms:()=>ms_};
try{const v=(root.ISO_VER||[]).find(x=>x.v==='44');if(v)v.c.push('Psinapsis (🧠) avisa qué tubos se atraviesan, están uno encima del otro o quedan muy cerca, y dice cuánto separarlos; también informa los extremos abiertos sin taponar, las conexiones eléctricas o de telemetría con error, el nivel del piso y los tramos enterrados. Cálculo › «Choques de tubos» los marca todos en el dibujo.');}catch(e){}
try{draw();}catch(e){API.error=e.message;}
})(window);
