/* v184 · Barras de navegación en el dibujo de Psinapsis (V44.9)
   La barra vertical y la barra inferior del lienzo, también en el visor de la ventana grande, para moverse por dibujos grandes sin cerrarla.
   Todo lo que mueve la vista actúa SOLO en el visor: el dibujo principal no se mueve ni cambia lo seleccionado. Los interruptores de lo que se
   ve (indicador, cubo, profundidad, luz, líneas de proyección) y los niveles son los mismos del lienzo: aquí se accionan sus propios botones.
   Se copian los íconos de la barra original para que sean los mismos. */
(function(root){
'use strict';
const $=i=>document.getElementById(i),A=root.SOFIA180,vi=$('vi180'),Z=$('v14z'),H=$('v14hud');if(!A||!vi||!Z||!H)return;
const X=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nor=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const css=document.createElement('style');css.textContent=`.n184{display:none}body.sa183 #vi180 .n184{display:flex}
#vi180 .z184{position:absolute;right:8px;top:8px;display:none;grid-auto-flow:column;gap:3px;direction:rtl}body.sa183 #vi180 .z184{display:grid}
#vi180 .n184 button,#vi180 .z184 button{width:30px;height:30px;padding:0;display:grid;place-items:center;font-size:14px;line-height:1;background:#0d1826e6;border:1px solid #2b3a52;border-radius:8px;color:#cfe3f5;direction:ltr}#vi180 .n184 button:hover,#vi180 .z184 button:hover{border-color:#5a7fb0}#vi180 .n184 button.on,#vi180 .z184 button.on{background:linear-gradient(135deg,#2b80e6,#174f91);color:#fff;border-color:#4fc3f7}#vi180 .z184 button{width:28px;height:28px}#vi180 .z184 svg{width:17px;height:17px}
#vi180 .h184{position:absolute;left:8px;right:8px;bottom:8px;flex-wrap:wrap;gap:4px 5px;align-items:center;padding:5px 7px;font-size:12px;background:#0c1420e6;border:1px solid var(--bd);border-radius:9px;touch-action:none}#vi180 .h184 button{width:27px;height:26px}
#vi180 .h184 input[type=number]{width:52px;padding:3px 4px;font-size:12px;margin:0 0 0 3px}#vi180 .h184 input[type=checkbox]{width:auto;margin:0 3px 0 0}#vi180 .h184 label{display:inline-flex;align-items:center;white-space:nowrap}#vi180 .h184 .g{display:inline-flex;gap:4px;align-items:center}#vi180 .h184 select{max-width:124px;padding:3px 4px;font-size:12px}
body.sa183 #vi180 .v{right:calc(var(--mr184,40px) + 8px);flex-wrap:wrap}body.sa183 #vi180 .a{bottom:calc(var(--mb184,40px) + 8px);left:auto;right:calc(var(--mr184,40px) + 6px)}body.sa183 #vi180 .a [data-v="+"],body.sa183 #vi180 .a [data-v="-"]{display:none}
#vi180 .c184{display:none;position:absolute;top:40px;right:calc(var(--mr184,40px) + 6px);width:104px;height:104px;cursor:pointer;touch-action:none;background:none;inset:40px calc(var(--mr184,40px) + 6px) auto auto}body.sa183 #vi180 .c184.on{display:block}
#vi180 .r184{display:none;position:absolute;left:8px;bottom:calc(var(--mb184,40px) + 8px);width:78px;height:78px;pointer-events:none}body.sa183 #vi180 .r184.on{display:block}.r184 svg{width:100%;height:100%;overflow:visible}.r184 text{font:700 11px system-ui,sans-serif;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#06101e;stroke-width:3px}
#vi180 .b184{display:none;position:absolute;z-index:2;left:8px;right:calc(var(--mr184,40px) + 6px);top:8px;max-height:min(340px,70%);flex-direction:column;background:#0c1420f7;border:1px solid #2f6fcf;border-radius:10px;padding:8px;box-shadow:0 12px 34px #000b}#vi180 .b184.on{display:flex}
#vi180 .b184 input{width:100%;box-sizing:border-box;padding:8px 10px;font-size:13px;margin:0}#vi180 .b184 .l{overflow:auto;margin-top:6px;min-height:0;font-size:12.5px}#vi180 .b184 .l button{display:block;width:100%;text-align:left;padding:7px 9px;margin:0 0 3px;font-size:12.5px;line-height:1.35;background:#ffffff0a;border-color:transparent;white-space:normal}#vi180 .b184 .l button:hover,#vi180 .b184 .l button:first-child{border-color:#2f6fcf}#vi180 .b184 small{opacity:.75}
#vi180.mano canvas:not(.c184){cursor:move}#vi180.medir canvas:not(.c184){cursor:crosshair}
/* dibujo ampliado: ocupa también el puesto de Sofía; la conversación sigue a la vista */
@media ${window.MOVIL?'all':'(min-width:900px)'}{body.sa183.gr184 #ps79{grid-template-columns:0 minmax(356px,30%) minmax(240px,1fr)!important}body.sa183.gr184 #so183{display:none}}`;document.head.appendChild(css);

const svg=d=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico=(s,d)=>{const b=Z.querySelector(s);return b&&b.innerHTML.trim()||d;};
const lupa=[...Z.querySelectorAll('button')].find(b=>/^Buscar/.test(b.title));
const BZ=[['+','＋','Acercar'],['-','－','Alejar'],['todo',ico('[data-v14=zfit]','⤢'),'Encuadrar todo el dibujo'],['1','1:1','Escala 100 % (24 px/m)'],['gr',svg('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>'),'Ampliar el dibujo dentro de Psinapsis'],
 ['spin',ico('#brot','⟳'),'Girar solo: el dibujo da vueltas hasta que lo toques'],['orbita',ico('[data-t=orbit]','◯'),'Orbitar: arrastra para girar (el botón derecho desplaza)'],['mano',ico('[data-t=hand]','✋'),'Mano: arrastra para desplazar (el botón derecho gira)'],
 ['iso',ico('#bi','ISO'),'Vista isométrica'],['plan',ico('#bpl','▦'),'Vista en planta (desde arriba)'],['sel',ico('#bir52','◎'),'Ir al elemento seleccionado'],['medir',ico('[data-t=medir]','📏'),'Medir: toca el punto inicial y luego el final. Otro clic aquí borra estas medidas'],['busca',lupa?lupa.innerHTML:'🔍','Buscar e ir a un elemento por ID, tag o tipo']];
const bz=document.createElement('div');bz.className='z184';bz.setAttribute('role','toolbar');bz.setAttribute('aria-label','Moverse por el dibujo de Psinapsis');bz.innerHTML=BZ.map(([k,i,t])=>`<button type="button" data-z="${k}" title="${X(t)}" aria-label="${X(t)}">${i}</button>`).join('');bz.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
const LK=['indic','cubo','prof','luz','proy'];
const bh=document.createElement('div');bh.className='n184 h184';bh.innerHTML=`<label title="Azimut: giro alrededor del eje vertical">Az°<input type="number" step="5" data-h="az"></label><label title="Elevación sobre el plano horizontal (0 = alzado, 90 = planta)">El°<input type="number" step="5" min="0" max="90" data-h="el"></label><span class="g"><button type="button" data-g="-15" title="Az −15°" aria-label="Azimut menos 15 grados">⟲</button><button type="button" data-g="15" title="Az +15°" aria-label="Azimut más 15 grados">⟳</button></span><label title="No deja girar esta vista: arrastrar pasa a desplazar"><input type="checkbox" data-h="fija">🔒 Fijar</label><span class="g">${LK.map(k=>`<button type="button" data-k="${k}"></button>`).join('')}</span><span class="g" data-niv></span>`;
const cu=document.createElement('canvas');cu.className='c184';cu.setAttribute('aria-label','Cubo de vistas del visor');cu.title='Clic en una cara, arista o esquina para ver desde ahí; arrástralo para girar';
const ro=document.createElement('div');ro.className='r184';
const bs=document.createElement('div');bs.className='b184';bs.innerHTML='<input type="search" placeholder="Buscar por ID, tag o tipo…" aria-label="Buscar en el dibujo" autocomplete="off"><div class="l"></div>';
vi.append(ro,cu,bh,bz,bs);

/* ---------- estado y repintado ---------- */
let modo='orbita',fija=false,giro=0,P1=null;const MIAS=[];
const T=()=>A.visor(),R=180/Math.PI,on=()=>document.body.classList.contains('sa183');
const avisa=t=>A.titulo(t),bt=k=>bz.querySelector(`[data-z="${k}"]`);
A.mano=()=>modo==='mano'||fija;
function para(){if(giro){cancelAnimationFrame(giro);giro=0;bt('spin').classList.toggle('on',false);A.suelta();}}
A.alTocar=para;
function marca(){bt('orbita').classList.toggle('on',modo==='orbita');bt('mano').classList.toggle('on',modo==='mano');bt('medir').classList.toggle('on',modo==='medir');vi.classList.toggle('mano',A.mano());vi.classList.toggle('medir',modo==='medir');}
function numeros(){const t=T();if(!t)return;const az=bh.querySelector('[data-h=az]'),el=bh.querySelector('[data-h=el]');if(document.activeElement!==az)az.value=Math.round(((t.yaw*R%360)+360)%360*10)/10;if(document.activeElement!==el)el.value=Math.round(t.pit*R*10)/10;}
/* interruptores: se copia el estado de los del lienzo */
let fn='';function copia(){LK.forEach(k=>{const o=H.querySelector(`.hb131[data-k="${k}"]`),b=bh.querySelector(`[data-k="${k}"]`);b.hidden=!o;if(!o)return;if(b.dataset.f!==o.innerHTML){b.dataset.f=o.innerHTML;b.innerHTML=o.innerHTML;}if(b.title!==o.title){b.title=o.title;b.setAttribute('aria-label',o.title);}b.classList.toggle('on',o.classList.contains('on'));});
 const n=$('nivHud'),g=bh.querySelector('[data-niv]');if(n){const f=n.dataset.sig||'';if(f!==fn){fn=f;g.innerHTML='';const s=n.querySelector('select');if(s){const q=s.cloneNode(true);q.removeAttribute('id');q.value=s.value;q.setAttribute('aria-label','Planta activa');q.onchange=()=>{const o=$('nivHudSel');o.value=q.value;o.dispatchEvent(new Event('change'));tras();};g.append(q);}
  [['nivHudAdd'],['nivHudEye']].forEach(([i])=>{const o=$(i);if(!o)return;const b=o.cloneNode(true);b.removeAttribute('id');b.removeAttribute('style');b.setAttribute('aria-label',o.title);b.onclick=()=>{$(i).click();tras();};g.append(b);});}}
 cu.classList.toggle('on',!!root.CUBO175&&CUBO175.on());ro.classList.toggle('on',!!root.HUD127&&HUD127.modo()==='rosa');}
let tr=0;function tras(){clearTimeout(tr);tr=setTimeout(()=>{if(root.NIVHUD)NIVHUD.render();if(root.HUDBAR131)HUDBAR131.refresh();if(on())A.pinta();},60);}
/* lugar de las barras: la vertical pasa a dos columnas si no cabe en una */
let ml='';function lugar(){const h=vi.clientHeight;if(!h||!on())return false;const n=BZ.length,al=bh.offsetHeight+16,f=Math.max(4,Math.min(n,Math.floor((h-al-9)/31))),c=Math.ceil(n/f),r=c*31+7,k=f+'|'+c+'|'+al;if(k===ml)return false;ml=k;bz.style.gridTemplateRows=`repeat(${f},28px)`;vi.style.setProperty('--mr184',r+'px');vi.style.setProperty('--mb184',al-8+'px');A.margen={r,b:al};return true;}
A.alPintar=vivo=>{if(!on())return;numeros();const t=T();if(t&&root.CUBO175&&CUBO175.on())CUBO175.copia(cu,t.yaw,t.pit);if(vivo)return;copia();if(lugar()&&t&&t.todo)A.todo(t.yaw,t.pit);};
new ResizeObserver(()=>{if(on()&&lugar()){const t=T();if(t&&t.todo)A.todo(t.yaw,t.pit);}}).observe(vi);
/* indicador de ejes o rosa, con el giro del visor */
A.encima=(c,x,y,z)=>{if(!on())return;const m=root.HUD127?HUD127.modo():'no';if(m==='ejes'&&root.EJES127)EJES127(x+56*z,y+(A.lienzo.clientHeight-A.margen.b)*z-60);else if(m==='rosa'){const o=$('rosa61');if(o)ro.innerHTML=o.innerHTML;}};

/* ---------- moverse ---------- */
const ang=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d;};
function mira(y,p){const t=T();if(!t)return;if(fija){avisa('Vista fijada 🔒: desmarca «Fijar» para girarla');return;}para();p=Math.min(Math.PI/2,Math.max(0,p));const de={...t,yaw:y-ang(t.yaw,y)};if(t.todo){A.todo(y,p,de);return;}
 A.suelto();A.pon({...t});A.rota(y,p);A.suelta();const b={...T()};A.pon({...de});A.pon(b);A.vuela(de,b);}
/* lleva un elemento al centro del visor, acercándose si hace falta */
function lleva(o){const t=T();if(!t)return;para();const e=o.k==='p'?Pi(o.id):N(o.id);if(!e){avisa('Ese elemento ya no está en el dibujo');return;}let w;if(o.k==='n')w=[e.x,e.y,e.z];else{const a=N(e.a),b=N(e.b);w=[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2];}
 const s=Math.max(t.s,(root.ZIR||260)/.72*.8),v=[V.s,V.ox,V.oy,yaw,pit];let q;try{V.s=s;V.ox=0;V.oy=0;yaw=t.yaw;pit=t.pit;q=P(...w);}finally{[V.s,V.ox,V.oy,yaw,pit]=v;}
 const b={...t,s,ox:t.cx-q[0],oy:t.cy-q[1],sel:{k:o.k,id:o.id},ms:[],todo:false,libre:true};A.pon(b);avisa(A.nombre(b));A.vuela(t,b);}
function vueltas(){if(giro){para();return;}if(fija){avisa('Vista fijada 🔒: desmarca «Fijar» para girarla');return;}if(!T())return;A.suelto();A.pon({...T()});bt('spin').classList.toggle('on',true);let u=performance.now();const f=t=>{if(!giro)return;if(!on()||!T()){para();return;}const d=Math.min(80,t-u);u=t;A.gira(-d*.05,0);giro=requestAnimationFrame(f);};giro=requestAnimationFrame(f);}
function amplia(v){const g=document.body.classList.toggle('gr184',v),b=bt('gr');b.classList.toggle('on',g);b.title=g?'Volver al tamaño normal, con Sofía a la vista':'Ampliar el dibujo dentro de Psinapsis';b.setAttribute('aria-label',b.title);requestAnimationFrame(()=>{lugar();const t=T();if(!t)return;if(t.todo)A.todo(t.yaw,t.pit);else A.pinta();});}
function herr(m){if(modo==='medir'&&m!=='medir'||modo==='medir'&&m==='medir'){P1=null;MIAS.splice(0).forEach(x=>{const L=root.MEDIDAS||[],i=L.indexOf(x);if(i>=0)L.splice(i,1);});if(m==='medir')m='orbita';avisa(A.nombre(T()||{ms:[]}).replace('Lo que señalé','Vista del dibujo'));A.pinta();}else if(m==='medir')avisa('Medir: toca el punto inicial');modo=m;marca();}
bz.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!T())return;const k=b.dataset.z,t=T();if(k!=='spin')para();if(k!=='busca')bs.classList.toggle('on',false);
 if(k==='+'||k==='-'){A.acerca(k==='+'?1.6:1/1.6);A.pinta();}else if(k==='1'){A.acerca(24/.72/t.s);A.pinta();}else if(k==='todo')A.todo(t.yaw,t.pit,t);else if(k==='gr')amplia();else if(k==='spin')vueltas();else if(k==='orbita'||k==='mano'||k==='medir')herr(k);
 else if(k==='iso')mira(Math.PI/4,.6155);else if(k==='plan')mira(t.yaw,Math.PI/2);else if(k==='sel'){const o=t.sel||t.ms[0]||sel;if(o)lleva(o);else avisa('Toca un elemento para seleccionarlo');}else if(k==='busca'){const v=bs.classList.toggle('on');if(v){inp.value='';lista();inp.focus();}}});
