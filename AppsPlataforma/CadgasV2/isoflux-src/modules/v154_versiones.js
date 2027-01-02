/* v154 · Registro de versiones más amigable, con miniatura por versión.
   Miniatura = imagen de la versión (x.img) si existe · si no, un pantallazo que capture el
   usuario (se guarda en el navegador) · si no, la captura real del cambio (REAL) · si no, una miniatura generada con el tema Entalpía.
   Reescribe el contenido del modal #verov al abrirlo, sin tocar el núcleo. */
(function(){
 'use strict';
 if(typeof window==='undefined'||typeof document==='undefined')return;
 const $=id=>document.getElementById(id);
 const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const cache={};

 function wrap(g,t,x,y,max,lh,maxLines){const words=String(t).split(' ');let line='',yy=y,ln=0;for(const w of words){const test=line+w+' ';if(g.measureText(test).width>max&&line){g.fillText(line.trim(),x,yy);line=w+' ';yy+=lh;ln++;if(ln>=maxLines-1){let rest=line;if(g.measureText(rest).width>max){while(rest&&g.measureText(rest+'…').width>max)rest=rest.slice(0,-1);rest=rest.trim()+'…';}g.fillText(rest.trim(),x,yy);return;}}else line=test;}g.fillText(line.trim(),x,yy);}

 function placeholder(x){
  if(cache[x.v])return cache[x.v];
  try{
   const W=400,H=250,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
   let bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#13203a');bg.addColorStop(1,'#0a0d12');g.fillStyle=bg;g.fillRect(0,0,W,H);
   let rg=g.createRadialGradient(W-78,66,8,W-78,66,180);rg.addColorStop(0,'rgba(201,161,68,.55)');rg.addColorStop(.45,'rgba(224,120,60,.22)');rg.addColorStop(1,'rgba(90,60,160,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
   g.fillStyle='rgba(143,201,255,.9)';g.font='700 14px Inter,system-ui,Arial';g.fillText('ENTALPÍA LAB · ISOFLUX',24,38);
   g.fillStyle='#eaf3ff';g.font='800 58px Inter,system-ui,Arial';g.fillText('v'+x.v,24,120);
   g.fillStyle='rgba(228,238,250,.6)';g.font='500 14px Inter,system-ui,Arial';g.fillText(x.f||'',26,146);
   g.fillStyle='rgba(228,238,250,.9)';g.font='600 14px Inter,system-ui,Arial';
   wrap(g,x.t||'',24,182,W-44,19,3);
   const u=c.toDataURL('image/jpeg',.82);cache[x.v]=u;return u;
  }catch(e){return '';}
 }

 const shotKey=v=>'isoflux_vs_'+v;
 function savedShot(v){try{return localStorage.getItem(shotKey(v))||'';}catch(e){return '';}}
 /* V44.7 · captura real del cambio que describe cada versión (la 30.0 en adelante, y algunas anteriores, no traían imagen).
    Toda versión nueva agrega aquí la suya: isoflux-img/ver_<versión>.jpg, 800×500, y su ficha en v185. */
 const REAL={"46.3":"isoflux-img/ver_46.3.jpg",
"46.2":"isoflux-img/ver_46.2.jpg",
"46.1":"isoflux-img/ver_46.1.jpg",
"46.0":"isoflux-img/ver_46.0.jpg",
"45.9":"isoflux-img/ver_45.9.jpg",
"45.8":"isoflux-img/ver_45.8.jpg",
"45.7":"isoflux-img/ver_45.7.jpg",
   "45.6":"isoflux-img/ver_45.6.jpg",
"45.4":"isoflux-img/ver_45.4.jpg",
  "45.2":"isoflux-img/ver_45.2.jpg",
  "45.1":"isoflux-img/ver_45.1.jpg",
  "45.0":"isoflux-img/ver_45.0.jpg",
 "44.9":"isoflux-img/ver_44.9.jpg",
 "44.8":"isoflux-img/ver_44.8.jpg",
 "44.7":"isoflux-img/ver_44.7.jpg",
 "44.6":"isoflux-img/ver_44.6.jpg",
 "44.5":"isoflux-img/ver_44.5.jpg",
 "44.4":"isoflux-img/ver_44.4.jpg",
 "44.3":"isoflux-img/ver_44.3.jpg",
 "44.2":"isoflux-img/ver_44.2.jpg",
 "44.1":"isoflux-img/ver_44.1.jpg",
 "44":"isoflux-img/ver_44.jpg",
 "43.3":"isoflux-img/ver_43.3.jpg",
 "43.2":"isoflux-img/ver_43.2.jpg",
 "43.1":"isoflux-img/ver_43.1.jpg",
 "43":"isoflux-img/ver_43.jpg",
 "42":"isoflux-img/ver_42.jpg",
 "41":"isoflux-img/ver_41.jpg",
 "40":"isoflux-img/ver_40.jpg",
 "33.56":"isoflux-img/ver_33.56.jpg",
 "33.55":"isoflux-img/ver_33.55.jpg",
 "33.54":"isoflux-img/ver_33.54.jpg",
 "33.53":"isoflux-img/ver_33.53.jpg",
 "33.52":"isoflux-img/ver_33.52.jpg",
 "33.51":"isoflux-img/ver_33.51.jpg",
 "33.50":"isoflux-img/ver_33.50.jpg",
 "33.49":"isoflux-img/ver_33.49.jpg",
 "33.48":"isoflux-img/ver_33.48.jpg",
 "33.47":"isoflux-img/ver_33.47.jpg",
 "33.46":"isoflux-img/ver_33.46.jpg",
 "33.45":"isoflux-img/ver_33.45.jpg",
 "33.44":"isoflux-img/ver_33.44.jpg",
 "33.43":"isoflux-img/ver_33.43.jpg",
 "33.42":"isoflux-img/ver_33.42.jpg",
 "33.41":"isoflux-img/ver_33.41.jpg",
 "33.40":"isoflux-img/ver_33.40.jpg",
 "33.39":"isoflux-img/ver_33.39.jpg",
 "33.38":"isoflux-img/ver_33.38.jpg",
 "33.37":"isoflux-img/ver_33.37.jpg",
 "33.36":"isoflux-img/ver_33.36.jpg",
 "33.35":"isoflux-img/ver_33.35.jpg",
 "33.34":"isoflux-img/ver_33.34.jpg",
 "33.33":"isoflux-img/ver_33.33.jpg",
 "33.32":"isoflux-img/ver_33.32.jpg",
 "33.31":"isoflux-img/ver_33.31.jpg",
 "33.30":"isoflux-img/ver_33.30.jpg",
 "33.29":"isoflux-img/ver_33.29.jpg",
 "33.28":"isoflux-img/ver_33.28.jpg",
 "33.27":"isoflux-img/ver_33.27.jpg",
 "33.26":"isoflux-img/ver_33.26.jpg",
 "33.25":"isoflux-img/ver_33.25.jpg",
 "33.24":"isoflux-img/ver_33.24.jpg",
 "33.23":"isoflux-img/ver_33.23.jpg",
 "33.22":"isoflux-img/ver_33.22.jpg",
 "33.21":"isoflux-img/ver_33.21.jpg",
 "33.20":"isoflux-img/ver_33.20.jpg",
 "33.19":"isoflux-img/ver_33.19.jpg",
 "33.18":"isoflux-img/ver_33.18.jpg",
 "33.17":"isoflux-img/ver_33.17.jpg",
 "33.16":"isoflux-img/ver_33.16.jpg",
 "33.15":"isoflux-img/ver_33.15.jpg",
 "33.14":"isoflux-img/ver_33.14.jpg",
 "33.13":"isoflux-img/ver_33.13.jpg",
 "33.12":"isoflux-img/ver_33.12.jpg",
 "33.11":"isoflux-img/ver_33.11.jpg",
 "33.10":"isoflux-img/ver_33.10.jpg",
 "33.9":"isoflux-img/ver_33.9.jpg",
 "33.8":"isoflux-img/ver_33.8.jpg",
 "33.6":"isoflux-img/ver_33.6.jpg",
 "33.5":"isoflux-img/ver_33.5.jpg",
 "33.4":"isoflux-img/ver_33.4.jpg",
 "33.3":"isoflux-img/ver_33.3.jpg",
 "33.2":"isoflux-img/ver_33.2.jpg",
 "33.1":"isoflux-img/ver_33.1.jpg",
 "33.0":"isoflux-img/ver_33.0.jpg",
 "32.4":"isoflux-img/ver_32.4.jpg",
 "32.3":"isoflux-img/ver_32.3.jpg",
 "32.2":"isoflux-img/ver_32.2.jpg",
 "32.1":"isoflux-img/ver_32.1.jpg",
 "32.0":"isoflux-img/ver_32.0.jpg",
 "31.2":"isoflux-img/ver_31.2.jpg",
 "31.1":"isoflux-img/ver_31.1.jpg",
 "31.0":"isoflux-img/ver_31.0.jpg",
 "30.0":"isoflux-img/ver_30.0.jpg",
 /* de la 29.2 hacia atrás: capturas de la época (V55_*) cuando existen */
 "29.2":"isoflux-img/ver_29.2.jpg",
 "28.3":"isoflux-img/ver_28.3.jpg",
 "28.2":"isoflux-img/ver_28.2.jpg",
 "25.3.1":"isoflux-img/ver_25.3.1.jpg",
 "23.6":"isoflux-img/ver_23.6.jpg",
 "23.5":"isoflux-img/ver_23.5.jpg",
 "23.4":"isoflux-img/ver_23.4.jpg",
 "23.3":"isoflux-img/ver_23.3.jpg",
 "21.1":"isoflux-img/ver_21.1.jpg",
 "23.1":"isoflux-img/V55_q1a.jpg",
 "23.0":"isoflux-img/V55_p3a.jpg",
 "22.6":"isoflux-img/V55_d6b.jpg",
 "22.5":"isoflux-img/V55_simc.jpg",
 "22.4":"isoflux-img/V55_c4c.jpg",
 "22.3":"isoflux-img/V55_f3a.jpg",
 "22.2":"isoflux-img/V55_r2v.jpg",
 "22.1":"isoflux-img/V55_o1p.jpg",
 "22.0":"isoflux-img/V55_i0c.jpg",
 "21.9":"isoflux-img/V55_s9d.jpg",
 "21.8":"isoflux-img/V55_p8p.jpg",
 "21.7":"isoflux-img/V55_flu.jpg",
 "21.6":"isoflux-img/V55_c6.jpg",
 "21.5":"isoflux-img/V55_cred.jpg",
 "21.3":"isoflux-img/V55_voz.jpg",
 "21.2":"isoflux-img/V55_bmi.jpg"};
 function thumbOf(x){return (x.img&&x.img.length&&x.img[0])||savedShot(x.v)||REAL[x.v]||placeholder(x);}
 function hasShot(x){return !!savedShot(x.v);}
 window.__verErr=function(im,v){im.onerror=null;const x=ISO_VER.find(o=>o.v===v);if(x)im.src=placeholder(x);};

 function mainCanvas(){let best=null;document.querySelectorAll('canvas').forEach(c=>{if(c.id==='cv')best=c;});if(best)return best;document.querySelectorAll('canvas').forEach(c=>{if(!best||c.width*c.height>best.width*best.height)best=c;});return best;}

 window.__verCap=function(v){
  try{
   const cv=mainCanvas();if(!cv||!cv.width){return;}
   const W=400,H=Math.max(140,Math.min(260,Math.round(W*cv.height/cv.width))),c=document.createElement('canvas');c.width=W;c.height=H;
   const g=c.getContext('2d');g.fillStyle='#0a0d12';g.fillRect(0,0,W,H);g.drawImage(cv,0,0,W,H);
   const u=c.toDataURL('image/jpeg',.72);
   try{localStorage.setItem(shotKey(v),u);}catch(e){}
   render();
  }catch(e){}
 };
 window.__verClr=function(v){try{localStorage.removeItem(shotKey(v));render();}catch(e){}};
 window.__verZoom=function(src){let z=$('verzoom');if(z){const im=z.querySelector('img');if(im)im.src=src;z.classList.add('on');}};

 function css(){
  if($('v154css'))return;const s=document.createElement('style');s.id='v154css';s.textContent=`
  #ver_b .v2i{display:grid;grid-template-columns:min(300px,38%) 1fr;gap:16px;border:1px solid var(--bd,#2a3648);border-radius:14px;padding:12px;background:linear-gradient(180deg,rgba(255,255,255,.02),transparent);transition:border-color .15s,transform .15s}
  #ver_b .v2i:hover{border-color:#39527a}
  #ver_b .v2i.cur{border-color:#c9a144;box-shadow:0 0 0 1px #c9a14455 inset}
  #ver_b .v2thumb{position:relative;align-self:start;border-radius:10px;overflow:hidden;border:1px solid var(--bd,#2a3648);background:#0b111a;aspect-ratio:400/250}
  #ver_b .v2thumb img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;cursor:zoom-in}
  #ver_b .v2badge{position:absolute;left:8px;bottom:8px;font:800 14px Inter,system-ui,Arial;color:#eaf3ff;background:rgba(10,13,18,.72);border:1px solid #2f86e8;border-radius:9px;padding:1px 8px}
  #ver_b .v2cur{position:absolute;right:8px;top:8px;font:700 10px Inter,system-ui,Arial;color:#0a0d12;background:#ffd24a;border-radius:9px;padding:2px 8px;letter-spacing:.04em}
  #ver_b .v2tools{position:absolute;right:6px;bottom:6px;display:flex;gap:4px;opacity:0;transition:opacity .15s}
  #ver_b .v2i:hover .v2tools{opacity:1}
  #ver_b .v2tools button{font-size:12px;line-height:1;padding:3px 6px;border-radius:7px;border:1px solid #2f86e8;background:rgba(10,13,18,.82);color:#cfe4ff;cursor:pointer}
  #ver_b .v2tools button:hover{background:#123a66}
  #ver_b .v2body{min-width:0}
  #ver_b .v2head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  #ver_b .v2head b{font:700 15px Inter,system-ui,Arial;color:#e4eefa}
  #ver_b .v2date{font-size:11.5px;opacity:.6}
  #ver_b .v2body ul{margin:2px 0 0;padding-left:18px}
  #ver_b .v2body li{font-size:12.5px;line-height:1.5;margin:2px 0;opacity:.92}
  #ver_b .v2f{margin:0;display:grid;grid-template-columns:132px 1fr;gap:7px 14px;max-width:1100px}
  #ver_b .v2f dt{font:600 12px/1.55 Inter,system-ui,Arial;color:#8fc9ff}
  #ver_b .v2f dd{margin:0;font-size:13px;line-height:1.55;opacity:.94}
  #ver_b .v2d{margin-top:9px}
  #ver_b .v2d>summary{cursor:pointer;font-size:12.5px;color:#9fc4e8;width:max-content;max-width:100%}
  #ver_b .v2d ul{margin-top:5px}
  #ver_b .v2d li{font-family:Inter,system-ui,Arial}
  @media(max-width:900px){#ver_b .v2f{grid-template-columns:1fr;gap:1px}#ver_b .v2f dd{margin-bottom:7px}}
  @media(max-width:620px){#ver_b .v2i{grid-template-columns:1fr}}
  `;document.head.appendChild(s);
 }

 function render(){
  const b=$('ver_b');if(!b||typeof ISO_VER==='undefined')return;css();
  b.innerHTML=ISO_VER.map(x=>{const cur=x.v===APP_VER;const propia=hasShot(x);
   return `<div class="v2i${cur?' cur':''}">`+
    `<div class="v2thumb"><img src="${thumbOf(x)}" loading="lazy" decoding="async" alt="Miniatura v${E(x.v)}: ${E(tit(x))}" onerror="__verErr(this,'${E(x.v)}')" onclick="__verZoom(this.src)">`+
    `<span class="v2badge">v${E(x.v)}</span>${cur?'<span class="v2cur">INSTALADA</span>':''}`+
    `<div class="v2tools"><button title="Usar una captura del plano actual como miniatura" onclick="__verCap('${E(x.v)}')">📷 Captura</button>${propia?`<button title="Quitar la captura y volver a la miniatura automática" onclick="__verClr('${E(x.v)}')">✕</button>`:''}</div>`+
    `</div>`+
    `<div class="v2body"><div class="v2head"><b>${E(tit(x))}</b><span class="v2date">${E(x.f)}</span></div>`+
    `${cuerpo(x)}</div>`+
   `</div>`;
  }).join('');
 }

 /* V45.1 · ficha técnica (v185): descripción, modo de uso y valor; el detalle original queda plegado. Sin ficha se muestra la lista de siempre */
 function ficha(x){return(window.REG185||{})[x.v];}
 function tit(x){const r=ficha(x);return r?r[0]:x.t;}
 function cuerpo(x){const r=ficha(x),l=`<ul>${(x.c||[]).map(c=>`<li>${E(c)}</li>`).join('')}</ul>`;if(!r)return l;
  return `<dl class="v2f"><dt>Descripción técnica</dt><dd>${E(r[1])}</dd><dt>Modo de uso</dt><dd>${E(r[2])}</dd><dt>Valor aportado</dt><dd>${E(r[3])}</dd></dl>`+((x.c||[]).length?`<details class="v2d"><summary>Detalle de los cambios (${x.c.length})</summary>${l}</details>`:'');}

 /* re-render cuando el modal se abre */
 function hook(){
  const vo=$('verov');if(!vo||vo.__v154)return false;vo.__v154=1;
  const mo=new MutationObserver(()=>{if(vo.classList.contains('on'))render();});
  mo.observe(vo,{attributes:true,attributeFilter:['class']});
  if(vo.classList.contains('on'))render();
  return true;
 }
 let n=0;const iv=setInterval(()=>{n++;try{if(hook()||n>60)clearInterval(iv);}catch(e){if(n>60)clearInterval(iv);}},150);
 window.VER154={render};
})();
