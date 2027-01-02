/* v191 · Panel de propiedades: todas las secciones inician cerradas (V46.3)
   El cierre al cambiar de elemento ya existía (V65), pero las secciones que otros módulos agregan después (Recipiente, Acoples y niples,
   Medidas y apoyo, tanque criogénico, Instalación y obra) quedaban abiertas. Este módulo envuelve a panel() de último:
   elemento distinto → todo cerrado; mismo elemento → esas secciones siguen como la persona las dejó.
   Un módulo posterior que agregue otra sección abierta al panel debe sumarla a TARDE. */
(function(){
'use strict';
if(typeof panel!=='function')return;
const TARDE='#rc25,#ap190,details[data-key=s170],details[data-key=acop97],details.sa75';
const clave=d=>d.id||d.dataset.key||((d.querySelector('summary')||{}).textContent||'').trim();
let ult='';
const _pn=panel;panel=function(){
 const pp=document.getElementById('pp'),k=sel?sel.k+':'+sel.id:'',igual=!!k&&k===ult,ab=new Set();
 if(pp&&igual)pp.querySelectorAll(TARDE).forEach(d=>{if(d.open)ab.add(clave(d));});
 const r=_pn.apply(this,arguments);ult=k;
 if(pp&&k){if(igual)pp.querySelectorAll(TARDE).forEach(d=>{d.open=ab.has(clave(d));});else pp.querySelectorAll('details[open]').forEach(d=>{d.open=false;});}
 return r;};
})();