bh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g){const t=T();if(t)mira(t.yaw+ +b.dataset.g/R,t.pit);}else if(b.dataset.k){const o=H.querySelector(`.hb131[data-k="${b.dataset.k}"]`);if(o){o.click();tras();}}});
bh.addEventListener('change',e=>{const k=e.target.dataset.h,t=T();if(!k||!t)return;if(k==='fija'){fija=e.target.checked;if(fija)para();marca();}else if(k==='az')mira((+e.target.value||0)/R,t.pit);else if(k==='el')mira(t.yaw,(+e.target.value||0)/R);});
['keydown','keyup'].forEach(k=>vi.addEventListener(k,e=>{if(/INPUT|SELECT/.test(e.target.tagName))e.stopPropagation();}));

/* ---------- cubo ---------- */
let cd=null;cu.addEventListener('pointerdown',e=>{if(e.button||!T())return;e.preventDefault();e.stopPropagation();para();A.suelto();A.pon({...T()});cu.setPointerCapture(e.pointerId);cd={x:e.clientX,y:e.clientY,mv:false};});
cu.addEventListener('pointermove',e=>{if(!cd)return;const dx=e.clientX-cd.x,dy=e.clientY-cd.y;if(!cd.mv&&Math.hypot(dx,dy)<5||fija)return;cd={x:e.clientX,y:e.clientY,mv:true};A.gira(dx*1.5,dy*1.5);});
cu.addEventListener('pointerup',e=>{const d=cd;cd=null;if(!d)return;if(d.mv){A.suelta();return;}const r=cu.getBoundingClientRect(),t=T(),v=CUBO175.toca((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,t.yaw,t.pit,e.pointerType);if(v)mira(v.y,v.p);});cu.addEventListener('pointercancel',()=>{cd=null;A.suelta();});

/* ---------- tocar: seleccionar o medir ---------- */
A.clic=e=>{const r=A.lienzo.getBoundingClientRect();let o=null,g=null;const h=tool;A.pinta(false,m=>{const[x,y]=m(e.clientX-r.left,e.clientY-r.top);try{tool='sel';const n=nodeAt(x,y),q=n?null:pipeAt(x,y);if(n)o={k:'n',id:n.id,p:[n.x,n.y,n.z]};else if(q){const a=N(q.p.a),b=N(q.p.b);o={k:'p',id:q.p.id,p:['x','y','z'].map(k=>a[k]+(b[k]-a[k])*q.t)};}g=ground(x,y,P1?P1[1]:0,true);}finally{tool=h;}});
 if(modo==='medir'){const p=o?o.p:g;if(!p||!p.every(isFinite))return;if(!P1){P1=p;avisa('Medir: ahora toca el punto final');}else{const d=p.map((v,i)=>v-P1[i]),L=Math.hypot(...d);if(L>1e-6&&root.MEDIDAS){const x={a:P1,b:p};MEDIDAS.push(x);MIAS.push(x);avisa(`Distancia: ${L.toFixed(3).replace('.',',')} m`);}P1=null;A.pinta();}return;}
 const t={...T(),sel:o&&{k:o.k,id:o.id},ms:[]};if(!o&&!T().sel&&!T().ms.length)return;A.pon({...t,todo:false,libre:true});avisa(o?A.nombre(t):'Vista del dibujo');A.pinta();};

/* ---------- buscar ---------- */
const inp=bs.querySelector('input'),li=bs.querySelector('.l');let RES=[];
function lista(){const q=nor(inp.value).trim(),L=root.V26buscar?V26buscar.items():[];RES=(q?L.filter(x=>[x.id,x.tag,x.tipo,x.det].some(v=>nor(v).includes(q))):L);if(q)RES.sort((a,b)=>(nor(b.id)===q||nor(b.tag)===q)-(nor(a.id)===q||nor(a.tag)===q));const n=RES.length;RES=RES.slice(0,80);li.innerHTML=RES.map((x,i)=>`<button type="button" data-i="${i}"><b>${X(x.tag||x.id)}</b> <small>${X(x.id)} · ${X(x.tipo)}</small></button>`).join('')+(n>80?`<small>Y ${n-80} más: escribe algo para afinar.</small>`:'')||'<small>Nada con ese nombre en el dibujo.</small>';}
const va=i=>{const x=RES[i];if(!x)return;bs.classList.toggle('on',false);lleva(x);};
inp.addEventListener('input',lista);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();va(0);}else if(e.key==='Escape')bs.classList.toggle('on',false);});li.addEventListener('click',e=>{const b=e.target.closest('button');if(b)va(+b.dataset.i);});

marca();copia();root.NAVEGA184={mira,lleva,amplia,modo:()=>modo,fija:()=>fija,girando:()=>!!giro};
if(on()){lugar();A.pinta();}
})(window);
