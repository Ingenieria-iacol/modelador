/* v186 · Iterar desde Psinapsis, en vivo (V45.1; V45.2: un solo botón «Iterar» y conversación transparente)
   Como en las transmisiones de las redes: la conversación pasa sobre el video de Sofía y su columna queda libre para el dibujo. Al iterar,
   ese puesto lo toma el panel de la simulación (el mismo #simp de siempre, con sus mismos botones) y el flujo se mueve en el visor.
   Solo cambia de lugar lo que ya existe: no toca el cálculo ni la iteración, y al salir todo vuelve a donde estaba.
   El modo en vivo dura lo que dura la iteración: por defecto, y al detenerla, queda el chat en su columna. Vive en la barra de Sofía, que solo existe en la ventana grande (900 px o más). */
(function(root){
'use strict';
const $=i=>document.getElementById(i),A=root.SOFIA180,box=$('ps79'),so=$('so183'),bs=$('bsim'),cw=$('cw');if(!A||!box||!so||!bs||!cw)return;
try{localStorage.removeItem('iso_vivo186');}catch(e){}
const V='body.sa183.vivo186';
const css=document.createElement('style');css.textContent=`#bo186{display:flex;flex-wrap:wrap;gap:6px}
@media ${window.MOVIL?'all':'(min-width:900px)'}{${V} #ps79{grid-template:auto auto auto auto minmax(0,1fr) auto auto/minmax(290px,31%) 0 minmax(240px,1fr)}${V}.it186 #ps79{grid-template-columns:minmax(min(292px,34%),28%) minmax(min(272px,35%),28%) minmax(220px,1fr)}
${V} #ps79 .hd{grid-area:1/1/2/-1}${V} #so183{grid-area:2/1/8/2;z-index:0}${V} #vi180{grid-area:2/3/8/4}${V}:not(.it186) #vi180{border-left:0}
${V} #ps79 .n182,${V} #ps79 #av172,${V} #ps79 .msgs,${V} #ps79 .chips,${V} #ps79 .bar,${V} #ps79 #bo186,${V} #ps79 #gu182{position:relative;z-index:1;min-width:0}
${V} #ps79 .n182{grid-area:2/1;background:none;padding:5px 4px 0;gap:1px}${V} #ps79 .n182 button{font-size:11.5px;padding:6px 1px;overflow:hidden;text-overflow:ellipsis}
${V}.it186 #ps79 .n182{gap:0;padding:5px 2px 0}${V}.it186 #ps79 .n182 button{font-size:10.5px;padding:6px 0}${V} #ps79 #av172{grid-area:3/1;background:none}${V} #ps79 #bo186{grid-area:4/1;padding:8px 10px 0;gap:5px}${V} #bo186 button{font-size:12px;padding:5px 7px}
${V} #ps79 .msgs{grid-area:5/1;align-self:end;max-height:min(64%,460px);background:none;padding-top:26px;-webkit-mask-image:linear-gradient(transparent,#000 30px);mask-image:linear-gradient(transparent,#000 30px)}
${V} #ps79 .msgs>*{background:none;border-color:#ffffff30;box-shadow:none}${V} #ps79 .msgs>.u{border-color:#7db4ff}${V} #ps79 :is(.n182,#av172,.msgs,.chips),${V} #ps79 :is(.n182,#av172,.msgs,.chips) *{color:#fff;opacity:1;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 8px #000c}
${V} #ps79 .chips{grid-area:6/1;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;background:none;border:0}${V} #ps79 .chips>*{flex:none;background:#0000}
${V} #ps79 .bar{grid-area:7/1;margin:4px 8px 8px;background:none}${V} #ps79 #gu182{grid-area:3/1/8/2;background:#0c121cf5}
${V} #so183 .p{display:none}${V} #so183::after{content:'';position:absolute;inset:0;background:linear-gradient(#070b14b8,#070b1494 22%,#070b14a8 45%,#070b14c8)}
${V} #ps79 #simp{grid-area:2/2/8/3;position:relative!important;left:0!important;top:0!important;width:auto!important;height:auto!important;min-width:0;min-height:0;max-width:none!important;max-height:none!important;resize:none;border:0;border-left:1px solid var(--bd);border-radius:0;box-shadow:none;z-index:1;pointer-events:auto}
${V} #ps79 #simp header{cursor:default;touch-action:auto;flex-wrap:wrap}${V} #ps79 #simp header b{flex:1 1 calc(100% - 60px)}${V} #ps79 #simp header #sp_x{order:-1}${V} #ps79 #simp header b{order:-2}${V} #ps79 #simp :is(.simpmax,#sp_min){display:none}${V} #ps79 #simp header b{font-size:12.5px}}
#bo186 button{font-size:12.5px;padding:6px 12px;background:#11223ae6;border-color:#2f6fcf}#bo186 button.on{background:#1f4c80}#bo186 .it.on{background:#c62828;border-color:#ff6b6b;color:#fff}`;document.head.appendChild(css);

/* los botones de Sofía van juntos: voz e iterar */
const pie=so.querySelector('.p'),bo=document.createElement('div');bo.id='bo186';bo.append(pie.querySelector('button'));
const bi=document.createElement('button');bi.type='button';bi.className='it';bo.append(bi);pie.append(bo);
const itera=()=>{try{return!!sim;}catch(e){return false;}};
const ampliado=()=>document.body.classList.contains('gr184'),grande=()=>document.body.classList.contains('sa183');

/* ---------- acomodar ---------- */
const marca=document.createComment('simp');let en=false,con=false,pend=0;
function pon(){const B=document.body.classList,v=itera()&&grande()&&!ampliado(),s=$('simp'),i=v&&!!s;
 bi.classList.toggle('on',itera());bi.textContent=itera()?'■ Detener':'▶ Iterar';bi.setAttribute('aria-pressed',itera());bi.title=itera()?'Detener la simulación y volver al chat':'Poner la red a funcionar: el chat pasa sobre el video y su espacio lo ocupa la simulación';
 if(v===en&&i===con)return;const cambia=v!==en;en=v;con=i;
 if(cambia){B.toggle('vivo186',v);if(v)box.append(bo);else pie.append(bo);A.flujo=v;}
 B.toggle('it186',i);
 if(s){if(i&&s.parentNode===cw){cw.insertBefore(marca,s);box.append(s);}else if(!i&&s.parentNode===box){if(marca.parentNode)marca.replaceWith(s);else cw.append(s);}}
 if(cambia&&v){const m=box.querySelector('.msgs');if(m)m.scrollTop=m.scrollHeight;}
 requestAnimationFrame(()=>{const t=A.visor();if(!t||!grande())return;if(t.todo)A.todo(t.yaw,t.pit);else A.pinta();});if(i)anima();}
const pronto=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;pon();});};
bi.onclick=()=>{bs.click();pronto();};
new MutationObserver(pronto).observe(document.body,{attributes:true,attributeFilter:['class']});new MutationObserver(pronto).observe(bs,{attributes:true,attributeFilter:['class']});

