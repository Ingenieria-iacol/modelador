/* ===== V44 · Conexión con la página «Cronograma y planes de trabajo» =====
   La página ../Cronograma_Planes_Isoflux.html es el controlador propio de los cronogramas (obra y mantenimiento) y de los planes
   de trabajo de cada actividad. Se abre desde Operación y mantenimiento; los datos SIGUEN guardados en el dibujo:
     · S.plan (inicio, cal, rel, cuad, org, act)  · fichas de cada tubería o componente  · «pt» = plan de trabajo y «og» = origen de esa actividad o ficha.
   Isoflux es el dueño de los datos: cada cambio de la página trae la revisión sobre la que se hizo; si el dibujo cambió entretanto,
   se rechaza y la página recibe lo actual. Así nunca se escribe sobre otro dibujo. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof S==='undefined')return;
const PAG='Cronograma_Planes_Isoflux.html',CFG=['inicio','cal','rel','cuad','org','act'],SES=Math.random().toString(36).slice(2),LOCAL=location.origin==='null'||location.protocol==='file:';
let w=null,cli=null,ult='';
const say=m=>{try{bgToast(m);}catch(e){}};
const hash=t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h.toString(36)+t.length;};
const el=(k,o)=>({id:o.id,tag:o.tag||o.id,d:(k==='n'?(TY[o.type]||o.type):'Tubería')+(o.dia?' · Ø'+o.dia+'"':'')+(o.mat?' '+o.mat:''),fuera:!!(window.CAPOFF&&CAPOFF(o))||undefined,fichas:o.fichas});
function datos(){const p=S.plan||{},plan={};CFG.forEach(k=>{if(p[k]!==undefined)plan[k]=p[k];});
 const L=window.V19sgc&&V19sgc.link?V19sgc.link():null;
 const d={proyecto:{nombre:PJ.nombre||'',codigo:PJ.codigo||'',cliente:PJ.cliente||'',ubicacion:PJ.ubicacion||PJ.ubic||'',empresa:PJ.empresa||''},plan,nodes:S.nodes.map(o=>el('n',o)),pipes:S.pipes.map(o=>el('p',o)),sgc:L&&L.proyectoId?{nombre:L.proyecto||L.proyectoId,fecha:p.sync&&p.sync.fecha||''}:null};
 const t=JSON.stringify(d);return{d,rev:hash(t)};}
const envia=m=>{if(!cli)return;try{cli.postMessage(Object.assign({iso174:1,ses:SES},m),LOCAL?'*':location.origin);}catch(e){cli=null;}};
function sinc(forzar,extra){if(!cli||cli.closed)return;const x=datos();if(!forzar&&x.rev===ult)return;ult=x.rev;envia(Object.assign({t:'datos',rev:x.rev,d:x.d,ro:typeof RO!=='undefined'&&!!RO},extra||{}));}
function refresca(){try{panel();}catch(e){}try{draw();}catch(e){}try{PLAN.pinta();}catch(e){}try{const c=document.getElementById('crn');if(c&&c.classList.contains('on'))renderCrn();}catch(e){}}
function aplica(m){
 if(m.t==='plan'){S.plan=S.plan||{};CFG.forEach(k=>{if(m.v&&m.v[k]!==undefined)S.plan[k]=m.v[k];else if(k==='rel')S.plan.rel=false;});if(!Array.isArray(S.plan.act))S.plan.act=[];return true;}
 if(m.t==='fichas'){const o=(m.k==='n'?S.nodes:S.pipes).find(x=>x.id===m.id);if(!o||!Array.isArray(m.v))return false;o.fichas=m.v;return true;}
 if(m.t==='gen'){genera();return true;}
 return false;}
/* registros del SGC de este proyecto (formatos diligenciados e informes cargados), para citarlos como origen de un trabajo */
async function regs(){const V=window.V19sgc,L=V&&V.link&&V.link();if(!V||!V.api)throw new Error('La conexión con el portal no está disponible en esta copia de Isoflux.');
 if(!L||!L.proyectoId)throw new Error('Primero guarda el dibujo en un proyecto del SGC (en Isoflux: Archivo ▸ Proyecto del SGC).');
 let r;try{r=await V.api({a:'sgcRegistrosProyecto',proyectoId:L.proyectoId});}catch(x){throw new Error(x.auth?'Tu sesión del portal venció. Ingresa de nuevo en Isoflux y vuelve a intentar.':x.message);}
 return((r&&r.registros)||[]).map(x=>({v:[x.registroId,x.codigo].filter(Boolean).join(' · '),d:[String(x.titulo||'').slice(0,90),String(x.fecha||'').slice(0,10)].filter(Boolean).join(' · ')}));}
