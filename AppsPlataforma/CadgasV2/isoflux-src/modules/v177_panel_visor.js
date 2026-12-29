/* ===== V44.3 · Panel de propiedades: apariencia «Visor» =====
   Un botón en el encabezado del panel cambia entre la apariencia clásica (la de siempre y la que viene por defecto) y otra con el
   estilo del visor de piezas: título grande, foto amplia, campos altos y secciones sin recuadros.
   Es solo una hoja de estilos que se activa con una clase en <body>. El panel sigue siendo el mismo: no se vuelve a construir, no se
   mueven ni se copian campos y no se toca ningún dato, por eso se puede cambiar incluso con un campo a medio escribir.
   La elección queda guardada en el equipo (iso_panel). */
(function(root){
'use strict';
const pp=document.getElementById('pp');if(!pp)return;let M='clasico';try{if(localStorage.getItem('iso_panel')==='visor')M='visor';}catch(e){}
const V='body.pp177 #pp',css=document.createElement('style');
css.textContent=`#ppg24{position:relative}#ppg24 .m177{position:absolute;left:8px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:26px;height:20px;border:1px solid var(--bd);border-radius:6px;color:#9fc4e8;background:#0d1826;cursor:pointer}#ppg24 .m177:hover,#ppg24 .m177:focus-visible{border-color:#ff9a3c;color:#fff}
@media(min-width:761px){#ppg24{position:sticky}}
${V}{--v1:#1b2024;--v2:#262d32;--v3:#3d474e;background:var(--v1)!important;color:#eef1f2;font-size:14px;scrollbar-color:#4b565e transparent}
${V} #ppg24{background:var(--v1);color:#aab6be;border-bottom-color:var(--v3)}
${V} .phd{margin:10px 0 8px}${V} .phd>b{font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-.01em}
${V} .phero{border:0;border-radius:8px;background:radial-gradient(circle at 50% 38%,#46525a,#262d32 78%);margin:0 0 10px}${V} .phero span{background:transparent;color:#c9d2d7;font-size:12px}
${V} .r170{background:var(--v2);border:0;border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.7;margin:0 0 12px}
${V} label{font-size:13px;opacity:.92;margin-top:12px;margin-bottom:5px;color:#dde3e6}
${V} input:not([type=checkbox]):not([type=radio]):not([type=color]):not([type=range]):not([type=file]),${V} select,${V} textarea{background-color:#14181b;border:1px solid var(--v3);border-radius:6px;padding:9px 10px;font-size:14px;color:#f1f4f5}
${V} input:hover,${V} select:hover,${V} textarea:hover{border-color:#64727b}${V} input:focus,${V} select:focus,${V} textarea:focus{outline:2px solid #4f8ff7;outline-offset:0;border-color:transparent}
${V} .f66>input,${V} .f74>input,${V} .u62 select{padding:7px 6px!important;font-size:13px!important}
${V} .f66>label,${V} .f74>label{font-size:13px}
${V} button{border-radius:6px;font-size:13px}${V} .fc24{padding:9px;font-weight:600;background:#0b57b8;border-color:#0b57b8;color:#fff}${V} .fc24:hover{background:#1467cf}
${V} details.pac{border:0;border-top:1px solid var(--v3);border-radius:0;margin:0;background:transparent}
${V} details.pac>summary{padding:13px 2px;font-size:14.5px;font-weight:700}${V} details.pac>summary>span:first-child{filter:grayscale(1);opacity:.75;font-size:13px}${V} details.pac>summary:hover{background:var(--v2)}${V} details.pac>summary .pn{font-size:12px}
${V} details.pac>.pb{padding:0 2px 16px}${V} .sb65{font-size:13.5px;letter-spacing:0;text-transform:none;color:#eef1f2;font-weight:700;border-top:0;margin:18px 0 2px;padding-top:0}
${V} .pnote,${V} .hn65,${V} .hn66,${V} .op66 p,${V} small{font-size:12px;opacity:.78}
${V} .pdrop{border-color:#64727b;border-radius:6px;padding:14px}${V} .pr64 .b64,${V} .bt68,${V} .pv68{background:var(--v2);border-color:var(--v3);border-radius:6px}`;
document.head.appendChild(css);
const IC='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h12M4 16h5"/><circle cx="18" cy="8" r="2.500"/><circle cx="12" cy="16" r="2.500"/><path d="M15 16h5"/></svg>';
const rot=b=>{const t=M==='visor'?'Apariencia nueva. Clic: volver a la clásica. Los datos no cambian.':'Apariencia clásica. Clic: probar la nueva. Los datos no cambian.';b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',String(M==='visor'));};
/* es un <span> con función de botón para no sumarse a los controles del panel, que otros módulos recorren o bloquean en solo lectura */
function poner(m){M=m==='visor'?'visor':'clasico';try{localStorage.setItem('iso_panel',M);}catch(e){}document.body.classList.toggle('pp177',M==='visor');const b=pp.querySelector('.m177');if(b)rot(b);}
function boton(){const h=document.getElementById('ppg24');if(!h||h.querySelector('.m177'))return;const b=document.createElement('span');b.className='m177';b.tabIndex=0;b.setAttribute('role','button');b.innerHTML=IC;rot(b);
 const al=e=>{e.preventDefault();e.stopPropagation();poner(M==='visor'?'clasico':'visor');};['pointerdown','mousedown','dblclick'].forEach(t=>b.addEventListener(t,e=>{e.stopPropagation();e.preventDefault();/* no quita el foco del campo que se esté escribiendo */}));
 b.addEventListener('click',al);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')al(e);});h.prepend(b);}
new MutationObserver(boton).observe(pp,{childList:true});boton();poner(M);
root.PANEL177={modo:()=>M,poner};
})(window);
