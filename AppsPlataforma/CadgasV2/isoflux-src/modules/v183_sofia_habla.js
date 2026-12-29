/* v183 · SofI.A. habla con su voz oficial (V45.9; el video en la ventana grande viene de la V44.7)
   Cada respuesta trae una o varias claves; cada clave es un video corto con la voz ya grabada y los labios sincronizados
   por fonemas (isoflux-img/sofia_voz/<clave>.mp4). Con la voz apagada se reproduce el mismo video en silencio.
   Nunca usa la voz del navegador. Las cifras quedan escritas en el chat. Voz creada a partir de OpenSLR 72 (© Google, CC BY-SA 4.0). */
(function(root){
'use strict';
const $=i=>document.getElementById(i),box=$('ps79');if(!box||!root.SOFIA180)return;
const DIR="isoflux-img/sofia_voz/",HABLA="isoflux-img/sofia_habla.mp4",REPOSO="isoflux-img/sofia_reposo.mp4",FOTO="isoflux-img/sofia_reposo.jpg";
const F=/*FRASES*/{
"dia": "Buenos días. Soy SofI.A., la voz de Psinapsis.",
"tarde": "Buenas tardes. Soy SofI.A., la voz de Psinapsis.",
"noche": "Buenas noches. Soy SofI.A., la voz de Psinapsis.",
"con_dibujo": "He leído su dibujo y estoy lista para analizarlo con usted.",
"sin_dibujo": "Aún no hay elementos en el dibujo. Cuando inicie, lo acompañaré con el análisis.",
"hola": "Con gusto le atiendo. ¿Qué aspecto del proyecto desea revisar?",
"quien": "Soy SofI.A., la voz de Psinapsis. Relaciono cada elemento del dibujo con su cálculo hidráulico, su costo, su lugar en el plan de obra y las normas que le aplican.",
"ayuda": "Puede consultarme datos del dibujo, revisiones, costos, programación de obra y uso del programa. En pantalla le presento algunos ejemplos.",
"gracias": "Con mucho gusto. Quedo atenta a sus consultas.",
"abrir": "La ventana solicitada ya está abierta.",
"resumen": "Le presento el resumen de la red.",
"cumple": "La red cumple los límites de velocidad y de caída de presión configurados.",
"criticos": "Identifiqué puntos críticos que requieren su atención.",
"presion_punto": "Esta es la presión calculada en el punto consultado.",
"eq_cumple": "El equipo recibe la presión mínima que requiere para operar.",
"eq_no": "La presión es insuficiente para la operación del equipo.",
"presiones": "Le presento la presión que recibe cada equipo.",
"todas_ok": "Todos los equipos reciben la presión que requieren.",
"alguna_no": "Al menos un equipo recibe una presión inferior a la requerida.",
"caudal_punto": "Este es el caudal calculado en el elemento consultado.",
"caudal": "Este es el caudal que demanda la red.",
"fuente_ok": "La fuente dispone de capacidad suficiente.",
"fuente_no": "La capacidad de la fuente es insuficiente para la demanda actual.",
"velocidad": "Estas son las velocidades del fluido en la red.",
"vel_ok": "La velocidad se mantiene dentro del límite configurado.",
"vel_no": "La velocidad supera el límite configurado.",
"caida": "Este es el tramo crítico de la red, con su caída de presión acumulada.",
"caida_ok": "La caída de presión se encuentra dentro del valor admitido.",
"caida_no": "La caída de presión excede el valor admitido.",
"longitud": "Le presento las cantidades de tubería, por material y diámetro.",
"tramo": "Estas son las características del tramo consultado.",
"equipos": "Esta es la relación de equipos del proyecto, con sus datos de consumo.",
"sin_equipos": "Aún no hay equipos con consumo en el dibujo.",
"costos": "Este es el presupuesto estimado del proyecto.",
"sin_precio": "Algunos elementos aún no tienen precio, por lo cual el total está incompleto.",
"plan": "Le presento el plan de trabajo, con sus fechas y su duración.",
"sin_plan": "Aún no hay un plan de trabajo. Es posible generarlo a partir de las cantidades del dibujo.",
"revision_ok": "Concluí la revisión y no encontré observaciones.",
"revision": "Concluí la revisión. En pantalla encontrará las observaciones y las recomendaciones.",
"correcciones": "Las correcciones fueron aplicadas y quedaron en el registro de revisiones.",
"normas": "Esta es la información normativa disponible en el proyecto. El cumplimiento debe validarlo el profesional responsable.",
"sin_normas": "La librería de normas del proyecto está vacía. Cargue una norma para identificar los requisitos aplicables.",
"ecuacion": "Esta es la ecuación de flujo que utiliza el cálculo actual.",
"fluido": "Estas son las propiedades del fluido del proyecto.",
"sim": "La simulación muestra el comportamiento de la red durante veinticuatro horas.",
"fuente": "Esta es la fuente de suministro de la red.",
"sin_fuente": "No hay una fuente de suministro definida. Seleccione el nodo de entrada y márquelo como fuente.",
"riesgos": "Estos son los peligros principales de la obra, según las actividades del plan.",
"corrosion": "Esta es la condición de los tramos enterrados y de su protección contra la corrosión.",
"soportes": "Esta es la soportería declarada en el proyecto.",
"spt": "Este es el resultado del sistema de puesta a tierra.",
"elec_ok": "Las conexiones eléctricas y de telemetría están completas.",
"elec_no": "Encontré observaciones en las conexiones eléctricas y de telemetría.",
"proceder": "Esta función ejecuta el análisis completo y reúne los documentos de la entrega.",
"guia": "Esta es la información correspondiente en la guía de uso.",
"elemento": "Este es el elemento consultado. Lo he señalado en pantalla.",
"presentar": "He preparado la presentación del proyecto para el destinatario indicado.",
"sin_red": "Aún no hay una red dibujada. Cuando la trace, podré analizarla.",
"sin_calculo": "No fue posible resolver la red. Verifique la fuente de suministro y la conexión de los tramos.",
"sin_flujo": "El elemento consultado no recibe flujo en el cálculo actual.",
"no_entendi": "No logré interpretar la consulta. Le sugiero formularla de otra manera o indicar el nombre de un elemento.",
"error": "Se presentó un inconveniente al leer esta parte del dibujo. Por favor, intente de nuevo.",
"respuesta": "La información solicitada se encuentra en pantalla.",
"respuesta2": "Este es el resultado de su consulta.",
"conversion": "Esta es la equivalencia solicitada.",
"dibujo": "La orden fue ejecutada en el dibujo.",
"senal": "Este es el significado de la señal consultada.",
"choques": "Encontré interferencias entre tuberías. Es necesario revisarlas.",
"lectura": "El modo de lectura está activo. Para modificar el dibujo, pase al modo de edición.",
"ubicacion": "Esta es la ubicación registrada del proyecto."
}/*FIN*/;
/* reglas cuyo nombre no coincide con el de su frase */const AL={saludo:'hola',soporte:'soportes',senales:'senal',mapa188:'ubicacion'};
const css=document.createElement('style');css.textContent=`#so183{display:none}@media ${window.MOVIL?'all':'(min-width:900px)'}{body.sa183 #so183{display:block;grid-area:2/1/7/2;position:relative;overflow:hidden;background:#0a0f1c;border-right:1px solid var(--bd);min-width:0}}
#so183 video,#so183 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#so183 .h{opacity:0;transition:opacity .16s}#so183.habla .h.ya{opacity:1}
#so183 .p{position:absolute;left:0;right:0;bottom:0;padding:46px 14px 14px;background:linear-gradient(transparent,#070b14e6 45%);display:flex;flex-direction:column;gap:9px;align-items:flex-start}
#so183 .p p{margin:0;font-size:14px;line-height:1.45;color:#eef5ff;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}#so183 .p button{font-size:12.5px;padding:6px 12px;background:#11223ae6;border-color:#2f6fcf}#so183 .p button.on{background:#1f4c80}`;document.head.appendChild(css);
const so=document.createElement('div');so.id='so183';so.innerHTML='<img alt="SofI.A."><video class="r" muted loop playsinline preload="none" aria-hidden="true"></video><video class="h" playsinline preload="none" aria-hidden="true"></video><video class="h" playsinline preload="none" aria-hidden="true"></video><div class="p"><p aria-hidden="true"></p><button type="button"></button></div>';box.append(so);
const im=so.querySelector('img'),r=so.querySelector('.r'),H=[...so.querySelectorAll('.h')],tx=so.querySelector('p'),bv=so.querySelector('button'),v0=$('ps79v');
let ve=false,tm=0,tk=0,lista=false,hablando=false,conVoz=false,turno=0,otra=0,clave='';const quieta=matchMedia('(prefers-reduced-motion:reduce)');
r.muted=true;r.onerror=()=>{r.style.display='none';};
const toca=v=>{const q=v.play();return q&&q.catch?q:Promise.resolve();};
function corre(){const a=ve&&!document.hidden&&!quieta.matches;if(a&&!lista){lista=true;im.src=FOTO;r.src=REPOSO;}else if(ve&&!im.src)im.src=FOTO;
 if(a)toca(r).catch(()=>{});else r.pause();so.classList.toggle('habla',a&&hablando);}
const boton=()=>{const on=v0.textContent==='🔊';bv.textContent=on?'🔊 Voz activa':'🔇 Activar la voz';bv.classList.toggle('on',on);bv.title=on?'Silenciar a SofI.A.':'Escuchar a SofI.A.';};
bv.onclick=()=>v0.click();new MutationObserver(boton).observe(v0,{childList:true,characterData:true,subtree:true});boton();
/* algunos teléfonos solo dejan sonar un video que se cargó con un toque */
const suelta=()=>{removeEventListener('pointerdown',suelta,true);if(!hablando)H.forEach(v=>{try{v.load();}catch(e){}});};addEventListener('pointerdown',suelta,true);
function calla(){tk++;clearTimeout(tm);hablando=false;conVoz=false;clave='';tx.textContent='';H.forEach(v=>{v.onended=v.onerror=v.onplaying=null;v.pause();v.classList.remove('ya');});corre();}
const url=c=>DIR+c+'.mp4',pon=(v,s)=>{if(v.getAttribute('src')!==s){v.preload='auto';v.src=s;}};
/* di(claves, sonido): reproduce una tras otra las frases de la respuesta */
function di(cl,son){calla();let L=[].concat(cl).map(c=>AL[c]||c).filter(c=>F[c]);if(!L.length)L=[otra++%2?'respuesta2':'respuesta'];
 const vis=ve&&!document.hidden;if(document.hidden)return;const k=tk;if(!son&&!vis){/* al abrir, la ventana aún se está acomodando */tm=setTimeout(()=>{if(k===tk&&ve)di(L,false);},250);return;}hablando=true;conVoz=!!son;let n=0;
 const sig=()=>{if(k!==tk)return;clearTimeout(tm);if(n>=L.length){calla();return;}
  const c=L[n++],v=H[turno],w=H[turno=1-turno];clave=c;tx.textContent=F[c];const paso=()=>{if(k===tk&&clave===c)sig();},dura=Math.max(1500,F[c].length*70);
  if(quieta.matches&&!son){tm=setTimeout(paso,dura);return;}
  const falla=()=>{if(k!==tk||clave!==c)return;v.onended=v.onerror=null;v.muted=true;v.loop=true;pon(v,HABLA);toca(v).catch(()=>{});clearTimeout(tm);tm=setTimeout(paso,dura);};
  v.loop=false;v.muted=!son;v.onended=()=>setTimeout(paso,L[n]?120:0);v.onerror=falla;v.onplaying=()=>{if(k!==tk)return;v.classList.add('ya');w.classList.remove('ya');if(v.loop)return;clearTimeout(tm);tm=setTimeout(paso,(v.duration||8)*1000+6000);/* por si la red se corta a mitad de frase */if(L[n]){w.onended=w.onerror=w.onplaying=null;pon(w,url(L[n]));}};
  pon(v,url(c));if(v.readyState)try{v.currentTime=0;}catch(e){}
  tm=setTimeout(falla,9000);corre();
  toca(v).catch(e=>{if(k!==tk||clave!==c)return;if(e.name==='NotAllowedError'&&!v.muted){v.muted=true;toca(v).catch(falla);}else if(e.name!=='AbortError')falla();});};
 sig();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)calla();else corre();});if(quieta.addEventListener)quieta.addEventListener('change',corre);
root.SOFIA183={di,calla,frases:F,ve:v=>{ve=v;/* a un lado sigue sonando; plegada o cerrada, calla */if(!v&&!(conVoz&&box.classList.contains('open')&&!box.classList.contains('oculto')))calla();else corre();},estado:()=>({ve,hablando,voz:conVoz,clave,texto:tx.textContent})};
root.SOFIA183.ve(document.body.classList.contains('sa183'));
})(window);
