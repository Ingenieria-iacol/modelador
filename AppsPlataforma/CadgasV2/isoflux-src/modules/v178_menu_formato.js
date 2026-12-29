/* v178 · Menú del clic derecho sobre lo seleccionado: copiar y pegar formato (V44.5)
   Clic derecho sin arrastrar, encima de un elemento seleccionado. Arrastrar con el botón derecho sigue girando la vista
   y, mientras se traza una tubería, el clic derecho sigue terminando el trazo.
   Formato de una tubería: material, estado de obra, instalación, unión, protección, pintura y color/símbolo del fluido.
   Formato de una pieza: solo hacia piezas del mismo tipo; los datos de especificación, solo si además son de la misma clase.
   Nunca copia etiqueta, coordenadas, conexiones, longitud, presión, caudal, estado abierta/cerrada, fuente, capa, notas, fichas
   ni fotos. El diámetro va aparte, en su propia orden. Una sola acción de deshacer por pegado. */
(function(root){
'use strict';
if(typeof RO!=='undefined'&&RO)return;
const LK='isoflux_fmt',say=m=>{try{bgToast(m);}catch(e){}},E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PK=['mat','obra','inst','union','cpas','cesp','cact','corr','pcol','pacab','pfe'],FK=['color','simbolo'];
const NK=['mat','obra'],SK=['con','tesc'],SK2=['conx','cuerpo','clase','paso','marca','norma','cara','emp','rosca','ext','prot','sdr'];
let F=null;try{F=JSON.parse(localStorage.getItem(LK)||'null');}catch(e){}
const toma=(o,K)=>{const r={};if(o)K.forEach(k=>{if(o[k]!==undefined)r[k]=JSON.parse(JSON.stringify(o[k]));});return r;};
const pon=(o,v,K)=>K.forEach(k=>{if(v[k]===undefined)delete o[k];else o[k]=JSON.parse(JSON.stringify(v[k]));});
const obj=m=>m&&(m.k=='p'?Pi(m.id):m.k=='n'?N(m.id):null);
const lista=()=>(ms.length?ms:sel?[sel]:[]).filter(m=>obj(m));
const nomT=t=>t=='te'?'unión de tubería':String(TY[t]||t).toLowerCase();
function copiar(m){const o=obj(m);if(!o)return;
 F=m.k=='p'?{v:1,k:'p',tag:o.tag||o.id,o:toma(o,PK),flu:toma(o.flu,FK),dia:o.dia,di:o.di}
  :{v:1,k:'n',t:o.type,st:(o.sp||{}).tipo||'',tag:o.tag||o.id,o:toma(o,NK),sp:toma(o.sp,SK.concat(SK2))};
 try{localStorage.setItem(LK,JSON.stringify(F));}catch(e){}
 say(`Formato copiado de ${F.tag}. Selecciona otro elemento, haz clic derecho sobre él y elige «Pegar formato».`);}
const sirve=m=>{const o=obj(m);return!!(F&&o&&m.k==F.k&&(m.k=='p'||o.type==F.t));};
function aplica(m,dia){const o=obj(m);
 if(m.k=='p'){pon(o,F.o,PK);const fl=Object.assign({},o.flu);pon(fl,F.flu||{},FK);if(Object.keys(fl).length)o.flu=fl;else delete o.flu;
  if(dia){o.dia=F.dia;if(F.di===undefined)delete o.di;else o.di=F.di;}return;}
 pon(o,F.o,NK);const sp=Object.assign({},o.sp);pon(sp,F.sp||{},SK);if((sp.tipo||'')===F.st)pon(sp,F.sp||{},SK2);if(Object.keys(sp).length||o.sp)o.sp=sp;}
function pegar(dia){const L=lista(),S1=L.filter(sirve);if(!S1.length)return;
 try{hs();}catch(e){}S1.forEach(m=>aplica(m,dia));try{panel();}catch(e){}draw();
 const x=L.length-S1.length;say(`Formato${dia?' y diámetro':''} de ${F.tag} pegado en ${S1.length==1?obj(S1[0]).tag||S1[0].id:S1.length+' elementos'}.${x?` ${x} no ${x==1?'es compatible y quedó':'son compatibles y quedaron'} igual.`:''} Ctrl+Z lo deshace.`);}
/* resumen de lo copiado, para saber qué se va a pegar */
function resumen(){if(!F)return'';const o=F.o;if(F.k=='n')return[nomT(F.t),F.st,o.mat].filter(Boolean).join(' · ');
 let pr='';try{if(/Acero|Cobre/i.test(o.mat||'')){const t=CP75.tr(o);pr=t.pa=='Ninguno'?'sin protección':t.pa;}}catch(e){}
 return[o.mat,pr,o.obra].filter(Boolean).join(' · ');}
/* ---------- menú ---------- */
const st=document.createElement('style');st.textContent=`#menu178{position:fixed;z-index:60;min-width:236px;max-width:310px;padding:5px;border-radius:10px;background:#0d1b2b;border:1px solid #2b5f96;box-shadow:0 10px 30px #000a;font:13px Inter,system-ui,Arial;color:#dbe9f7}#menu178[hidden]{display:none}
#menu178 .h{padding:5px 9px 7px;font-size:11.5px;opacity:.75;border-bottom:1px solid #22405f;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#menu178 button{display:block;width:100%;text-align:left;padding:7px 9px;border:0;border-radius:7px;background:none;color:inherit;font:inherit;cursor:pointer}
#menu178 button:hover:not(:disabled),#menu178 button:focus-visible{background:#1d4f86;outline:0}#menu178 button:disabled{opacity:.5;cursor:default}#menu178 small{display:block;font-size:11px;opacity:.75;margin:1px 0 0 23px}`;document.head.appendChild(st);
const M=document.createElement('div');M.id='menu178';M.hidden=true;M.setAttribute('role','menu');document.body.appendChild(M);M.addEventListener('contextmenu',e=>e.preventDefault());
const cierra=()=>{M.hidden=true;};
function abre(m,x,y){const L=lista(),o=obj(m),S1=L.filter(sirve),ya=F&&S1.length;
 const por=!F?'Primero copia el formato de otro elemento':ya?`De ${E(F.tag)}: ${E(resumen())}${S1.length<L.length?` · en ${S1.length} de ${L.length}`:''}`:`Lo copiado es de ${F.k=='p'?'una tubería':E(nomT(F.t))}; aquí no aplica`;
 const dd=F&&F.k=='p'&&ya&&S1.some(z=>obj(z).dia!=F.dia);
 M.innerHTML=`<div class="h">${L.length>1?L.length+' elementos seleccionados':E(o.tag||o.id)+' · '+(m.k=='p'?'tubería':E(nomT(o.type)))}</div><button role="menuitem" data-a="c">🖌️ Copiar formato${L.length>1?` de ${E(o.tag||o.id)}`:''}</button><button role="menuitem" data-a="p" ${ya?'':'disabled'}>📋 Pegar formato<small>${por}</small></button>${dd?`<button role="menuitem" data-a="d">📋 Pegar formato y diámetro<small>Pasa a ${E(F.dia)}"; cambia el cálculo</small></button>`:''}`;
 M.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;cierra();if(b.dataset.a=='c')copiar(m);else pegar(b.dataset.a=='d');};
 M.hidden=false;const r=M.getBoundingClientRect();M.style.left=Math.max(4,Math.min(x+3,innerWidth-r.width-6))+'px';M.style.top=Math.max(4,Math.min(y+3,innerHeight-r.height-6))+'px';}
/* elemento seleccionado bajo el puntero; una tubería gruesa se reconoce en todo su ancho */
function bajo(mx,my){const L=lista();if(!L.length)return null;const n=nodeAt(mx,my);let m=n&&L.find(z=>z.k=='n'&&z.id==n.id);if(m)return m;const h=pipeAt(mx,my);m=h&&L.find(z=>z.k=='p'&&z.id==h.p.id);if(m)return m;
 if(h||n&&n.type!='te')return null;
 return L.find(z=>{if(z.k!='p')return false;const p=Pi(z.id),a=N(p.a),b=N(p.b),A=P(a.x,a.y,a.z),B=P(b.x,b.y,b.z);return seg(mx,my,A[0],A[1],B[0],B[1]).d<=pw(p)/2+4;})||null;}
let dn=null;
addEventListener('pointerdown',e=>{if(!M.hidden&&!M.contains(e.target))cierra();dn=e.button==2&&e.target===cv&&e.pointerType!='touch'&&!(tool=='draw'&&start)?{x:e.clientX,y:e.clientY,mv:0}:null;},true);
addEventListener('pointermove',e=>{if(dn)dn.mv=Math.max(dn.mv,Math.hypot(e.clientX-dn.x,e.clientY-dn.y));},true);
addEventListener('pointerup',e=>{const d=dn;dn=null;if(!d||e.button!=2||d.mv>=4)return;setTimeout(()=>{const r=cv.getBoundingClientRect(),m=bajo(e.clientX-r.left,e.clientY-r.top);if(m)abre(m,e.clientX,e.clientY);},0);},true);
addEventListener('wheel',cierra,{capture:true,passive:true});addEventListener('resize',cierra);addEventListener('blur',cierra);
addEventListener('keydown',e=>{if(M.hidden)return;if(e.key=='Escape'){cierra();e.preventDefault();e.stopImmediatePropagation();return;}
 if(/^Arrow(Up|Down)$/.test(e.key)){const B=[...M.querySelectorAll('button:not(:disabled)')],i=B.indexOf(document.activeElement);B[(i+(e.key=='ArrowDown'?1:B.length+(i<0?0:-1)))%B.length].focus();e.preventDefault();e.stopImmediatePropagation();return;}
 if(!/^(Enter| |Tab)$/.test(e.key))cierra();},true);
root.FORMATO178={copiar,pegar,sirve,abre,cierra,formato:()=>F};
})(window);