/* ---------- el flujo se mueve en el visor ---------- */
/* al ritmo que aguante el equipo: dibujar el visor nunca toma más de un cuarto del tiempo */
let rz=0,ult=0,paso=80;const nada=()=>{};
function anima(){if(!rz)rz=requestAnimationFrame(cuadro);}
function cuadro(t){rz=0;if(!con||!itera())return;if(!document.hidden&&A.visor()&&A.puesta()&&t-ult>=paso){const a=performance.now();A.pinta(true,nada);const d=performance.now()-a;ult=t;paso=Math.max(80,Math.min(2000,d*4));}anima();}

/* ---------- el panel de la simulación, puesto en la ventana ---------- */
const dentro=e=>con&&e.target.closest&&e.target.closest('#ps79 #simp');
/* «Ver» e «Ir a la fuente» llevan el visor, no el dibujo que está detrás */
addEventListener('click',e=>{const s=dentro(e);if(!s)return;const b=e.target.closest('[data-ver],[data-src71]');if(!b||!root.NAVEGA184)return;e.preventDefault();e.stopImmediatePropagation();NAVEGA184.lleva({k:'n',id:b.dataset.ver||b.dataset.src71});},true);
/* en este puesto el panel no se arrastra */
addEventListener('pointerdown',e=>{if(dentro(e)&&e.target.closest('header')&&!e.target.closest('button'))e.stopPropagation();},true);

root.VIVO186={estado:()=>({en,con,paso})};
pon();
})(window);