async function sgc(){const V=window.V19sgc,L=V&&V.link&&V.link();if(!V||!V.api)throw new Error('La conexión con el portal no está disponible en esta copia de Isoflux.');
 if(!L||!L.proyectoId)throw new Error('Primero guarda el dibujo en un proyecto del SGC (en Isoflux: Archivo ▸ Proyecto del SGC).');
 const p=PLAN.sched(),T=PLAN.tot(p),OP=PLAN.opRows();if(!p.act.length)throw new Error('El cronograma de obra no tiene actividades.');
 const A=p.act.map((a,i)=>({orden:i+1,id:a.id,fase:a.fase,actividad:a.nom,dias:a.dur,predecesora:a.dep||'',inicio:a.ini,fin:a.fin,responsable:a.resp||'',avance:a.av||0})).concat(OP.map((a,i)=>({orden:p.act.length+i+1,id:a.id,fase:a.fase,actividad:a.nom,dias:a.dur,predecesora:'',inicio:a.ini,fin:a.fin,responsable:a.resp,avance:a.av})));
 let r;try{r=await V.api({a:'sgcPlanoTrabajoGuardar',proyectoId:L.proyectoId,planoId:L.planoId||'',actualizarProyecto:true,avance:T.av,actividades:A});}catch(x){throw new Error(x.auth?'Tu sesión del portal venció. Ingresa de nuevo en Isoflux y vuelve a enviar.':x.message);}
 p.sync={fecha:new Date().toISOString(),proyectoId:L.proyectoId,version:r.version||''};return'Cronograma enviado al Gantt de «'+(L.proyecto||L.proyectoId)+'»'+(r.version?' (versión '+r.version+')':'')+'.';}
window.addEventListener('message',e=>{const m=e.data;if(!m||m.crn174!==1)return;
 if(LOCAL?e.source!==w:e.origin!==location.origin)return;
 if(m.t==='hola'){const nuevo=cli!==e.source||m.nuevo;cli=e.source;envia({t:'aqui'});if(nuevo){const A=window.OBRA69;sinc(true,A?{ats:{RK:A.RK,PASOS:A.PASOS}}:null);}else sinc(false);return;}
 if(e.source!==cli)return;
 if(m.t==='regs'){regs().then(L=>envia({t:'regs',regs:L}),x=>envia({t:'regs',error:x.message}));return;}
 const no=typeof RO!=='undefined'&&RO?'Este dibujo es de solo lectura.':'';
 if(m.t==='sgc'){(no?Promise.reject(new Error(no)):sgc()).then(t=>{sinc(true,{n:m.n,aviso:t});},x=>{sinc(true,{n:m.n,error:x.message});});return;}
 if(no||m.rev!==datos().rev){sinc(true,{n:m.n,error:no||'El dibujo cambió en Isoflux al mismo tiempo. Ya se muestra lo actual; repite el último cambio.'});return;}
 let ok=false;try{hs();ok=aplica(m);}catch(x){console.error('crn174',x);}
 if(ok)refresca();sinc(true,{n:m.n,error:ok?'':'No se pudo aplicar el cambio en el dibujo.'});});
setInterval(()=>sinc(false),900);

/* «Generar desde el dibujo» rehace las actividades: las que siguen existiendo conservan su plan de trabajo */
const cla=a=>(a.tp||'')+'|'+String(a.nom0||a.nom||'').replace(/\([^)]*\)/g,'').replace(/\s+/g,' ').trim().toLowerCase();
if(window.OBRA69&&OBRA69.actividades){const _a=OBRA69.actividades;OBRA69.actividades=function(){const L=_a.apply(this,arguments);try{const M={};((S.plan&&S.plan.act)||[]).forEach(a=>{if(a.pt)(M[cla(a)]=M[cla(a)]||[]).push(a.pt);});(L||[]).forEach(a=>{const q=M[cla(a)];if(q&&q.length)a.pt=JSON.parse(JSON.stringify(q.shift()));});}catch(e){console.error('crn174 gen',e);}return L;};}

