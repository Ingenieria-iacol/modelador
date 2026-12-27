/* ===== V44 · Paleta sin elementos duplicados =====
   · «Unión» y «Coupling» cumplían la misma función: queda un solo botón, «Unión (coupling)», con las opciones de los dos.
   · «Brida ciega» estaba como botón y como configuración de «Brida»: queda solo el botón.
   Las fichas correspondientes están en v170_fichas.js. Los proyectos guardados no se convierten: sus couplings y
   bridas ciegas se abren, se editan, se dibujan y se cuentan en el despiece con el mismo nombre de antes. */
(function(){
'use strict';
const c=document.querySelector('button[data-t="coupling"]'),u=document.querySelector('button[data-t="union"]');
if(c&&u){
 const t=[...u.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(t)t.textContent='Unión (coupling)';
 u.title='Unión o coupling: une dos tubos en línea (roscada, soldada, prensada, electrofusión, compresión, ranurada…)';
 c.remove();
}
})();
