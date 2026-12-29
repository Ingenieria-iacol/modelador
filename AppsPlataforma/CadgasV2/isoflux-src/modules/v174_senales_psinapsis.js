/* ===== V44.3 · Psinapsis explica las líneas y los símbolos del dibujo =====
   Responde preguntas como «¿qué significa la línea roja?» o «¿por qué la válvula tiene un círculo rojo?» con la explicación, los
   elementos del plano abierto que la tienen y un botón para ir a ellos. También los cuenta en «Avisos del dibujo».
   No calcula nada por su cuenta: usa las mismas condiciones con las que el dibujo pinta cada señal
   (traslape: realHalf en draw · sin protección: DIB82.desprot · círculo rojo: ELEC90). Solo informa; no cambia el plano. */
(function(root){
'use strict';
const Q=root.PS79;if(!Q||!Q.regla||typeof S==='undefined')return;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cm=v=>(Math.round(v*1000)/10).toLocaleString('es-CO'),pl=(n,a,b)=>'<b>'+n+'</b> '+(n===1?a:b),tag=o=>o.tag||o.id;
const visto=p=>!(root.CAPOFF&&CAPOFF(p));
/* tramos donde la mitad de la pieza de cada extremo suma más que el tramo: la misma cuenta que pinta la línea roja */
const traslapes=()=>S.pipes.filter(visto).map(p=>{const a=N(p.a),b=N(p.b);if(!a||!b)return null;const L=len(p),f=realHalf(a)+realHalf(b)-L;return f>.01?{p,a,b,L,f}:null;}).filter(Boolean).sort((x,y)=>y.f-x.f);
const sinProt=()=>root.DIB82?S.pipes.filter(p=>visto(p)&&DIB82.desprot(p)):[];
const electricos=()=>{try{return ELEC90.revisar(true).filter(x=>x.el&&x.el.length);}catch(e){return[];}};
const ir=(k,o)=>{try{V26buscar.ir({k,id:o.id,tag:tag(o),tipo:k==='p'?'tramo':'componente'});}catch(e){sel={k,id:o.id};ms=[];try{panel();}catch(_){}draw();}};
const raya=(c,d,dos)=>`<svg width="44" height="14" viewBox="0 0 44 14" style="vertical-align:middle;margin-right:6px" aria-hidden="true"><path d="M1 ${dos?2:4}H43${dos?'M1 12H43':''}" stroke="${c}" stroke-width="1.6" stroke-dasharray="${d}"/><path d="M1 ${dos?7:10}H43" stroke="#aebccd" stroke-width="4"/></svg>`,
 vert='<svg width="44" height="14" viewBox="0 0 44 14" style="vertical-align:middle;margin-right:6px" aria-hidden="true"><path d="M8 1V13M22 1V13M36 1V13" stroke="#b07c40" stroke-width="1.6" stroke-dasharray="2 2"/></svg>',
 bola='<svg width="16" height="16" viewBox="0 0 16 16" style="vertical-align:middle;margin-right:6px" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#ff5252"/><path d="M8 4v5M8 11.500v.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const mas=(n,m)=>n>m?`<li>y ${n-m} más</li>`:'';
const pieza=n=>n.type==='te'||n.type==='consumo'?'':(typeof TY!=='undefined'&&TY[n.type]||n.type)+' '+tag(n);

function rTras(P){const T=traslapes(),mio=P&&T.find(x=>x.p.id===P.id);
 let h=`<p>${raya('#ff5a5a','3 3')}<b>Línea roja de puntos finos, a un solo lado del tubo:</b> alerta de traslape. Las piezas de los extremos del tramo, como válvulas, bridas o uniones, suman más largo que el tramo dibujado.</p><p>Se quita alargando el tramo o separando las piezas. Se usan medidas típicas de cada pieza, no las del fabricante: si las reales caben, tómala como una advertencia.</p>`;
 const f=x=>{const z=[pieza(x.a),pieza(x.b)].filter(Boolean).join(' y ');return`<b>${E(tag(x.p))}</b> mide ${cm(x.L)} cm y le faltan ${cm(x.f)} cm${z?' para '+E(z):''}`;};
 if(P)h+=mio?`<p>${f(mio)}.</p>`:`<p>El tramo <b>${E(tag(P))}</b> no tiene esta alerta.</p>`;
 else h+=T.length?`<p>En este plano la tiene${T.length===1?'':'n'} ${pl(T.length,'tramo','tramos')}:</p><ul>${T.slice(0,5).map(x=>'<li>'+f(x)+'</li>').join('')}${mas(T.length,5)}</ul>`:'<p class="ok">En este plano ningún tramo la tiene.</p>';
 const d=mio||(!P&&T[0]);return{h,a:d?[Q.btn('📍 Ir a '+E(tag(d.p)),()=>ir('p',d.p))]:[]};}
function rProt(P){const T=sinProt(),mio=P&&T.some(p=>p.id===P.id),on=root.DIB82&&DIB82.on();
 let h=`<p>${raya('#ff6228','6 4',1)}<b>Líneas naranjas a ambos lados del tubo:</b> tubería metálica nueva sin recubrimiento anticorrosivo asignado.</p><p>Se quitan al seleccionar el tubo y elegir en sus propiedades la protección que lleva: pintura, galvanizado, cinta u otra.</p>`;
 if(P)h+=`<p>El tramo <b>${E(tag(P))}</b> ${mio?'está sin protección asignada.':'no tiene este aviso.'}</p>`;
 else h+=T.length?`<p>En este plano ${T.length===1?'está':'están'} así ${pl(T.length,'tramo','tramos')}: ${T.slice(0,10).map(p=>E(tag(p))).join(', ')}${T.length>10?' y '+(T.length-10)+' más':''}.</p>`:'<p class="ok">En este plano ningún tramo está sin protección.</p>';
 if(!on&&T.length)h+='<p>Ahora no se ven, porque «🛡️ Protección» está apagada en Vista.</p>';
 const d=mio?P:(!P&&T[0]);return{h,a:d?[Q.btn('📍 Ir a '+E(tag(d)),()=>ir('p',d))]:[]};}
function rElec(X){const L=electricos(),de=id=>L.filter(x=>x.el.some(r=>r.id===id)),li=x=>`<li><b>${E(x.t)}</b><br><span class="u79">→ ${E(x.sug)}</span></li>`;
 let h=`<p>${bola}<b>Círculo rojo con «!»:</b> aviso eléctrico o de telemetría. A ese elemento le falta una conexión o tiene una con error. No se refiere a la tubería ni al gas.</p>`;
 const M=X.length?X.flatMap(n=>de(n.id)).filter((x,i,a)=>a.indexOf(x)===i):L;
 if(X.length&&!M.length)h+=`<p class="ok">${X.length===1?'<b>'+E(tag(X[0]))+'</b> no tiene':'Esos elementos no tienen'} avisos eléctricos.</p>`+(L.length?`<p>En el resto del plano hay ${pl(L.length,'aviso','avisos')}.</p>`:'');
 else h+=M.length?`<p>${X.length===1?'En <b>'+E(tag(X[0]))+'</b>':'En este plano'} hay ${pl(M.length,'aviso','avisos')}:</p><ul>${M.slice(0,5).map(li).join('')}${mas(M.length,5)}</ul>`:'<p class="ok">En este plano no hay avisos eléctricos.</p>';
 const r=M[0]&&M[0].el[0],a=[];if(r)a.push(Q.btn('📍 Ir al primero',()=>{const n=r.k==='n'&&N(r.id);n?ir('n',n):ELEC90.ir(r);}));if(L.length)a.push(Q.btn('🔎 Revisar conexiones',()=>ELEC90.revisarUI()));return{h,a};}
function rProy(){const v=!!((root.PISO24&&PISO24.sup())||(root.PLOMOS39&&PLOMOS39()));
 return{h:`<p>${vert}<b>Líneas punteadas verticales:</b> son de proyección y no avisan ningún error.</p><ul><li><b>Naranja oscuro o café:</b> van de un tramo que está bajo el nivel del piso hasta la superficie, y la línea horizontal muestra su recorrido sobre el terreno.</li><li><b>Azules:</b> los plomos, que marcan la altura de cada punto.</li></ul><p>${v?'Se ocultan':'Ahora están ocultas. Se muestran'} con el botón del ojo de la barra inferior.</p>`,a:[Q.btn(v?'Ocultarlas':'Mostrarlas',()=>{const b=document.querySelector('[data-k=proy]');if(b&&b.classList.contains('on')===v)b.click();})]};}
const flujo=()=>typeof sim!=='undefined'&&sim?'<p>Como la simulación está encendida, los trazos rojos que se mueven sobre el tubo muestran el sentido del flujo.</p>':'';
function rTodo(){const t=traslapes().length,p=sinProt().length,e=electricos().length,f=(n)=>n?` En este plano: ${n}.`:' En este plano no hay.';
 return{h:`<p>Estas son las señales de consulta más frecuente:</p><p>${raya('#ff5a5a','3 3')}<b>Roja fina, a un lado del tubo:</b> las piezas no caben en el tramo.${f(t)}</p><p>${raya('#ff6228','6 4',1)}<b>Naranja, a ambos lados:</b> tubo metálico sin protección anticorrosiva.${f(p)}</p><p>${bola}<b>Círculo rojo con «!»:</b> conexión eléctrica o de telemetría por corregir.${f(e)}</p><p>${vert}<b>Punteadas verticales:</b> proyección al nivel del piso. No son un error.</p>${flujo()}<p>Las demás señales, símbolos y colores están en la tabla completa.</p>`,a:API.boton?[API.boton()]:[],c:['¿Qué significa la línea roja?','¿Qué significan las líneas naranjas?','¿Qué significa el círculo rojo?']};}

const LIN=/\b(lineas?|rayas?|rayitas?|trazos?|contornos?|puntead[oa]s?|discontinu[oa]s?)\b/,CIR=/\b(circulos?|bolitas?|bolas?|puntos?|simbolos?|iconos?|globos?|exclamacion|admiracion)\b/,ROJ=/\broj[oa]s?\b/,NAR=/\b(naranjas?|anaranjad[oa]s?)\b/;
const FAM=/\b(rayas?|rayitas?|lineas?|trazos?|contornos?|puntead[oa]s?|discontinu[oa]s?|circulos?|bolitas?|bolas?|puntos?|simbolos?|iconos?|globos?|exclamacion|admiracion|traslapes?|traslapan?|leyenda|colores|senales|sin proteccion|sin recubrimiento|no caben?|plomos?)\b/;
Q.regla('senales',/(?:)/,(q,Ent)=>{
 if(API.esTabla&&API.esTabla(q))return API.abrirT();
 const fam=FAM.test(q);
 if(fam){const r=propias(q,Ent);if(r)return r;}
 return API.responde?API.responde(q):null;
},1.4);
function propias(q,Ent){
 /* de qué elemento habla: el que nombra o, si dice «esta válvula» o «este tubo», el seleccionado */
 let X=(Ent||[]).slice();const s=typeof sel!=='undefined'&&sel;if(s&&(s.k==='n'||s.k==='p')&&(!X.length||X.some(x=>x.gen&&x.id===s.id))&&/\b(es[ae]|est[ae]|aqui|ahi)\b/.test(q)){const o=s.k==='n'?N(s.id):Pi(s.id);if(o)X=[{k:s.k,id:s.id,o}];}
 const T=X.filter(x=>x.k==='p'&&Pi(x.id)).map(x=>Pi(x.id))[0]||null,Ns=X.filter(x=>x.k==='n'&&N(x.id)).map(x=>N(x.id));
 if(/\btraslap|no caben?\b/.test(q))return rTras(T);
 if(/\bsin (proteccion|recubrimiento)\b/.test(q))return rProt(T);
 if(/\b(exclamacion|admiracion)\b/.test(q)||(CIR.test(q)&&ROJ.test(q)&&!LIN.test(q))){const r=rElec(Ns);if(API.boton){r.h+='<p class="u79">Si es un punto rojo pequeño sin «!», es un mantenimiento vencido; si es un aro con «!», una norma que no se cumple.</p>';r.a.push(API.boton('▦ Ver todos los rojos','rojo'));}return r;}
 const li=LIN.test(q);
 if(/\bplomos?\b/.test(q)&&!/\bplomo (de|en)\b/.test(q)||li&&(/\b(proyeccion|verticales|vertical|cafes?|marron(es)?)\b/.test(q)||/\bpuntead/.test(q)&&/\bazul/.test(q)))return rProy();
 if(li&&ROJ.test(q)&&NAR.test(q)||li&&ROJ.test(q)&&/\b(ambos|dos|cada) lados?\b/.test(q)){const a=rTras(T),b=rProt(T);return{h:a.h+b.h,a:[...a.a,...b.a]};}
 if(li&&ROJ.test(q)){const r=rTras(T);r.h+=flujo()+'<p class="u79">Si va a ambos lados del tubo y es más anaranjada, es otro aviso: tubería sin protección.</p>';r.c=['¿Qué significan las líneas naranjas?','¿Qué significa el círculo rojo?'];return r;}
 if(li&&NAR.test(q)){const r=rProt(T);r.h+='<p class="u79">Si son verticales y punteadas, son las líneas de proyección al nivel del piso y no avisan ningún error.</p>';r.c=['¿Qué son las líneas verticales?','¿Qué significa la línea roja?'];return r;}
 {const r=API.responde&&API.buscar(q).length&&API.responde(q);if(r)return r;}
 if(/\b(leyenda|que (significan?|son|indican?|quieren? decir)|explica(me)?)\b/.test(q)&&(li&&!/\b(tuberia|gas|agua|suministro|produccion|electrica)\b/.test(q)||/\b(leyenda|simbolos?|iconos?|colores|senales)\b/.test(q)))return rTodo();
 return null;/* no es una de estas: la busca la tabla y, si tampoco, responden los demás temas */
}

/* ───── en «Avisos del dibujo» ───── */
const cont=document.querySelector('#av172 .c');let fir='';
if(cont&&root.CHOQUES){const b=document.createElement('div');b.className='f s174';b.hidden=true;b.innerHTML='<b></b><div class="k"></div>';cont.insertBefore(b,cont.querySelector('.t'));
 const partes=()=>[[traslapes().length,'tramo donde no caben las piezas','tramos donde no caben las piezas','¿Qué significa la línea roja?'],[sinProt().length,'tramo sin protección anticorrosiva','tramos sin protección anticorrosiva','¿Qué significan las líneas naranjas?']].filter(x=>x[0]);
 let P=[];CHOQUES.mas=()=>P.map(x=>x[0]+' '+(x[0]===1?x[1]:x[2])).join(' · ');
 b.onclick=e=>{const c=e.target.closest('[data-q]');if(c){document.getElementById('av172').open=false;/* que se vea la respuesta */Q.preguntar(P[+c.dataset.q][3]);}};
 const mira=()=>{if(document.hidden)return;try{P=S.nodes.length?partes():[];const f=CHOQUES.mas();if(f===fir)return;fir=f;b.hidden=!P.length;b.querySelector('b').textContent='Señales en el dibujo';b.querySelector('.k').innerHTML=P.map((x,i)=>`<button type="button" data-q="${i}" title="Ver qué significa y dónde está">${x[0]} ${x[0]===1?x[1]:x[2]}</button>`).join('');CHOQUES.avisos();}catch(e){API.error=e.message;}};
 setInterval(mira,2500);}
const API=root.SENALES={error:null,traslapes,sinProt};
})(window);