/* …y también su origen. Las que la persona clasificó una por una y no salen del dibujo se conservan al final;
   como los números (A1, A2…) cambian, se corrigen las referencias «se deriva de» de actividades y fichas. */
function genera(){const V=((S.plan&&S.plan.act)||[]).slice(),fi=[];PLAN.gen();const N=S.plan.act;if(!V.length||N===V)return;
 const M={},id={};N.forEach(a=>(M[cla(a)]=M[cla(a)]||[]).push(a));const quedan=[];
 V.forEach(a=>{const q=M[cla(a)],b=q&&q.shift();if(b){id[a.id]=b.id;if(a.og)b.og=JSON.parse(JSON.stringify(a.og));}else if(a.og&&a.og.t)quedan.push(a);});
 const usados=new Set(N.map(a=>a.id));quedan.forEach(a=>{let n=a.id,k=0;while(usados.has(n))n=a.id+'_'+(++k);usados.add(n);id[a.id]=n;});
 quedan.forEach(a=>{a.dep=id[a.dep]||'';a.id=id[a.id];N.push(a);});
 S.nodes.concat(S.pipes).forEach(o=>(o.fichas||[]).forEach(f=>fi.push(f)));
 N.concat(fi).forEach(a=>{const d=a.og&&a.og.der;if(d&&d.slice(0,2)==='a|'){const n=id[d.slice(2)];if(n)a.og.der='a|'+n;else delete a.og.der;}});
 PLAN.sched();}
{const b=document.getElementById('pl_gen');if(b)b.onclick=()=>{if(PLAN.st().act.length&&!confirm('Se reemplazarán las actividades actuales por las generadas desde el dibujo. Las que tienen su propio origen se conservan. ¿Continuar?'))return;genera();PLAN.pinta();};}

function abrir(){if(w&&!w.closed){w.focus();return;}w=window.open(PAG+'#isoflux','isoflux_cronograma');if(!w)say('El navegador bloqueó la ventana. Permite las ventanas emergentes para abrir el cronograma.');}
let n=0;const iv=setInterval(()=>{const b=document.getElementById('bcrn');if(++n>60)clearInterval(iv);if(!b||document.getElementById('bcp174'))return;
 const x=document.createElement('button');x.id='bcp174';x.className=b.className;x.innerHTML='🗂️ Cronograma y planes de trabajo';x.title='Página propia: cronogramas de obra y mantenimiento, con el plan de trabajo de cada actividad. Lo que cambies queda en este dibujo.';x.onclick=abrir;b.before(x);clearInterval(iv);},400);
window.CRN174={abrir,datos};
try{const n=Math.max(...MAN.map(s=>parseInt(s.t,10)||0))+1;MAN.push({t:n+'. Cronograma y planes de trabajo (V46.2)',b:[
 ['p','Se abre en <b>Obra y mantenimiento ▸ Mantenimiento ▸ 🗂️ Cronograma y planes de trabajo</b>, en una pestaña propia del navegador. Mientras diga «Conectado a Isoflux», lo que se cambia allí queda en el dibujo; para conservarlo, guarde el dibujo como siempre.'],
 ['tbl',['Pestaña','Contenido'],[['🏗️ Cronograma de obra','Actividades de la obra, con fechas, responsables y avance.'],['🛠️ Cronograma de mantenimiento','Las fichas de trabajo de cada tubería y equipo.'],['🧭 Origen de los trabajos','De dónde salió cada trabajo, su documento, prioridad, fecha límite y cierre.'],['📋 Planes de trabajo','Los pasos de cada actividad.']]],
 ['ul',['<b>Registrar hallazgos:</b> pegue la lista de la visita, un hallazgo por renglón. Si el renglón empieza con el nombre del elemento y dos puntos, el trabajo queda en ese elemento.','<b>Trabajos derivados:</b> créelos desde el trabajo que los causó; cada uno muestra de cuál viene.','<b>Cierre:</b> lo que sale de una revisión o de una emergencia queda «Por verificar» hasta que se escribe quién comprobó el cierre y en qué fecha.','<b>Registros del SGC:</b> «Traer registros del SGC» permite citar como origen los registros del proyecto. Requiere que el dibujo esté guardado en un proyecto del SGC. Se trae la lista de registros, no los hallazgos que contienen.']]]});}catch(e){console.error('v174 guía',e);}
})();
