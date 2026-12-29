/* v187 · «Deshacer» en la barra inferior (V45.2)
   Es el MISMO botón #bu de siempre (mismo id, mismo evento, sigue sin mostrarse en solo lectura): solo cambia de lugar. Va de primero, con su
   nombre a la vista y una raya de separación, para no confundirlo con ⟲ ⟳, que giran la vista.
   En menos de 900 px sigue arriba: ahí la barra de Psinapsis tapa la inferior y no hay Ctrl+Z. */
(function(root){
'use strict';
const $=i=>document.getElementById(i),b=$('bu'),H=$('v14hud'),tb=$('tb');if(!b||!H||!tb)return;
const css=document.createElement('style');css.textContent=`#v14hud #bu{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px!important;margin:0;font-size:12px!important;font-weight:600;white-space:nowrap;flex:none}#v14hud #bu svg{width:16px;height:16px;flex:none}
#v14hud .sep187{width:1px;height:18px;background:var(--bd,#2b3a52);margin:0 3px;flex:none}body.ro #v14hud .sep187{display:none}/* la barra empieza en la esquina para no crecer hacia la caja de Psinapsis */@media(min-width:900px){#v14hud{left:12px!important}}@media(max-width:1340px){#v14hud #bu span{display:none}#v14hud #bu{padding:0 7px!important}}`;document.head.appendChild(css);
const S=document.createElement('i');S.className='sep187';const puesto=document.createComment('bu'),antes=b.innerHTML,mq=window.MOVIL?{matches:false,addEventListener(){}}:matchMedia('(min-width:900px)');
const abajo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Deshacer</span>';
b.title='Deshacer el último cambio del dibujo (Ctrl+Z)';b.before(puesto);b.addEventListener('pointerdown',e=>{if(b.parentNode===H)e.stopPropagation();});
/* arriba, el primer botón visible del grupo de la derecha es el que lleva la marca que lo alinea */
const sig=()=>{let n=puesto.nextSibling;while(n&&!(n.tagName==='BUTTON'&&n!==b&&getComputedStyle(n).display!=='none'))n=n.nextSibling;return n;};
function pon(){const n=sig();if(mq.matches){b.classList.remove('v28first');b.innerHTML=abajo;H.prepend(b,S);if(n)n.classList.add('v28first');}
 else{b.innerHTML=antes;puesto.after(b);S.remove();if(n)n.classList.remove('v28first');b.classList.add('v28first');}}
mq.addEventListener('change',pon);pon();
})(window);
