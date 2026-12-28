/* v168 · Capturas de la Guía de uso fuera del HTML (Isoflux 43.3)
   Las capturas del manual ya no van incrustadas en base64: viven en la carpeta isoflux-img/
   junto al archivo publicado, y el navegador las trae solo cuando se abre la Ayuda.
   Antes de generar una descarga que las incrusta (Guía en PDF, HTML sin conexión o Markdown),
   este módulo las convierte a data:URL para que el archivo descargado las lleve dentro.
   Si una captura no se puede traer (por ejemplo, el modelador se abrió sin conexión), se usa
   un recuadro en blanco y la descarga sigue. No toca el cálculo. */
(function(){
 'use strict';
 if(typeof window==='undefined'||window.ISODESPIECE_RO)return;
 const RX=/(^|\/)isoflux-img\/[\w.-]+\.(jpe?g|png)$/i;
 const BLANK='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD0CiiigD//2Q==';
 const toast=m=>{try{(window.bgToast||console.log)(m);}catch(e){}};
 let listo=false,enCurso=null;

 function dicts(){return Object.keys(window).filter(k=>/^V\d+_IMG$/.test(k)).map(k=>window[k]).filter(d=>d&&typeof d==='object');}
 function urls(){
  const set=new Set();
  dicts().forEach(d=>Object.values(d).forEach(o=>{if(o&&typeof o.src==='string'&&RX.test(o.src))set.add(o.src);}));
  return [...set];
 }
 function aData(u){
  return fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();})
   .then(b=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(b);}))
   .catch(()=>null);
 }
 /* reemplaza las cadenas en todo lo que las copió al cargar: diccionarios, MAN e ISO_VER */
 function cambiar(map){
  const vistos=new Set();
  const rec=v=>{
   if(!v||typeof v!=='object'||vistos.has(v))return;vistos.add(v);
   if(Array.isArray(v)){for(let i=0;i<v.length;i++){const x=v[i];if(typeof x==='string'&&map[x])v[i]=map[x];else rec(x);}return;}
   for(const k of Object.keys(v)){const x=v[k];if(typeof x==='string'&&map[x])v[k]=map[x];else rec(x);}
  };
  dicts().forEach(rec);
  try{if(typeof MAN!=='undefined')rec(MAN);}catch(e){}
  try{rec(window.ISO_VER);}catch(e){}
 }
 function asegurar(){
  if(listo)return Promise.resolve();
  if(enCurso)return enCurso;
  const us=urls();
  if(!us.length){listo=true;return Promise.resolve();}
  toast('Preparando las capturas de la guía…');
  enCurso=Promise.all(us.map(u=>aData(u).then(d=>[u,d]))).then(pares=>{
   const map={};let faltan=0;
   pares.forEach(([u,d])=>{if(!d)faltan++;map[u]=d||BLANK;});
   cambiar(map);listo=true;enCurso=null;
   if(faltan)toast('⚠ '+faltan+' captura(s) de la guía no se pudieron cargar (¿sin conexión?): la descarga sigue sin ellas.');
  });
  return enCurso;
 }
 /* descargas que incrustan las capturas */
 const SEL='#hpdf,#hmd,#dlgp,#dlgh,#dlgm';
 document.addEventListener('click',e=>{
  if(listo)return;
  const b=e.target&&e.target.closest&&e.target.closest(SEL);
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  asegurar().then(()=>{try{b.click();}catch(x){}});
 },true);
 window.ISOIMG={asegurar,urls,get listo(){return listo;}};
})();
