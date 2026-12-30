/* ===== V46.0 · Equipos apoyados en el piso =====
   Un tanque o un equipo se inserta en el extremo de un tubo y tomaba la altura de ese tubo: si la red iba a 2 m, el tanque quedaba a 2 m,
   y si iba a ras de piso, quedaba medio enterrado. Aquí la base manda:
   · Mientras el tubo llegue a una altura que el equipo alcanza, el cuerpo se dibuja apoyado en el piso de su planta. No cambia ningún dato de la red.
   · Al insertar un equipo más arriba de lo que alcanza, baja al piso y se agrega el tramo vertical de tubería que lo conecta (entra al despiece y al cálculo).
   · En un dibujo ya hecho no se mueve nada sin permiso: Psinapsis avisa cuáles están en el aire y un botón los apoya.
   Datos propios del nodo: apy = altura de la base de concreto (m) · apo = 'libre' si va sobre una estructura o placa · gir = hacia dónde mira cuando
   solo llega un tubo vertical (radianes). */
(function(root){
'use strict';
if(typeof S==='undefined'||typeof N!=='function'||!root.ISO_RENDER||!root.ISO_EQUIPOS||!ISO_EQUIPOS.vap)return;
const R3=root.ISO_RENDER,EQ=root.ISO_EQUIPOS,E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nf=(v,d)=>(+v).toLocaleString('es-CO',{maximumFractionDigits:d==null?2:d}),r4=v=>Math.round(v*1e4)/1e4,say=m=>{try{bgToast(m);}catch(e){}};
/* equipos de consumo que van en el piso. Los de muro, mesón o mano (calentador de paso, plancha, soplete, tomas…) conservan su altura */
const DE_PISO=new Set('estres estind flauta horno convec rotat reven acum caldera secad marm freid planasa chimgas chimhogar calefactor gen crisol autoc sarten bbq piscina lava vent horoxi'.split(' '));
/* alto del equipo y altura a la que se conecta, medidos desde su base (m); null si no va en el piso */
function cuerpo(n){const s=n.sp||{};
 if(n.type==='tanque'){if(/cilindros/i.test(s.tipo||''))return{ab:1.69,ar:.26,q:'El banco de cilindros'};if(/criog/i.test(s.tipo||''))return{ab:1.21,ar:3.66,q:'El tanque criogénico'};
  const r=s.rec||{},[D,L]=R3.medTanque(r,s.vapor||{}),R=D/2,k=+r.hbase>0?Math.min(8,r.hbase/R):.55;return/Vertical/i.test(r.ori||'')?{ab:L/2+R,ar:L/2+.84*R,q:'El tanque'}:{ab:R*(1.045+k),ar:1.4*R,q:'El tanque'};}
 if(n.type==='vaporizador'){const m=EQ.vap.medidas(s);return{ab:m.hp,ar:Math.max(m.hi,m.H*.95)-m.hp,alto:m.H,q:'El vaporizador'};}
 if(n.type==='consumo'&&n.eq){const e=R3.equipo(n.eq);if(e&&DE_PISO.has(e.t))return{ab:e.h,ar:e.H*.95-e.h,alto:e.H,q:'El equipo'};}
 return null;}
/* pisos conocidos: las plantas del dibujo y el nivel del terreno. Se guardan mientras dura un cuadro del dibujo */
let P0=null,T0=0;const limpia=()=>{P0=null;};
function pisos(){const t=performance.now();if(P0&&t-T0<60)return P0;const L=[];try{NIV33.cfg().list.forEach(l=>L.push(+l.y||0));}catch(e){}/* la planta baja es el nivel más bajo del dibujo, salvo que:
    · la cota del piso sea manual: manda la que se escribió;
    · la red baje de ese nivel: el piso es el punto más bajo, el mismo en el que ya están las calderas y demás equipos.
    El piso «Automático» sube cuando hay tramos «Enterrada»; ese valor no se usa para subir los equipos. */
 try{let y=PISO();const man=(S.piso||{}).modo==='manual',m=L.length?Math.min(...L):null;
  if(!man){const b=Math.min(...S.nodes.map(n=>n.y));S.nodes.forEach(n=>{if(!/^(consumo|vaporizador)$/.test(n.type)||n.apo==='libre')return;const c=cuerpo(n);if(c)y=Math.min(y,Math.max(b,n.y-c.ab));});}
  if(m==null)L.push(y);else if(man||y<m-1e-6)L[L.indexOf(m)]=y;}catch(e){}if(!L.length)L.push(0);P0=L.sort((a,b)=>b-a);T0=t;return P0;}
const suelo=n=>{const y=pisos().find(v=>v<=n.y+.02);return y==null?null:y;};
/* {y0: altura del mundo a la que queda la base, yn: altura del nodo sobre la base, dy: cuánto se corre el cuerpo, pl: base de concreto, alto, aire} */
function de(n){try{const c=cuerpo(n);if(!c)return null;const alto=c.alto||c.ab+c.ar,pl=Math.max(0,+n.apy||0),y=n.apo==='libre'?null:suelo(n);
  if(y!=null){const y0=y+pl;if(n.y<=y0+c.ab+c.ar+1e-6)return{y0,yn:n.y-y0,dy:y0+c.ab-n.y,pl,alto,aire:false,piso:y};}
  return{y0:n.y-c.ab,yn:c.ab,dy:0,pl:0,alto,aire:true,piso:y,falta:y==null?0:n.y-c.ab-y};}catch(e){return null;}}
const flota=()=>S.nodes.filter(n=>{if(!/^(tanque|consumo|vaporizador)$/.test(n.type)||n.apo==='libre'||root.CAPOFF&&CAPOFF(n))return false;const a=de(n);return!!a&&a.aire&&a.piso!=null&&a.falta>.02;});
/* ---------- tubería que atraviesa el tanque ----------
   Si la red llega por debajo del equipo y este baja al piso, el tubo queda metido en el cuerpo. Se lleva por fuera: sube al costado, pasa por encima y baja al domo.
   Una salida de fondo (la red va por debajo del cuerpo) se respeta. */
function huella(n){if(n.type!=='tanque'||/cilindros|criog/i.test((n.sp||{}).tipo||''))return null;const a=de(n);if(!a||a.aire)return null;const s=n.sp||{},r=s.rec||{},[D,L]=R3.medTanque(r,s.vapor||{}),R=D/2,c=cuerpo(n),yc=a.y0+c.ab;
 if(/Vertical/i.test(r.ori||''))return{n,u:[1,0],a:R,b:R,y0:yc-L/2-.5*R,y1:yc+L/2+.5*R,top:yc+c.ar};
 let fx=0,fz=0;ADJ(n.id).forEach(p=>{const o=N(p.a===n.id?p.b:p.a),h=o?Math.hypot(o.x-n.x,o.z-n.z):0;if(h>1e-3){fx+=(o.x-n.x)/h;fz+=(o.z-n.z)/h;}});const az=(Math.hypot(fx,fz)>1e-3?Math.atan2(fx,-fz):+n.gir||0)+(+r.az||0)*Math.PI/180;
 return{n,u:[Math.cos(az),Math.sin(az)],a:L/2+.5*R/* con las tapas */,b:R,y0:yc-R,y1:yc+R,top:yc+c.ar};}
const cae=(h,x,z,m)=>{const dx=x-h.n.x,dz=z-h.n.z;return Math.abs(dx*h.u[0]+dz*h.u[1])<h.a+m&&Math.abs(-dx*h.u[1]+dz*h.u[0])<h.b+m;};
/* nodos de la red que quedaron dentro del cuerpo, justo encima o debajo de la conexión */
function dentro(h){return ADJ(h.n.id).map(p=>N(p.a===h.n.id?p.b:p.a)).filter(o=>o&&!/^(tanque|consumo|vaporizador)$/.test(o.type)&&Math.hypot(o.x-h.n.x,o.z-h.n.z)<1e-3&&o.y>h.y0-.05&&o.y<h.y1);}
const cruzado=n=>{if(n.type!=='tanque'||root.CAPOFF&&CAPOFF(n))return false;const h=huella(n);return!!h&&dentro(h).length>0;};
function rodear(L){const H=S.nodes.map(huella).filter(Boolean),HL=H.filter(h=>L.includes(h.n)&&dentro(h).length);if(!HL.length)return 0;const M=.25,U=new Set();HL.forEach(h=>dentro(h).forEach(o=>U.add(o)));
 for(const u of U)ADJ(u.id).forEach(p=>{const q=N(p.a===u.id?p.b:p.a);if(q&&!U.has(q)&&!/^(tanque|consumo|vaporizador)$/.test(q.type)&&H.some(h=>q.y>h.y0-.05&&q.y<h.y1&&cae(h,q.x,q.z,M)))U.add(q);});
 const yT=Math.max(...H.filter(h=>[...U].some(u=>cae(h,u.x,u.z,M))).map(h=>h.top))+.3,mx=Math.max(...[...U].map(u=>u.y)),libre=(x,z)=>!H.some(h=>cae(h,x,z,M)),
  nodo=(x,y,z,p)=>{const id='N'+S.seq++,m={id,x:r4(x),y:r4(y),z:r4(z),type:'te',tag:id,dia:p.dia,mat:p.mat,press:'',notes:'',obra:p.obra};const b=N(p.a),c=N(p.b);if(b&&c&&b.blk&&b.blk===c.blk)m.blk=b.blk;S.nodes.push(m);return m;},
  une=(a,b,p)=>{const q=addPipe(a,b,p);if(q)delete q.anc;return q;},cambia=(p,v,m)=>{if(p.a===v.id)p.a=m.id;else p.b=m.id;};
 const y0=new Map([...U].map(u=>[u,u.y])),sale=[];U.forEach(u=>ADJ(u.id).forEach(p=>{const q=N(p.a===u.id?p.b:p.a);if(q&&!U.has(q)&&!HL.some(h=>h.n===q))sale.push([u,q,p]);}));
 U.forEach(u=>{u.y=r4(yT+mx-u.y);});HL.forEach(h=>{h.n.y=r4((h.y0+h.y1)/2);});
 sale.forEach(([u,q,p])=>{const ya=y0.get(u),dx=q.x-u.x,dy=q.y-ya,dz=q.z-u.z,l=Math.hypot(dx,dz);
  if(l<1e-3){if(q.y>=ya)return;/* montante que llega por debajo: sale a un costado del tanque y sube por fuera */
   const h=HL.find(h=>cae(h,u.x,u.z,M))||HL[0];let mj=null;[[-h.u[1],h.u[0]],[h.u[1],-h.u[0]]].forEach(w=>{let s=0;while(s<40&&!libre(u.x+w[0]*s,u.z+w[1]*s))s+=.05;if(!mj||s<mj[0]-1e-6)mj=[s,w];});const[s,w]=mj,A=nodo(u.x+w[0]*s,q.y,u.z+w[1]*s,p),B=nodo(u.x+w[0]*s,u.y,u.z+w[1]*s,p);cambia(p,u,A);une(A,B,p);une(B,u,p);return;}
  let t=0;while(t<1&&!libre(u.x+dx*t,u.z+dz*t))t=Math.min(1,t+.05/l);const x=u.x+dx*t,z=u.z+dz*t,B=nodo(x,u.y,z,p);
  if((1-t)*l<.08&&q.type==='te'){cambia(p,q,B);une(q,B,p);return;}const A=nodo(x,ya+dy*t,z,p);cambia(p,u,A);une(A,B,p);une(B,u,p);});
 limpia();return HL.length;}
const enAire=()=>{const F=flota(),V=new Set(F);return F.concat(S.nodes.filter(n=>!V.has(n)&&cruzado(n)));};

/* baja el equipo al piso de su planta. Si le llegan tubos horizontales, el codo queda donde estaba el equipo y baja un tramo vertical */
function posar(n){const a=de(n);if(!a||!a.aire||a.piso==null)return false;const c=cuerpo(n);let y=a.piso+Math.max(0,+n.apy||0)+c.ab;const ps=ADJ(n.id),otro=p=>N(p.a===n.id?p.b:p.a),v=ps.map(p=>{const o=otro(p);return[o.x-n.x,o.y-n.y,o.z-n.z];}),hz=v.map(d=>Math.hypot(d[0],d[2]));
 const nodo=(x,yy,z,p)=>{const id='N'+S.seq++,m={id,x:r4(x),y:r4(yy),z:r4(z),type:'te',tag:id,dia:p.dia,mat:p.mat,press:'',notes:'',obra:n.obra||p.obra};if(n.blk)m.blk=n.blk;S.nodes.push(m);return m;},
  cambia=(p,m)=>{if(p.a===n.id)p.a=m.id;else p.b=m.id;},une=(a_,b_,p)=>{const q=addPipe(a_,b_,p);if(q){delete q.anc;if(n.blk)q.blk=n.blk;}return q;};
 if(!ps.length||hz.every(h=>h<1e-3)){/* solo tubos verticales: se alargan o se acortan */
  ps.forEach(p=>{const o=otro(p);if(Math.abs(o.y-y)<.1)y=Math.max(a.piso+.05,o.y-.1);});n.y=r4(y);limpia();return true;}
 const h0=n.y,k=hz.findIndex(h=>h>=1e-3),d0=[v[k][0]/hz[k],v[k][2]/hz[k]];
 if(n.type==='vaporizador'){/* la red pasa de largo: baja a la entrada y vuelve a subir desde la salida */
  const m=EQ.vap.medidas(n.sp),sep=m.W/2+.25;n.gir=Math.atan2(-d0[1],-d0[0]);
  /* si las piezas vecinas no dejan espacio para bajar por los costados, el equipo se corre a un lado de la red */
  const x0=n.x,z0=n.z,af=ps.some((p,i)=>hz[i]>1e-3&&hz[i]*.6<m.W/2+.1),of=af?m.D/2+.35:0,wx=d0[1]*of,wz=-d0[0]*of;n.y=r4(y);if(af){n.x=r4(x0+wx);n.z=r4(z0+wz);
   ps.forEach((p,i)=>{const u=hz[i]>1e-3?[v[i][0]/hz[i],v[i][2]/hz[i]]:[-d0[0],-d0[1]],s=hz[i]>1e-3?hz[i]*.5:.3,f=hz[i]>1e-3?.5:0,sg=u[0]*d0[0]+u[1]*d0[1]>=0?1:-1,c=[x0+d0[0]*sg*sep,z0+d0[1]*sg*sep],A=nodo(x0+u[0]*s,h0+v[i][1]*f,z0+u[1]*s,p),B=nodo(x0+u[0]*s,y,z0+u[1]*s,p),C=nodo(c[0],y,c[1],p),F=nodo(c[0]+wx,y,c[1]+wz,p);cambia(p,A);une(A,B,p);une(B,C,p);une(C,F,p);une(F,n,p);});limpia();return true;}
  ps.forEach((p,i)=>{const u=hz[i]>1e-3?[v[i][0]/hz[i],v[i][2]/hz[i]]:[-d0[0],-d0[1]],s=hz[i]>1e-3?Math.min(sep,hz[i]*.6):sep,f=hz[i]>1e-3?s/hz[i]:0,A=nodo(n.x+u[0]*s,h0+v[i][1]*f,n.z+u[1]*s,p),B=nodo(n.x+u[0]*s,y,n.z+u[1]*s,p);cambia(p,A);une(A,B,p);une(B,n,p);});limpia();return true;}
 /* el equipo de consumo mira hacia donde seguía el tubo; el tanque queda atravesado a él */
 if(n.type==='consumo')n.gir=Math.atan2(-d0[1],-d0[0]);
 else{let fx=0,fz=0;v.forEach((d,i)=>{if(hz[i]>1e-3){fx+=d[0]/hz[i];fz+=d[2]/hz[i];}});n.gir=Math.hypot(fx,fz)>1e-3?Math.atan2(fx,-fz):0;}
 if(n.type==='consumo'&&ps.length===1&&hz[k]>.45){/* el tubo baja por detrás del equipo, separado de él, y entra a la altura de su toma */
  const p=ps[0],s=.15,A=nodo(n.x+d0[0]*s,h0+v[k][1]*s/hz[k],n.z+d0[1]*s,p),B=nodo(n.x+d0[0]*s,y,n.z+d0[1]*s,p);cambia(p,A);n.y=r4(y);une(A,B,p);une(B,n,p);limpia();return true;}
 const A=nodo(n.x,h0,n.z,ps[k]);ps.forEach(p=>cambia(p,A));n.y=r4(y);une(A,n,ps[k]);limpia();return true;}
function apoyar(L){L=L||enAire();if(!L.length||(typeof RO!=='undefined'&&RO))return 0;hs();const ok=new Set(L.filter(n=>posar(n)));limpia();const C=L.filter(cruzado);if(rodear(C))C.forEach(n=>ok.add(n));const k=ok.size;try{if(typeof calcR!=='undefined'&&calcR)calcR=solve();}catch(e){}try{panel();}catch(e){}draw();mira();return k;}

/* al insertar: el equipo recién puesto baja al piso */
const nuevo=n=>{if(!n||n===true||!n.id)return;setTimeout(()=>{try{const m=N(n.id);if(!m)return;limpia();const a=de(m);if(!a||m.apo==='libre')return;let k=a.aire&&a.falta>.02&&posar(m);limpia();if(cruzado(m)&&rodear([m]))k=true;if(k){say('⬇ '+cuerpo(m).q+' quedó apoyado en el piso y la tubería se acomodó hasta su conexión.');panel();draw();mira();}}catch(e){API.error=e.message;}},0);};
{const f=root.V26ins;root.V26ins=function(n,t){const r=f?f.apply(this,arguments):undefined;if(/^(tanque|consumo|vaporizador)$/.test(t))nuevo(n);return r;};}
if(root.placeEnd){const f=root.placeEnd;root.placeEnd=function(t){const r=f.apply(this,arguments);if(t==='consumo')nuevo(r);return r;};}

/* ---------- ficha ---------- */
const css=document.createElement('style');css.textContent='#ap190 .hn190{font-size:11.5px;line-height:1.4;opacity:.8;margin:5px 0}#ap190 .g190{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#ap190 input,#ap190 select{width:100%}#ap190 .av{border-left:3px solid #ffb020;background:rgba(255,176,32,.1);padding:6px 9px;font-size:12px;margin:5px 0}';document.head.appendChild(css);
function ficha(){const pp=document.getElementById('pp');if(!pp||!sel||sel.k!=='n'||Array.isArray(ms)&&ms.length>1)return;const n=N(sel.id),c=n&&cuerpo(n);if(!c)return;const vap=n.type==='vaporizador';if(vap&&R3.on){const x=document.getElementById('tm99');if(x)x.remove();/* ese tamaño era del símbolo; el vaporizador lleva medidas reales */}
 if(document.getElementById('ap190'))return;const a=de(n),ro=typeof RO!=='undefined'&&RO,s=n.sp||{},m=vap?EQ.vap.medidas(Object.assign({},s,{van:'',vfo:'',val:''})):null;
 const d=document.createElement('details');d.className='pac';d.id='ap190';const cz=!ro&&cruzado(n);d.open=vap||cz||a.aire&&a.falta>.02;
 const M=(k,l,v)=>`<div><label>${l}</label><input data-m190="${k}" type="number" min="0" step="0.05" value="${E(s[k]||'')}" placeholder="${nf(v)}"></div>`;
 d.innerHTML=`<summary><span>${vap?'📐':'🟫'}</span><span>${vap?'Medidas y apoyo':'Apoyo en el piso'}</span></summary><div class="pb">`
  +(vap?`<label>Medidas reales (m)</label><div class="g190">${M('van','Ancho',m.W)}${M('vfo','Fondo',m.D)}${M('val','Alto',m.H)}</div><div class="hn190">${m.t==='ambiental'?'Tamaño típico. Lo que vaporiza con GLP depende del clima y del tiempo de uso: tome las medidas del fabricante.':`En blanco: tamaño típico para ${nf(m.cap,0)} kg/h${m.pide?'':'. Escriba la capacidad y el tamaño se ajusta'}.`}</div>${m.sobra?`<div class="av">La capacidad pedida (${nf(m.pide,0)} kg/h) supera el tamaño más grande de este tipo (${nf(m.cap,0)} kg/h). Use varios en paralelo u otro tipo.</div>`:''}<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="vu190" style="width:auto"${s.vuelta?' checked':''}> Poner el frente hacia el otro lado</label>`:'')
  +`<label>Apoyo</label><select id="ao190"><option value="">En el piso de su planta</option><option value="libre"${n.apo==='libre'?' selected':''}>En alto: estructura, placa o cubierta</option></select>`
  +(n.apo==='libre'?'<div class="hn190">Conserva la altura de la tubería y no se avisa que está en el aire.</div>':`<label>Altura de la base de concreto (m)</label><input id="ay190" type="number" min="0" max="5" step="0.05" value="${+n.apy>0?+n.apy:''}" placeholder="0 (directo al piso)">`)
  +(a.aire&&n.apo!=='libre'&&a.piso!=null&&a.falta>.02?`<div class="av">${c.q} está a ${nf(a.falta)} m del piso.${ro?'':'<br><button type="button" id="ab190" style="margin-top:5px">⬇ Apoyar en el piso</button>'}</div>`:cz?'<div class="av">La tubería atraviesa el tanque.<br><button type="button" id="ab190" style="margin-top:5px">⬇ Apoyar en el piso</button></div>':'')+'</div>';
 const ref=document.getElementById('rc25')||[...pp.querySelectorAll('details')].find(x=>/Equipo de consumo|Especificaci/.test((x.querySelector('summary')||{}).textContent||''));if(ref)ref.after(d);else pp.appendChild(d);
 if(ro){d.querySelectorAll('input,select').forEach(x=>x.disabled=true);return;}
 /* quien indica la base ya está pidiendo que el equipo se apoye */const baja=n=>{limpia();const a=de(n);if(a&&a.aire&&a.falta>.02)posar(n);limpia();if(cruzado(n))rodear([n]);try{if(typeof calcR!=='undefined'&&calcR)calcR=solve();}catch(e){}};
 const cambia=f=>{hs();f();limpia();panel();draw();mira();},g=i=>document.getElementById(i);
 d.querySelectorAll('[data-m190]').forEach(x=>x.addEventListener('change',e=>{e.stopPropagation();cambia(()=>{n.sp=n.sp||{};const v=+x.value;if(v>0)n.sp[x.dataset.m190]=Math.max(.1,Math.min(20,v));else delete n.sp[x.dataset.m190];});}));
 if(g('vu190'))g('vu190').onchange=e=>cambia(()=>{n.sp=n.sp||{};if(e.target.checked)n.sp.vuelta=1;else delete n.sp.vuelta;});
 g('ao190').onchange=e=>cambia(()=>{if(e.target.value)n.apo='libre';else{delete n.apo;baja(n);}});if(g('ay190'))g('ay190').onchange=e=>cambia(()=>{const v=+e.target.value;if(v>0)n.apy=Math.min(5,v);else delete n.apy;baja(n);});if(g('ab190'))g('ab190').onclick=()=>apoyar([n]);}
{const f=root.panel;root.panel=panel=function(){const r=f.apply(this,arguments);try{ficha();}catch(e){API.error=e.message;}return r;};}
/* la capacidad cambia el tamaño del vaporizador: se actualiza lo que dice la ficha */
document.getElementById('pp').addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(/^s_capu?$/.test(k||'')&&sel&&sel.k==='n'&&(N(sel.id)||{}).type==='vaporizador')setTimeout(()=>{panel();draw();},0);});

