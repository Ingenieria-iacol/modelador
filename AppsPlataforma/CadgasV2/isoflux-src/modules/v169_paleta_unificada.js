/* ===== V44 · Paleta sin elementos duplicados =====
   · «Unión» y «Coupling» cumplían la misma función: queda un solo botón, «Unión (coupling)», con las opciones de los dos.
   · «Brida ciega» estaba como botón y como configuración de «Brida»: queda solo el botón.
   Los proyectos guardados no se convierten: sus couplings y bridas ciegas se abren, se editan, se dibujan y se
   cuentan en el despiece con el mismo nombre de antes (así conservan los precios que ya tenían asignados). */
(function(){
'use strict';
const SEG='Según la tubería',SIN='Sin especificar';
const TIPOS=[SEG,'Roscada (niple)','Soldada (a tope / socket)','Soldada por capilaridad (cobre)','Prensada (press-fit)','Abocinada (flare)','Compresión (PE-AL-PE)','Electrofusión (PE)','Termofusión (PE)','Ranurada (tipo Victaulic)','Mecánica'];
const CUERPOS=[SEG,'Acero galvanizado','Acero al carbón','Hierro dúctil','Latón','Bronce','Cobre','Acero inoxidable','PE 100'];
const CLASES=[SIN,'150#','300#','3000#','PN10','PN16'];
const formUnion=s=>OPT('s_tipo','Tipo de unión',s.tipo||SEG,TIPOS)+OPT('s_cuerpo','Material',s.cuerpo||SEG,CUERPOS)+OPT('s_clase','Clase / presión',s.clase||SIN,CLASES)+OPT('s_norma','Norma',s.norma||SIN,[SIN,'ASME B16.11','ISO 8085 (PE)','Otra'])+TX(s,'marca','Marca / modelo');

const spx0=window.spx;
window.spx=function(o){
 let h=spx0.apply(this,arguments);const s=(o&&o.sp)||{};
 if(o&&o.type==='union')h=h.replace(spUn(s),()=>formUnion(s));
 if(o&&o.type==='brida'&&s.conf!=='Brida ciega')h=h.replace(/<option\s*>Brida ciega<\/option>/,'');
 return h;
};

/* despiece: agrega el material y la clase de la unión, y omite lo que se dejó «según la tubería» o «sin especificar» */
const spt0=window.spt;
window.spt=function(n){
 if(!n||n.type!=='union'||!n.sp)return spt0.apply(this,arguments);
 const s=n.sp,v=x=>x&&x!==SEG&&x!==SIN?x:'';
 const m=Object.assign({},n,{sp:Object.assign({},s,{tipo:[v(s.tipo),v(s.cuerpo),v(s.clase)].filter(Boolean).join(' · '),norma:v(s.norma)})});
 return spt0.call(this,m);
};

const c=document.querySelector('button[data-t="coupling"]'),u=document.querySelector('button[data-t="union"]');
if(c&&u){
 const t=[...u.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(t)t.textContent='Unión (coupling)';
 u.title='Unión o coupling: une dos tubos en línea (roscada, soldada, prensada, electrofusión, compresión, ranurada…)';
 c.remove();
}
})();
