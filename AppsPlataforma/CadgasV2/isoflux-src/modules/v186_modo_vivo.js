/* v186 · Modo en vivo de Psinapsis (V45.1)
   Como en las transmisiones de las redes: la conversación pasa sobre el video de Sofía y su columna queda libre para el dibujo. Al iterar,
   ese puesto lo toma el panel de la simulación (el mismo #simp de siempre, con sus mismos botones) y el flujo se mueve en el visor.
   Solo cambia de lugar lo que ya existe: no toca el cálculo ni la iteración, y al salir todo vuelve a donde estaba.
   Se recuerda en iso_vivo186. Vive en la barra de Sofía, que solo existe en la ventana grande (900 px o más). */
(function(root){
'use strict';
const $=i=>document.getElementById(i),A=root.SOFIA180,box=$('ps79'),so=$('so183'),bs=$('bsim'),cw=$('cw');if(!A||!box||!so||!bs||!cw)return;
let quiere=false;try{quiere=localStorage.getItem('iso_vivo186')==='1';}catch(e){}
const V='body.sa183.vivo186';
const css=document.createElement('style');css.textContent=`#bo186{display:flex;flex-wrap:wrap;gap:6px}
@media(min-width:900px){${V} #ps79{grid-template:auto auto auto auto minmax(0,1fr) auto auto/minmax(290px,31%) 0 minmax(240px,1fr)}${V}.it186 #ps79{grid-template-columns:minmax(min(292px,34%),28%) minmax(min(272px,35%),28%) minmax(220px,1fr)}
${V} #ps79 .hd{grid-area:1/1/2/-1}${V} #so183{grid-area:2/1/8/2;z-index:0}${V} #vi180{grid-area:2/3/8/4}${V}:not(.it186) #vi180{border-left:0}
${V} #ps79 .n182,${V} #ps79 #av172,${V} #ps79 .msgs,${V} #ps79 .chips,${V} #ps79 .bar,${V} #ps79 #bo186,${V} #ps79 #gu182{position:relative;z-index:1;min-width:0}
${V} #ps79 .n182{grid-area:2/1;background:#070d18c4;padding:5px 4px 0;gap:1px}${V} #ps79 .n182 button{font-size:11.5px;padding:6px 1px;overflow:hidden;text-overflow:ellipsis}
${V}.it186 #ps79 .n182{gap:0;padding:5px 2px 0}${V}.it186 #ps79 .n182 button{font-size:10.5px;padding:6px 0}${V} #ps79 #av172{grid-area:3/1;background:#070d18c4}${V} #ps79 #bo186{grid-area:4/1;padding:8px 10px 0;gap:5px}${V} #bo186 button{font-size:12px;padding:5px 7px}
${V} #ps79 .msgs{grid-area:5/1;align-self:end;max-height:min(64%,460px);background:none;padding-top:26px;-webkit-mask-image:linear-gradient(transparent,#000 30px);mask-image:linear-gradient(transparent,#000 30px)}
${V} #ps79 .msgs>*{background-color:#0a1322d6;border-color:#ffffff2e;text-shadow:0 1px 2px #000;box-shadow:0 2px 10px #0006}${V} #ps79 .msgs>.u{background-color:#1d5fd8e6}
${V} #ps79 .chips{grid-area:6/1;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;background:none;border:0}${V} #ps79 .chips>*{flex:none;background-color:#0d1a2ed9}
${V} #ps79 .bar{grid-area:7/1;margin:4px 8px 8px}${V} #ps79 #gu182{grid-area:3/1/8/2;background:#0c121cf5}
${V} #so183 .p{display:none}${V} #so183::after{content:'';position:absolute;inset:0;background:linear-gradient(#070b1430,transparent 34%,#070b1480 60%,#070b14e0)}
${V} #ps79 #simp{grid-area:2/2/8/3;position:relative!important;left:0!important;top:0!important;width:auto!important;height:auto!important;min-width:0;min-height:0;max-width:none!important;max-height:none!important;resize:none;border:0;border-left:1px solid var(--bd);border-radius:0;box-shadow:none;z-index:1;pointer-events:auto}
${V} #ps79 #simp header{cursor:default;touch-action:auto;flex-wrap:wrap}${V} #ps79 #simp header b{flex:1 1 calc(100% - 60px)}${V} #ps79 #simp header #sp_x{order:-1}${V} #ps79 #simp header b{order:-2}${V} #ps79 #simp :is(.simpmax,#sp_min){display:none}${V} #ps79 #simp header b{font-size:12.5px}}
#bo186 button{font-size:12.5px;padding:6px 12px;background:#11223ae6;border-color:#2f6fcf}#bo186 button.on{background:#1f4c80}#bo186 .vv.on{background:#c62828;border-color:#ff6b6b;color:#fff}#bo186 .it{display:none}${V} #bo186 .it{display:inline-block}#bo186 .it.on{background:#1f7a46;border-color:#2fbf62}
#bo186 .pt{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff5252;margin-right:6px}#bo186 .on .pt{background:#fff;animation:vv186 1.4s infinite}@keyframes vv186{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){#bo186 .on .pt{animation:none}}`;document.head.appendChild(css);

/* los botones de Sofía van juntos: voz, modo en vivo y, en vivo, iterar */
const pie=so.querySelector('.p'),bo=document.createElement('div');bo.id='bo186';bo.append(pie.querySelector('button'));
const bv=document.createElement('button');bv.type='button';bv.className='vv';bv.innerHTML='<i class="pt"></i>Modo en vivo';
const bi=document.createElement('button');bi.type='button';bi.className='it';bo.append(bv,bi);pie.append(bo);
const itera=()=>{try{return!!sim;}catch(e){return false;}};
const ampliado=()=>document.body.classList.contains('gr184'),grande=()=>document.body.classList.contains('sa183');

/* ---------- acomodar ---------- */
const marca=document.createComment('simp');let en=false,con=false,pend=0;
function pon(){const B=document.body.classList,v=quiere&&grande()&&!ampliado(),s=$('simp'),i=v&&itera()&&!!s;
 bv.classList.toggle('on',quiere);bv.setAttribute('aria-pressed',quiere);bv.title=quiere?'Volver a las tres columnas: Sofía, conversación y dibujo':'La conversación pasa sobre el video y deja su espacio al dibujo y a la simulación';
 bi.classList.toggle('on',itera());bi.textContent=itera()?'■ Detener':'▶ Iterar';bi.title=itera()?'Detener la simulación':'Poner la red a funcionar: verás el flujo y el panel de la simulación aquí mismo';
 if(v===en&&i===con)return;const cambia=v!==en;en=v;con=i;
 if(cambia){B.toggle('vivo186',v);if(v)box.append(bo);else pie.append(bo);A.flujo=v;}
 B.toggle('it186',i);
 if(s){if(i&&s.parentNode===cw){cw.insertBefore(marca,s);box.append(s);}else if(!i&&s.parentNode===box){if(marca.parentNode)marca.replaceWith(s);else cw.append(s);}}
 if(cambia&&v){const m=box.querySelector('.msgs');if(m)m.scrollTop=m.scrollHeight;}
 requestAnimationFrame(()=>{const t=A.visor();if(!t||!grande())return;if(t.todo)A.todo(t.yaw,t.pit);else A.pinta();});if(i)anima();}
const pronto=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;pon();});};
bv.onclick=()=>{quiere=!quiere;try{localStorage.setItem('iso_vivo186',quiere?'1':'0');}catch(e){}pon();};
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

root.VIVO186={pon:v=>{if(v!==undefined&&!!v!==quiere)bv.click();return quiere;},estado:()=>({quiere,en,con,paso})};
pon();
})(window);