/* ---------- avisos en Psinapsis y botón en Edición ▸ Piso / terreno ---------- */
const frase=L=>{const a=L.filter(n=>de(n).aire).length,c=L.length-a;return[a?a+(a===1?' equipo en el aire':' equipos en el aire'):'',c?c+(c===1?' tanque atravesado por su tubería':' tanques atravesados por su tubería'):''].filter(Boolean).join(' y ');},nom=n=>n.tag&&n.tag!==n.id?n.tag:(typeof TY!=='undefined'&&TY[n.type]||n.type)+' '+n.id;
let fir='',LA=[],fila=null;
function mira(){try{limpia();LA=S.nodes.length?enAire():[];const f=LA.map(n=>n.id+':'+n.y).join();if(f===fir)return;fir=f;if(fila){fila.hidden=!LA.length;if(LA.length){fila.querySelector('b').textContent='⚠ '+frase(LA);fila.querySelector('.k').innerHTML=LA.slice(0,60).map(n=>`<button type="button" data-n190="${E(n.id)}" title="Ir al equipo">${E(nom(n))}</button>`).join('');}}
  if(root.CHOQUES&&CHOQUES.avisos)CHOQUES.avisos();}catch(e){API.error=e.message;}}
const ir=n=>{try{V26buscar.ir({k:'n',id:n.id,tag:nom(n),tipo:'componente'});}catch(e){sel={k:'n',id:n.id};ms=[];panel();draw();}};
const hecho=()=>{const k=apoyar();say(k?`⬇ ${k===1?'1 equipo quedó apoyado':k+' equipos quedaron apoyados'} en el piso. Con «Deshacer» vuelve a como estaba.`:'Todos los equipos están apoyados en el piso y ninguna tubería los atraviesa.');return k;};
{const box=document.querySelector('#av172 .c');if(box){fila=document.createElement('div');fila.className='f';fila.hidden=true;fila.innerHTML='<b></b><div class="k"></div><button type="button" class="v">⬇ Apoyarlos en el piso</button>';box.insertBefore(fila,box.querySelector('.t'));fila.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n190){const n=N(b.dataset.n190);if(n)ir(n);}else hecho();});if(typeof RO!=='undefined'&&RO)fila.querySelector('.v').remove();}}
if(root.CHOQUES){const t=setInterval(()=>{if(!CHOQUES.mas)return;clearInterval(t);const f=CHOQUES.mas;CHOQUES.mas=()=>[LA.length?frase(LA):'',f()].filter(Boolean).join(' · ');mira();},300);setTimeout(()=>clearInterval(t),20000);}
const Q=root.PS79;if(Q&&Q.regla)Q.regla('apoyo',/(en el aire|flotando|flota|elevad[oa]s? del piso|apoyad|apoyar|sobre el piso|al piso)/,()=>{mira();if(!LA.length)return{s:'revision_ok',h:'<p class="ok">Los tanques, calderas, vaporizadores y demás equipos con base están apoyados en el piso de su planta.</p>'};
 return{s:'revision',h:`<p>Hay <b>${frase(LA)}</b>: la altura de la tubería a la que están conectados no corresponde con su apoyo en el piso.</p><ul>${LA.slice(0,8).map(n=>`<li><b>${E(nom(n))}</b>, ${de(n).aire?`a ${nf(de(n).falta)} m del piso`:'atravesado por la tubería'}</li>`).join('')}${LA.length>8?`<li>y ${LA.length-8} más</li>`:''}</ul><p class="u79">Al apoyarlos se ajusta o se agrega el tramo vertical que los conecta, y cambia la longitud de la red. Si alguno va sobre una estructura, indíquelo en su ficha.</p>`,a:[Q.btn('⬇ Apoyarlos en el piso',hecho),Q.btn('📍 Ir al primero',()=>LA[0]&&ir(LA[0]))]};},1.4);
{let k=0;const t=setInterval(()=>{const a=document.getElementById('pis24b');if(a){clearInterval(t);const b=document.createElement('button');b.type='button';b.id='pis190';b.style.cssText='width:100%;margin-top:4px';b.textContent='⬇ Apoyar en el piso los equipos que están en el aire';b.title='Baja al piso de su planta los tanques, vaporizadores y equipos con base, y ajusta el tramo vertical que los conecta';b.onclick=hecho;a.before(b);}else if(++k>60)clearInterval(t);},400);}
setInterval(()=>{if(!document.hidden)mira();},1500);

