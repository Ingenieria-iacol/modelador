/* v183 · Sofía en video dentro de la ventana grande de Psinapsis (V44.7)
   Es el video del banner principal (VideoSaberMas.mp4), sin sonido y en dos tomas que van y vuelven sin corte: reposo y hablando.
   Articula mientras lee la respuesta: con la voz activa sigue la voz del navegador; sin voz, el ritmo del texto.
   Solo corre con la ventana a la vista. Si el video no carga, queda su foto. */
(function(root){
'use strict';
const $=i=>document.getElementById(i),box=$('ps79');if(!box||!root.SOFIA180)return;
const HABLA="isoflux-img/sofia_habla.mp4",REPOSO="isoflux-img/sofia_reposo.mp4",FOTO="isoflux-img/sofia_reposo.jpg";
const css=document.createElement('style');css.textContent=`#so183{display:none}@media ${window.MOVIL?'all':'(min-width:900px)'}{body.sa183 #so183{display:block;grid-area:2/1/7/2;position:relative;overflow:hidden;background:#0a0f1c;border-right:1px solid var(--bd);min-width:0}}
#so183 video,#so183 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#so183 .h{opacity:0;transition:opacity .16s}#so183.habla .h{opacity:1}
#so183 .p{position:absolute;left:0;right:0;bottom:0;padding:46px 14px 14px;background:linear-gradient(transparent,#070b14e6 45%);display:flex;flex-direction:column;gap:9px;align-items:flex-start}
#so183 .p p{margin:0;font-size:14px;line-height:1.45;color:#eef5ff;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}#so183 .p button{font-size:12.5px;padding:6px 12px;background:#11223ae6;border-color:#2f6fcf}#so183 .p button.on{background:#1f4c80}`;document.head.appendChild(css);
const so=document.createElement('div');so.id='so183';so.innerHTML='<img alt="Sofía"><video class="r" muted loop playsinline preload="none" aria-hidden="true"></video><video class="h" muted loop playsinline preload="none" aria-hidden="true"></video><div class="p"><p aria-hidden="true"></p><button type="button"></button></div>';box.append(so);
const im=so.querySelector('img'),r=so.querySelector('.r'),h=so.querySelector('.h'),tx=so.querySelector('p'),bv=so.querySelector('button'),v0=$('ps79v');
let ve=false,tm=0,tk=0,lista=false,hablando=false;const quieta=matchMedia('(prefers-reduced-motion:reduce)');
[r,h].forEach(v=>{v.muted=true;v.onerror=()=>{v.style.display='none';};});
const toca=v=>{const q=v.play();if(q&&q.catch)q.catch(()=>{});};
function corre(){const a=ve&&!document.hidden&&!quieta.matches;if(a&&!lista){lista=true;im.src=FOTO;r.src=REPOSO;h.src=HABLA;}else if(ve&&!im.src)im.src=FOTO;
 if(!a){r.pause();h.pause();}else if(hablando){toca(h);r.pause();}else{toca(r);h.pause();}so.classList.toggle('habla',a&&hablando);}
const di_=t=>{tx.textContent=t;},boton=()=>{const on=v0.textContent==='🔊';bv.textContent=on?'🔊 Voz activa':'🔇 Activar la voz';bv.classList.toggle('on',on);bv.title=on?'Silenciar a Sofía':'Escuchar las respuestas en voz alta';};
bv.onclick=()=>v0.click();new MutationObserver(boton).observe(v0,{childList:true,characterData:true,subtree:true});boton();
function calla(){tk++;clearTimeout(tm);hablando=false;di_('');corre();}
/* frases cortas, para el subtítulo */
const frases=t=>{const L=[];let i=0;(t.match(/[^.!?:;]+(?:[.!?:;](?!\s|$)[^.!?:;]*)*[.!?:;]*\s*/g)||[t]).forEach(f=>{if(f.trim())L.push({i,t:f.trim()});i+=f.length;});return L;};
function mudo(L,k){let n=0,ms=0;const sig=()=>{if(k!==tk)return;if(n>=L.length||ms>16000){calla();return;}const f=L[n++],d=Math.max(700,f.t.length*62);ms+=d;di_(f.t);h.playbackRate=.9+Math.random()*.3;tm=setTimeout(sig,d);};hablando=true;corre();sig();}
function di(t,u){calla();const k=tk,L=frases(t);if(!L.length)return;if(!u){mudo(L,k);return;}
 const voces=(()=>{try{return speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));}catch(e){return[];}})(),f=voces.find(v=>/es[-_]CO/i.test(v.lang)&&/salom|female|mujer/i.test(v.name))||voces.find(v=>/salom|paulina|sabina|dalia|helena|m[oó]nica|laura|elvira|google espa/i.test(v.name));if(f)u.voice=f;
 let ini=false;tm=setTimeout(()=>{if(!ini)mudo(L,k);},1800);/* sin voces en el equipo: articula en silencio */
 u.onstart=()=>{if(k!==tk)return;ini=true;clearTimeout(tm);hablando=true;di_(L[0].t);corre();};u.onboundary=e=>{if(k!==tk)return;let a=L[0];L.forEach(x=>{if(x.i<=e.charIndex)a=x;});if(tx.textContent!==a.t)di_(a.t);};u.onend=u.onerror=()=>{if(k===tk&&ini)calla();};}
document.addEventListener('visibilitychange',corre);if(quieta.addEventListener)quieta.addEventListener('change',corre);
root.SOFIA183={di,calla,ve:v=>{ve=v;if(!v){try{speechSynthesis.cancel();}catch(e){}calla();}else corre();},estado:()=>({ve,hablando,texto:tx.textContent})};
root.SOFIA183.ve(document.body.classList.contains('sa183'));
})(window);