/* ---------- paleta: un botón por cada tipo de vaporizador ---------- */
const TIPOS=[['Fuego directo','Vaporizador de fuego directo','Gabinete con quemador propio: el GLP calienta el intercambiador. De 80 a 1.535 kg/h'],['Eléctrico seco','Vaporizador eléctrico seco','Núcleo de aluminio con resistencias, para áreas clasificadas. De 25 a 320 kg/h'],['Eléctrico compacto (mural)','Vaporizador eléctrico compacto','Cilindro horizontal pequeño, para muro, tanque o poste. De 25 a 150 kg/h'],['Baño de agua (eléctrico)','Vaporizador de agua, eléctrico','Recipiente vertical con agua calentada por resistencia'],['Baño de agua (a gas)','Vaporizador de agua, a gas','Agua calentada con quemador: gabinete, o equipo horizontal sobre patín desde 3.170 kg/h'],['Vapor / agua caliente','Vaporizador a vapor o agua caliente','Haz de tubos alimentado por una caldera'],['Ambiental (aletas de aluminio)','Vaporizador ambiental','Aletas de aluminio que toman el calor del aire, sin energía externa']];
function paleta(){const b0=document.querySelector('button[data-t="vaporizador"]:not([data-v190])');if(!b0)return false;if(document.querySelector('[data-v190]'))return true;let ref=b0;
 TIPOS.forEach(([tipo,l,ti])=>{const pre=JSON.stringify({tipo}),b=b0.cloneNode(true);b.removeAttribute('id');b.dataset.v190='1';b.dataset.pre=pre;b.title='GLP. '+ti;const im=b.querySelector('img.symi');b.textContent='';if(im)b.appendChild(im);b.appendChild(document.createTextNode(l));
  b.onclick=()=>{tool='vaporizador';start=null;end=null;PRESET={t:'vaporizador',sp:JSON.parse(pre)};document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));cv.style.cursor='crosshair';draw();};ref.after(b);ref=b;});
 b0.remove();/* el número de componentes de la pestaña */document.querySelectorAll('summary,#pal43 .cats button').forEach(x=>{const q=x.querySelector('small');if(q&&/filtración, GLP/.test(x.textContent)&&!q.dataset.v190){q.dataset.v190='1';q.textContent=+q.textContent+TIPOS.length-1;}});try{R3.paleta();}catch(e){}return true;}
const API=root.APOYO={de,cuerpo,enAire,cruzado,posar,apoyar,nuevo,pisos,limpia,error:null};
if(!(typeof RO!=='undefined'&&RO)&&!paleta()){let k=0;const t=setInterval(()=>{if(paleta()||++k>60)clearInterval(t);},250);}
try{draw();}catch(e){API.error=e.message;}
})(window);
