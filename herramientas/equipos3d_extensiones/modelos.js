/* Los equipos de la galería de Extensiones, con el motor 3D de Isoflux (v168).
   Unidades propias: el equipo cabe en x = ±9. x = derecha, y = arriba, z = hacia el frente.
   Colores: nombre de material de Isoflux o [color lineal, metal, rugosidad, grano]. */
(function(root){
const PI=Math.PI,m=(r,g,b,me,ro)=>[[r,g,b],me||0,ro==null?.36:ro,0];
const C={papel:m(.80,.80,.77,0,.7),haya:m(.50,.27,.11,0,.5),nogal:m(.16,.065,.025,0,.42),crema:m(.70,.62,.48,0,.55),muro:m(.62,.62,.60,0,.8),marino:m(.012,.04,.13,0,.32),turq:m(.01,.30,.34,0,.3),pizarra:m(.045,.055,.075,0,.4),violeta:m(.16,.06,.42,0,.32),menta:m(.10,.42,.27,0,.35),coral:m(.70,.10,.05,0,.33),laser:m(1.0,.02,.01,0,.3),verdeLed:m(.05,.95,.25,0,.25),piso:m(.42,.25,.12,0,.45),tela:m(.05,.17,.42,0,.85),lino:m(.68,.66,.60,0,.9)};
/* giro alrededor de los ejes propios, en grados */
const mat=(ax,ay,az)=>{const[a,b,c]=[ax,ay,az].map(v=>v*PI/180),f=p=>{let[x,y,z]=p;[x,y]=[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c)];[y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];[x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];return[x,y,z];};return[f([1,0,0]),f([0,1,0]),f([0,0,1])];};
const gira=(b,o,ax,ay,az,f)=>b.en(o,mat(ax,ay,az),f);
const cj=(b,x,y,z,w,h,d,mt,r)=>b.caja([x,y,z],w,h,d,r==null?Math.min(.35,w*.3,h*.3,d*.3):r,mt);
const cy=(b,x,y0,y1,z,r,mt,bi)=>b.en([x,0,z],'y',()=>b.cil(y0,y1,r,mt,bi));
const cz=(b,x,y,z0,z1,r,mt,bi)=>b.en([x,y,0],'z',()=>b.cil(z0,z1,r,mt,bi));
const lam=(b,x,y,z,w,h,k)=>b.placa([x,y,z],[0,0,1],[0,1,0],w,h,k);
const curva=(P,n)=>{const o=[],q=[P[0],...P,P[P.length-1]];for(let i=1;i<q.length-2;i++)for(let j=0;j<(n||10);j++){const t=j/(n||10);o.push([0,1,2].map(k=>.5*(2*q[i][k]+(q[i+1][k]-q[i-1][k])*t+(2*q[i-1][k]-5*q[i][k]+4*q[i+1][k]-q[i+2][k])*t*t+(3*q[i][k]-q[i-1][k]-3*q[i+1][k]+q[i+2][k])*t*t*t)));}o.push(P[P.length-1]);return o;};
const E={
 /* escáner con alimentador: entra la hoja, sale el texto */
 ocr(b){cj(b,0,.35,.5,15,.7,9.6,'grafito',.3);cj(b,0,3.2,0,14.4,5.2,7.6,'blanco',.9);cj(b,0,3.1,3.85,12.6,3.5,.5,C.marino,.2);lam(b,-2.2,3.3,4.13,6.6,2.4,'ocr');cz(b,4.3,3.3,4,4.45,.95,'azul',.12);cz(b,4.3,3.3,4.4,4.5,.45,'blanco',.05);
  cj(b,0,5.75,-.4,12.4,.5,2,'grafito',.15);gira(b,[0,5.4,-1],-24,0,0,()=>{cj(b,0,4.6,-.35,11.6,8.6,.45,'gris',.2);cj(b,0,5.1,.12,9.2,9.4,.14,C.papel,.05);b.placa([0,5.1,.21],[0,0,1],[0,1,0],9,9.2,'hoja');});for(const s of[-1,1])cj(b,s*5.2,6.6,-.9,.5,1.8,1.2,C.turq,.15);
  gira(b,[0,1.05,5],10,0,0,()=>{cj(b,0,0,2.4,9.2,.12,6.4,C.papel,.05);b.placa([0,.08,2.6],[0,1,0],[0,0,-1],8.8,5.8,'texto');});},
 /* videocámara en su trípode */
 video(b){for(let i=0;i<3;i++){const a=i*2*PI/3+.52,c=Math.cos(a),s=Math.sin(a);b.camino([[c*.5,6.4,s*.5],[c*4.6,.5,s*4.6]],.36,'alum');b.camino([[c*3.1,2.6,s*3.1],[c*4.8,.2,s*4.8]],.5,'negro');b.esfera([c*4.8,.35,s*4.8],.6,'caucho');}cy(b,0,5.4,8,0,.8,'negro',.15);cy(b,0,7.7,8.4,0,1.9,'grafito',.15);
  cj(b,0,11.4,-.6,5,5.6,9.6,'grafito',1.1);cj(b,0,13.9,-1.4,3.2,1,6,'negro',.4);cj(b,-2.55,11.3,-.8,.3,3.6,6.6,'gris',.12);
  b.en([0,11.4,0],'z',()=>{b.torno([[3.8,0],[3.8,2.2],[6.6,2.2],[6.7,2.5],[8.1,2.5],[8.2,2.35],[8.2,1.95],[7.3,1.7]],'negro');b.torno([[5,2.22],[5.05,2.36],[5.9,2.36],[5.95,2.22]],'acero');b.torno([[7.3,1.72],[7.55,1.1],[7.65,0]],'vidrio');});
  cj(b,1.7,14.6,2.6,.8,.7,.8,C.laser,.2);b.camino(curva([[-1,14.2,-4.4],[-1,16.2,-3.6],[-1,16.4,0],[-1,14.6,1.8]]),.42,'caucho');
  cj(b,2.7,11.6,3.1,.5,3.6,.6,'negro',.12);cj(b,5.9,11.6,3.1,6.2,4.6,.55,'negro',.25);lam(b,5.9,11.6,3.4,5.5,3.9,'rec');cj(b,2.6,11.2,-1.6,.25,2.6,4.6,'gris',.1);},
 /* radio parlante que lee en voz alta */
 voz(b){for(const s of[-1,1])cj(b,s*5.6,.3,0,1.6,.6,4.6,'caucho',.2);cj(b,0,5.4,0,16,9.8,6.2,C.nogal,1.3);cj(b,0,5.4,2.95,14.9,8.7,.6,C.crema,.25);
  b.en([-3.4,5.4,3.2],'z',()=>{b.torno([[0,3.7],[.35,3.6],[.4,3.2],[.1,3.1]],'laton');b.torno([[.1,3.15],[-.0,2.4],[-.1,1.2],[.1,1.1],[.35,.7],[.4,0]],'grafito');b.torno([[.12,3.12],[.3,2.9],[.25,2.5],[.06,2.3]],'caucho');for(let k=0;k<3;k++)b.en([.42,0,0],'x',()=>b.toro(.85+k*.8,.05,'laton'));});
  cj(b,3.9,7.1,3.3,5.8,3.5,.35,'negro',.15);lam(b,3.9,7.1,3.5,5.3,3.05,'voz');for(const[x,c]of[[2.1,'laton'],[5.7,'laton']])b.en([x,3.3,3.2],'z',()=>{b.cil(0,.15,1.15,'negro',.05);b.torno([[.1,1],[.9,.9],[1,.8],[1,0]],c);b.caja([1.02,.45,0],.06,.6,.14,.02,'negro');});cj(b,3.9,3.3,3.35,.9,.9,.4,C.coral,.12);
  b.camino(curva([[-5.6,10,0],[-5.4,12.2,0],[0,12.7,0],[5.4,12.2,0],[5.6,10,0]]),.4,'laton');for(const s of[-1,1])cj(b,s*5.6,10.3,0,1.2,.7,1.4,'laton',.15);b.camino([[7,10,-2],[8.6,17,-3.2]],i=>i?.09:.2,'acero');b.esfera([8.6,17,-3.2],.28,'acero');},
 /* impresora de cuentas de cobro */
 cobro(b){cj(b,0,.35,0,11.4,.7,11,'negro',.3);cj(b,0,3.8,0,11,6.6,10.4,'grafito',1);cj(b,0,6.9,-1.6,9.6,1,6.6,'gris',.4);cj(b,0,7.35,1.9,8.6,.35,.7,'acero',.1);cj(b,0,7.35,3,8.6,.35,.6,'negro',.1);
  gira(b,[0,7.3,2.45],-6,0,0,()=>{cj(b,0,4.6,0,7.4,9.4,.1,C.papel,.04);b.placa([0,4.6,.07],[0,0,1],[0,1,0],7.2,9.2,'recibo');});b.en([0,16.55,.98],'x',()=>b.torno([[-3.7,0],[-3.7,.45],[3.7,.45],[3.7,0]],C.papel));
  cj(b,-1.9,3.9,5.15,5.6,3.4,.3,'negro',.12);lam(b,-1.9,3.9,5.32,5.1,2.9,'cobrar');for(let i=0;i<3;i++)cj(b,3.4,5.1-i*1.2,5.25,1.9,.75,.45,['verde','amar','rojo'][i],.12);cj(b,5.5,3.6,0,.2,3.2,6,'gris',.08);},
 /* dos radios en conversación */
 chat(b){const R=(x,z,g,c,k)=>gira(b,[x,0,z],0,g,0,()=>{cj(b,0,5.2,0,5.6,10.2,3.2,c,.8);cj(b,0,.7,0,5.9,1.4,3.5,'negro',.4);cj(b,0,7.6,1.55,4.7,3.7,.3,'negro',.12);lam(b,0,7.6,1.73,4.2,3.2,k);for(let i=0;i<4;i++)cj(b,0,4.9-i*.65,1.62,3.6,.28,.2,'negro',.08);for(let i=0;i<3;i++)cj(b,-1.4+i*1.4,2.1,1.65,1,.6,.35,i==1?'verde':'gris',.12);cy(b,-1.7,10,11.2,0,.75,'negro',.1);cy(b,-1.7,11,16.6,0,.42,'caucho',.2);b.en([1.4,10.2,0],'y',()=>{b.torno([[0,.85],[.9,.75],[.95,.6],[.95,0]],'negro');});cj(b,-2.95,6.4,0,.4,2.6,1.4,'negro',.15);});R(-4.2,-1.2,12,'amar','chatA');R(4.4,1.6,-14,'azul','chatB');},
 /* análisis de trabajo seguro: tabla de verificación y casco */
 ats(b){gira(b,[-2.4,.4,-2.6],-20,8,0,()=>{cj(b,0,7.2,0,10.6,14.4,.5,C.haya,.18);cj(b,0,6.7,.34,9.4,12.4,.16,C.papel,.05);b.placa([0,6.7,.44],[0,0,1],[0,1,0],9.2,12.2,'ats');cj(b,0,13.5,.5,5,1.5,.5,'acero',.18);b.en([0,14.3,.45],'x',()=>b.cil(-2,2,.42,'acero',.08));cy(b,0,14.2,15.2,.4,.5,'acero',.1);});cj(b,-2.4,2.8,-6.4,1,6.2,.35,C.nogal,.1);
  gira(b,[4.4,.25,3.4],0,-38,0,()=>{const q=[];for(let i=0;i<=12;i++){const a=i/12*PI/2;q.push([Math.sin(a)*4.1,Math.cos(a)*4.1]);}b.en([0,.7,0],'y',()=>{b.torno(q,'amar');b.torno([[-.5,4.15],[-.5,4.5],[-.2,4.6],[.05,4.5],[.1,4.05]],'amar');});cy(b,0,.2,.5,3.2,3.1,'amar',.1);for(const s of[-1,0,1])b.camino([...Array(13)].map((_,i)=>{const a=(-62+i*10.4)*PI/180;return[s*1.25,.75+Math.cos(a)*4.12*(s?.96:1),Math.sin(a)*4.12*(s?.96:1)];}),s?.24:.36,'amar');});},
 /* archivador de normas */
 docs(b){cj(b,0,.4,0,10.6,.8,9.6,'negro',.2);cj(b,0,8.4,-.2,11,15.4,9.6,C.marino,.35);const F=(y,z,k)=>{cj(b,0,y,z+4.75,10,4.4,.6,C.tela,.22);cj(b,0,y-.95,z+5.25,3.4,.5,.5,'acero',.15);cj(b,0,y+.75,z+5.08,4.6,1.7,.12,'acero',.05);lam(b,0,y+.75,z+5.16,4.2,1.4,k);};F(3.4,0,'arcA');F(8.2,0,'arcB');
  /* cajón superior abierto, con carpetas */
  const z=5.6,y=13;F(y,z,'arcC');cj(b,0,y-1.7,2.6+z/2-1,9.4,.3,z+3,'gris',.1);for(const s of[-1,1])cj(b,s*4.65,y-.5,2.6+z/2-1,.25,2.8,z+3,'gris',.08);[['amar',-3],[C.papel,0],['rojo',3],[C.menta,-2]].forEach(([c,x],i)=>{gira(b,[0,y-1.4,8.9-i*.95],-7,0,0,()=>{cj(b,0,1.9,0,8.7,3.8,.22,c,.08);cj(b,x,4.1,0,2.4,.9,.22,c,.08);});});},
 /* anemómetro de paletas */
 anemo(b){cj(b,0,.3,0,8,.6,5,'negro',.25);cj(b,0,4.6,0,6.2,8.6,3,'amar',.9);cj(b,0,4.8,.9,5.4,7.6,1.6,'grafito',.5);cj(b,0,6.4,1.68,4.7,3.3,.2,'negro',.1);lam(b,0,6.4,1.8,4.3,2.9,'anemo');for(let i=0;i<3;i++)b.en([-1.5+i*1.5,3.4,1.65],'z',()=>b.cil(0,.4,.52,i==1?'rojo':'gris',.1));cj(b,0,2,1.7,3.6,.9,.35,'gris',.15);cy(b,0,8.6,10.2,0,.7,'negro',.15);
  b.en([0,14.3,0],'z',()=>{b.torno([[-1.2,4.4],[-1,4.7],[1,4.7],[1.2,4.4],[1.1,4.05],[-1.1,4.05],[-1.2,4.4]],'grafito');b.torno([[-.7,0],[-.7,.8],[.7,.8],[1,.5],[1,0]],'acero');});for(let i=0;i<8;i++)gira(b,[0,14.3,0],0,0,i*45,()=>gira(b,[2.35,0,0],38,0,0,()=>cj(b,0,0,0,3.2,1.7,.12,'naranja',.05)));for(let i=0;i<4;i++)gira(b,[0,14.3,-.9],0,0,i*90+22,()=>cj(b,2.3,0,0,4,.22,.22,'negro',.06));},
 /* multímetro convertidor de unidades */
 multi(b){cj(b,-1,7.4,0,9.2,14.6,3,'amar',1.2);cj(b,-1,7.4,.55,8,13.4,2.4,'grafito',.7);cj(b,-1,11.4,1.75,6.9,4,.25,'negro',.12);lam(b,-1,11.4,1.9,6.4,3.5,'multi');b.en([-1,5.7,1.7],'z',()=>{b.cil(0,.2,2.6,'negro',.06);b.torno([[.15,1.75],[.8,1.6],[.9,1.45],[.9,0]],'gris');b.caja([.95,.55,0],.25,2.2,.5,.08,'rojo');for(let i=0;i<12;i++){const a=(i*30+15)*PI/180;b.caja([.22,Math.cos(a)*2.2,Math.sin(a)*2.2],.06,.34,.34,.03,i%3?'blanco':'naranja');}});for(let i=0;i<3;i++)b.en([-3.4+i*2.4,1.9,1.7],'z',()=>{b.torno([[0,.75],[.3,.7],[.3,.42],[0,.4]],i==1?'negro':'rojo');});
  b.en([-3.4,1.9,1.9],'z',()=>b.cil(0,1.4,.42,'negro',.08));b.en([1.4,1.9,1.9],'z',()=>b.cil(0,1.4,.42,'rojo',.08));b.camino(curva([[-3.4,1.9,3.2],[-4,1.1,4.8],[-4.6,.3,6.4],[-2.4,.3,7.6],[.2,.5,7]],12),.2,'caucho');b.camino(curva([[1.4,1.9,3.2],[1.7,1,4.2],[4.4,.3,3.6],[6.8,.35,2.2],[7.4,.7,.4]],12),.2,C.coral);
  b.camino([[.2,.5,7],[3.4,.6,5.8]],.42,'negro');b.camino([[3.4,.6,5.8],[4.8,.65,5.3]],.13,'acero');b.camino([[7.4,.7,.4],[7.4,1.2,-2.8]],.42,'rojo');b.camino([[7.4,1.2,-2.8],[7.4,1.4,-4.4]],.13,'acero');},
 /* cilindro de GLP en báscula */
 glp(b){cj(b,0,1,1,13,1.2,12,'grafito',.4);cj(b,0,1.75,1.6,12,.4,10.4,'inox',.12);for(const x of[-1,1])for(const z of[-1,1])cy(b,x*5.4,0,.5,1+z*4.8,.7,'caucho',.1);
  b.en([1.4,1.9,2],'y',()=>{b.torno([[0,0],[0,2.9],[.9,2.9],[.9,2.6],[1,2.6]],'gris');b.torno([[.6,2],[.9,3.2],[1.7,4],[2.4,4.2],[8.4,4.2],[9.2,3.95],[9.9,3.2],[10.3,2],[10.4,0]],'gris');b.torno([[5.3,4.2],[5.3,4.3],[5.6,4.3],[5.6,4.2]],'alum');b.torno([[10,2.8],[12.3,2.8],[12.5,2.65],[12.3,2.5],[10,2.5]],'gris');b.cil(10.3,11.3,.7,'laton',.1);b.tuerca(11.2,12.1,.85,'laton');b.cil(12,13,.35,'laton',.05);b.en([13,0,0],'x',()=>b.toro(1,.26,'rojo'));b.cil(12.8,13.2,.4,'rojo',.05);});lamCurva(b,1.4,2,4.24,5.4,3.8,3.4,'cil');
  b.camino([[-5.4,1.4,-4],[-5.4,13.6,-4]],.45,'inox');cj(b,-5.4,15.2,-3.6,6.6,4.2,1.5,'azul',.5);cj(b,-5.4,15.3,-2.82,5.9,3.2,.2,'negro',.1);lam(b,-5.4,15.3,-2.7,5.5,2.8,'bascula');},
 /* altímetro de escritorio */
 alti(b){cj(b,0,.9,0,13,1.8,7,C.nogal,.45);cj(b,0,1.95,0,11.4,.4,5.6,'laton',.12);for(const s of[-1,1])b.camino(curva([[s*4.4,2,0],[s*5.6,4,0],[s*6.4,7.6,0]]),.42,'laton');for(const s of[-1,1])b.en([s*6.1,8.8,0],s>0?'x':'-x',()=>{b.cil(0,.9,.8,'laton',.12);b.cil(.8,1.6,.5,'laton',.1);});
  gira(b,[0,8.8,0],-10,0,0,()=>{b.en([0,0,0],'z',()=>{b.torno([[-1.9,0],[-1.9,5.2],[-1.5,5.9],[1,6.1],[1.3,6.5],[1.8,6.5],[2,6.2],[1.9,5.6],[1.4,5.45],[1.4,0]],'laton');});b.disco([0,0,1.46],5.5,'alti');gira(b,[0,0,1.7],0,0,117.5,()=>{cj(b,0,1.7,0,.3,4.8,.12,'rojo',.04);cj(b,0,-1.1,0,.5,1.5,.12,'rojo',.05);});cz(b,0,0,1.5,2.05,.5,'laton',.08);});cy(b,0,14.6,16,-.8,.55,'laton',.1);b.en([0,16.6,-.8],'z',()=>b.toro(.9,.2,'laton'));},
 /* ducto de evacuación con medidor de tiro */
 ducto(b){cj(b,0,.4,0,16,.8,9,'piedra',.2);b.en([-3.4,.8,-.6],'y',()=>{b.torno([[0,3.3],[.5,3.3],[.6,2.7]],'galv');b.torno([[.4,2.6],[12,2.6]],'galv');for(const y of[4.4,8.6])b.torno([[y,2.6],[y+.1,2.8],[y+.6,2.8],[y+.7,2.6]],'galv');b.torno([[11.6,2.6],[11.7,2.85],[12.4,2.85],[12.4,2.4],[11,2.4],[11,0]],'galv');b.torno([[14,4.1],[14.05,4.2],[14.3,4.1],[16.4,.3],[16.45,0]],'galv');b.torno([[14.02,4.1],[14.4,0]],'galv');for(let i=0;i<4;i++){const a=i*PI/2+.6;b.en([11.6,Math.cos(a)*2.75,Math.sin(a)*2.75],'x',()=>b.cil(0,2.7,.2,'acero',.03));}});
  b.placa([-3.4,3.6,2.05],[0,0,1],[0,1,0],1.4,1.8,'sube');
  cj(b,4.6,5.6,1.4,6.4,9.4,2.4,'azul',.7);cj(b,4.6,7.6,2.65,5.4,3.4,.25,'negro',.12);lam(b,4.6,7.6,2.8,5,3,'tiro');for(let i=0;i<3;i++)b.en([2.9+i*1.7,4.4,2.55],'z',()=>b.cil(0,.4,.58,['gris','verde','gris'][i],.1));cj(b,4.6,2.4,2.62,4,1,.2,'blanco',.05);for(const s of[-1,1])cy(b,4.6+s*1.3,10.2,11.1,1.4,.42,'laton',.06);
  b.camino(curva([[3.3,11,1.4],[3.2,13,1.4],[1.4,13.2,.8],[.2,10.8,-.2],[-.7,10.4,-.6]],12),.28,'rojo');b.en([-.95,10.4,-.6],'x',()=>{b.tuerca(0,.7,.65,'laton');});},
 /* analizador de gases de combustión con su sonda */
 gases(b){cj(b,-3.2,.3,0,8,.6,5.4,'negro',.25);cj(b,-3.2,7.2,0,7.8,13.4,3.6,'grafito',.9);cj(b,-3.2,7.2,.35,8.2,9.6,3.2,'azul',.7);cj(b,-3.2,9.6,1.9,6.6,5.6,.4,'negro',.2);lam(b,-3.2,9.6,2.13,6,5,'gases');for(let i=0;i<6;i++)b.en([-5+(i%3)*1.8,5-Math.floor(i/3)*1.5,1.9],'z',()=>b.cil(0,.4,.58,i==1?'verde':i==4?'rojo':'gris',.1));cj(b,-3.2,1.5,1.7,4,.8,.3,'gris',.1);cj(b,-3.2,14.3,0,5,1,2.4,'negro',.3);
  for(const s of[0,1])cy(b,-4.4+s*2.2,14.6,15.6,0,.5,'laton',.06);b.camino(curva([[-2.2,15.4,0],[-1.8,17.2,.2],[1.4,17,1.2],[3.4,12,3],[2.6,5,4],[4.2,1.2,4.6],[6.6,1.6,3.4]],12),.36,'caucho');
  b.camino([[6.6,1.6,3.4],[6.6,6,1.2]],.85,'negro');b.camino([[6.6,5.8,1.3],[6.6,6.4,1]],1.15,'gris');b.camino([[6.6,6.2,1.1],[6.6,17,-4.3]],.26,'inox');b.en([6.6,9.4,-.5],[0,.894,-.447],()=>b.torno([[0,.3],[0,1.05],[1.3,.5],[1.3,.3]],'laton'));},
 /* distanciómetro láser y su blanco */
 laser(b){cj(b,0,.35,0,17.6,.7,8,'grafito',.25);gira(b,[3.6,3,.4],-38,0,0,()=>{cj(b,0,0,0,10,5.2,2.6,'amar',.8);cj(b,.2,0,.3,9,4.3,2.4,'negro',.5);cj(b,-1.3,0,1.45,4.9,3.4,.2,'grafito',.08);lam(b,-1.3,0,1.57,4.5,3,'laser');for(let i=0;i<4;i++)b.en([1.9+(i%2)*1.5,.8-Math.floor(i/2)*1.6,1.45],'z',()=>b.cil(0,.35,.55,i==0?'rojo':'gris',.1));b.en([-5,.9,0],'-x',()=>{b.cil(-.1,.25,.75,'negro',.06);b.cil(.2,.3,.4,C.laser,.03);});b.en([-5,-1.1,0],'-x',()=>b.cil(-.1,.22,.9,'vidrio',.06));});
  b.camino([[-1.7,3.7,-.15],[-7.5,3.7,-.15]],.1,C.laser);cj(b,-8,4.2,0,.7,7.8,6.8,C.papel,.12);b.en([-7.66,3.7,-.15],'x',()=>{b.cil(0,.06,2.3,'rojo',.01);b.cil(.04,.1,1.6,'blanco',.01);b.cil(.08,.14,.85,'rojo',.01);});for(let i=0;i<16;i++)cj(b,-7.4+i,.74,3.2,.08,.1,i%5?.6:1.2,'blanco',.02);},
 /* cámara de inspección con cable flexible */
 boro(b){cj(b,-3.4,.35,-.6,6.4,.7,6,'negro',.25);gira(b,[-3.4,4.2,-1],8,0,0,()=>cj(b,0,0,0,3.4,7.6,3.6,'grafito',.9));cj(b,-3.4,6,1.05,1.2,1.7,.7,'rojo',.2);cj(b,-3.4,11.4,-.2,9.6,7.6,3.2,'naranja',1);cj(b,-3.4,11.4,1.35,8.6,6.6,.5,'negro',.3);lam(b,-3.4,11.6,1.63,7.7,5.2,'boro');for(let i=0;i<4;i++)cj(b,-6+i*1.75,8.55,1.62,1,.38,.15,i?'gris':'verde',.05);
  b.en([1.3,11.4,-.2],'x',()=>{b.cil(0,1.2,1,'negro',.12);b.tuerca(1,1.9,.8,'acero');});const P=curva([[3,11.4,-.2],[5,11.6,-.2],[7.4,9.6,0],[7.2,5.4,1],[5,3.6,2.8],[2.6,5,4.6]],16);b.camino(P,.36,'negro');P.forEach((p,i)=>{if(i%2==0&&i<P.length-1){const q=P[i+1];b.en(p,[q[0]-p[0],q[1]-p[1],q[2]-p[2]],()=>b.toro(.36,.09,'acero'));}});
  const a=P[P.length-1],z=P[P.length-3];b.en(a,[a[0]-z[0],a[1]-z[1],a[2]-z[2]],()=>{b.cil(-.1,1.9,.75,'inox',.1);b.cil(1.85,2,.6,'vidrio',.03);for(let i=0;i<6;i++){const t=i*PI/3;b.en([1.95,Math.cos(t)*.45,Math.sin(t)*.45],'x',()=>b.cil(0,.08,.11,'blanco',.01));}});},
 /* detector de monóxido en su muro */
 detector(b){cj(b,0,7.4,-2,17,14.8,1.6,m(.12,.27,.36,0,.8),.12);cj(b,0,.7,-1.05,17,1.4,.5,'blanco',.12);cj(b,0,8.4,-.2,12,9.6,2.6,'blanco',1.1);cj(b,0,8.4,1.05,10.8,8.4,.5,'blanco',.4);cj(b,-1.6,10,1.32,6,3.4,.2,'negro',.1);lam(b,-1.6,10,1.44,5.6,3,'co');for(let i=0;i<5;i++)cj(b,-1.6,7-i*.62,1.32,5.6,.28,.16,'grafito',.06);b.en([3.5,6,1.25],'z',()=>{b.torno([[0,1.35],[.3,1.25],[.35,1.1],[.35,0]],'rojo');});[['verde',C.verdeLed],['amar','amar'],['rojo','rojo']].forEach(([,c],i)=>b.en([3.5,11.2-i*1.05,1.25],'z',()=>b.torno([[0,.36],[.2,.3],[.3,0]],c)));
  cj(b,6.2,2.9,-1,3,3.2,.35,'blanco',.12);for(const s of[-1,1])cj(b,6.2+s*.55,2.9,-.8,.22,.9,.06,'negro',.02);},
 /* rejilla de ventilación con medidor de área libre */
 rejilla(b){const B=[.40,.13,.07],l=m(...B,0,.75);cj(b,0,8,-1.8,17,16,1.4,C.crema,.08);for(let f=0;f<8;f++)for(let c=-1;c<5;c++){const w=4.1,x=-8.5+c*4.25+(f%2?2.1:0)+2.05,a=Math.max(-8.5,x-w/2),z=Math.min(8.5,x+w/2);if(z-a>.4)cj(b,(a+z)/2,1+f*2,-1.1,z-a,1.8,.7,l,.12);}
  cj(b,-1.2,10,-.5,11.6,9.6,.9,'blanco',.25);cj(b,-1.2,10,-.02,10.2,8.2,.1,'negro',.02);for(let i=0;i<8;i++)gira(b,[-1.2,6.6+i*.98,.25],-38,0,0,()=>cj(b,0,0,0,10.2,1.05,.14,'gris',.05));for(const s of[-1,1])for(const t of[-1,1])cz(b,-1.2+s*5.4,10+t*4.4,-.1,.12,.25,'acero',.04);
  cj(b,-3.4,2.6,1.4,8.4,4.6,2.2,'grafito',.6);cj(b,-3.4,2.8,2.45,7.4,3.4,.3,'negro',.12);lam(b,-3.4,2.8,2.62,7,3,'rejilla');
  gira(b,[5.2,2.5,2],0,-10,0,()=>{cj(b,0,0,0,4.8,4.8,2.4,'amar',1);b.en([0,0,1.15],'z',()=>{b.cil(0,.2,1.7,'negro',.06);b.cil(.15,.28,1.1,'acero',.05);});cj(b,-2.5,-2,0,1.2,.5,1.5,'negro',.1);});},
 /* maqueta de apartaestudio */
 maqueta(b){cj(b,0,.35,0,18,.7,16.4,'grafito',.2);cj(b,0,.85,0,17,.4,15.4,C.piso,.06);for(let i=1;i<9;i++)cj(b,0,1.06,-7.7+i*1.72,17,.02,.05,C.nogal,.005);cj(b,-8.2,4.8,0,.7,7.6,15.4,'blanco',.08);cj(b,0,4.8,-7.4,17,7.6,.7,'blanco',.08);
  /* baño, con muro bajo */cj(b,-3,4.2,-4.8,.45,6.4,4.6,C.lino,.06);cj(b,-5.5,1.08,-4.8,4.8,.1,4.6,C.turq,.02);cj(b,-6.4,1.9,-6.1,1.5,1.4,1.7,'blanco',.4);cj(b,-6.4,3,-6.8,1.7,1.7,.6,'blanco',.2);cj(b,-6.9,3.1,-3.6,1.5,.5,1.5,'blanco',.15);cy(b,-7,1,3,-3.6,.3,'blanco',.05);
  /* cocina */cj(b,1.6,2.3,-6.2,4.4,2.6,1.8,C.haya,.1);cj(b,1.6,3.7,-6.2,4.6,.25,2,'grafito',.06);for(const x of[.6,1.7])cy(b,x,3.8,3.95,-6.2,.4,'hierro',.03);cj(b,3,3.85,-6.2,1.1,.06,1.1,'acero',.02);cj(b,5,3.4,-6.1,2,4.8,2,'inox',.18);cj(b,4.35,3.9,-5.05,.12,2,.14,'negro',.03);
  /* calentador con ducto y dos rejillas */cj(b,-1.6,5.8,-6.6,1.5,2.4,1,'blanco',.15);b.placa([-1.6,5.2,-6.08],[0,0,1],[0,1,0],.7,.5,'agua');cy(b,-1.6,6.9,9.6,-6.6,.3,'galv',.03);for(const y of[1.9,7.7]){cj(b,7.3,y,-7,1.7,1,.14,'alum',.03);for(let i=0;i<3;i++)cj(b,7.3,y-.28+i*.28,-6.9,1.4,.1,.08,'negro',.01);}
  /* ventana */cj(b,-7.82,5.4,3.4,.16,3.6,5,'alum',.05);for(const z of[2.2,4.6])cj(b,-7.72,5.4,z,.1,3,2.1,m(.10,.32,.55,0,.08),.02);
  /* cama, sofá, mesa */cj(b,-5,1.6,3.6,5.4,1,4.2,C.nogal,.12);cj(b,-4.9,2.4,3.6,5.2,.9,4,'blanco',.3);cj(b,-4,2.65,3.6,3.5,.7,4.15,C.tela,.25);for(const z of[2.6,4.6])cj(b,-6.8,3,z,1.1,.45,1.6,C.papel,.2);
  cj(b,5.4,1.8,4.6,4.8,1.2,2.2,C.coral,.3);cj(b,5.4,2.6,5.7,4.8,2,.7,C.coral,.25);for(const s of[-1,1])cj(b,5.4+s*2.3,2.2,4.7,.6,1.6,2.4,C.coral,.2);cy(b,3.4,2.4,2.65,-.4,1.7,C.haya,.05);cy(b,3.4,1,2.5,-.4,.2,'negro',.03);for(const[x,z]of[[1,-.4],[5.8,-.4]]){cy(b,x,1.8,2,z,.7,C.menta,.05);cy(b,x,1,1.9,z,.14,'acero',.02);}cj(b,5.4,1.1,2.6,5,.08,2.4,C.lino,.02);
},
 /* calculadora científica de mesa */
 calc(b){gira(b,[0,.4,0],-24,0,0,()=>{cj(b,0,8.2,-.2,11.6,16.4,1.9,'grafito',.9);cj(b,0,8.2,.75,10.8,15.6,.5,C.pizarra,.24);cj(b,0,13.5,1.05,9.4,3.5,.3,'negro',.14);lam(b,0,13.5,1.22,8.8,3,'calc');
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)cj(b,-3.6+j*2.4,10.3-i*1.75,1.2,1.95,1.25,.8,i==5&&j==3?C.coral:j==3?'naranja':i<2?'azul':'blanco',.26);});cj(b,0,3.4,-6,5,6.6,.5,'acero',.12);cj(b,0,.25,-2.6,11,.5,8,'negro',.2);},
 /* graficadora: pantalla de laboratorio con las dos curvas */
 grafica(b){for(const s of[-1,1])cj(b,s*5.8,.4,0,1.8,.8,6.4,'caucho',.25);cj(b,0,6.6,0,17,11.6,6.4,'gris',.9);cj(b,0,6.6,3.1,16,10.6,.5,'grafito',.22);cj(b,-2.1,7,3.35,10.8,8.6,.35,'negro',.15);lam(b,-2.1,7,3.55,10.2,8,'grafica');
  for(const[y,k]of[[10,C.marino],[6.9,'naranja']])b.en([5.7,y,3.3],'z',()=>{b.cil(0,.2,1.35,'negro',.05);b.torno([[.15,1.1],[1,1],[1.12,.85],[1.12,0]],k);b.caja([1.13,.5,0],.08,.7,.18,.03,'blanco');});for(let i=0;i<2;i++)for(let j=0;j<2;j++)cj(b,4.9+i*1.6,4.4-j*1.3,3.5,1.15,.75,.5,i+j?'blanco':'verde',.14);
  b.camino(curva([[-5.6,12.2,0],[-5.4,14.2,0],[0,14.6,0],[5.4,14.2,0],[5.6,12.2,0]]),.42,'negro');for(const s of[-1,1])cj(b,s*5.6,12.5,0,1.3,.7,1.5,'acero',.15);},
 /* libreta de argollas con lápiz */
 notas(b){gira(b,[-1,.3,0],-26,6,0,()=>{cj(b,0,7.4,-.35,11.6,14.4,.4,C.marino,.12);cj(b,0,7.3,.1,11,13.6,.6,C.papel,.08);b.placa([0,7.3,.42],[0,0,1],[0,1,0],10.8,13.4,'notas');for(let i=0;i<9;i++)b.en([-4.6+i*1.15,14.1,.05],'x',()=>b.toro(.72,.13,'acero'));});cj(b,-1,2.6,-5.6,3,5.4,.4,C.nogal,.1);
  gira(b,[6.4,1,4.6],0,34,0,()=>{b.en([0,0,0],'z',()=>{b.cil(-6,3.4,.62,'amar',.04);b.cil(-6.9,-6,.66,'acero',.05);b.cil(-7.9,-6.9,.6,C.coral,.2);b.torno([[3.4,.6],[5,.2]],C.haya);b.torno([[5,.2],[5.5,.02]],'negro');});});},
 /* tablero de tareas pendientes */
 tareas(b){gira(b,[0,.3,-1],-20,0,0,()=>{cj(b,0,7.6,0,12,15,.55,C.haya,.2);cj(b,0,7,.36,10.6,12.8,.16,C.papel,.05);b.placa([0,7,.46],[0,0,1],[0,1,0],10.4,12.6,'tareas');cj(b,0,14.1,.5,5.4,1.6,.55,'acero',.18);b.en([0,15,.45],'x',()=>b.cil(-2.2,2.2,.45,'acero',.08));});cj(b,0,2.8,-5.9,1.2,6,.4,C.nogal,.1);
  gira(b,[4.9,1.1,5.2],0,-52,0,()=>{b.en([0,0,0],'z',()=>{b.cil(-4,2,.8,'verde',.15);b.cil(2,3.3,.55,'blanco',.05);b.torno([[3.3,.45],[4.2,.12]],'negro');});});},
};
/* rótulo que sigue la curva de un cilindro: tiras de la misma imagen */
function lamCurva(b,x,z,R,w,y0,h,k){const n=10,T=w/R;b.franja(k,n,i=>{const a=PI/4-T/2+T*i/n;return[[x+Math.sin(a)*R,z+Math.cos(a)*R],[Math.sin(a),Math.cos(a)]];},y0,y0+h);}
root.EXT3D=E;
/* pantallas y rótulos: c = lienzo, R(clave, dibujo en 256×256) */
root.EXT3D_CALCOS=(c,R)=>{
 const P=(k,w,h,bg,f)=>R(k,()=>{const s=100/h;c.save();c.scale(256/(w*s),2.56);const W=w*s;c.fillStyle=bg;c.fillRect(0,0,W,100);c.textBaseline='middle';f(W);c.restore();});
 const T=(t,x,y,s,co,al,f)=>{c.fillStyle=co;c.textAlign=al||'center';c.font='700 '+s+'px '+(f?'"Courier New",monospace':'Arial');c.fillText(t,x,y);};
 const L=(x,y,w,h,co)=>{c.fillStyle=co;c.fillRect(x,y,w,h);},N='#07131d',CI='#5fd7ff',VE='#5cf09a',NA='#ffb04a';
 P('ocr',6.6,2.4,N,W=>{T('Aa',W*.24,52,62,'#fff');T('→',W*.5,50,46,CI);for(let i=0;i<4;i++)L(W*.63,20+i*17,W*(i==3?.18:.29),8,VE);});
 P('hoja',9,9.2,'#f3f3ee',W=>{T('INFORME',W/2,13,9,'#223','center');for(let i=0;i<11;i++)L(12,25+i*6,(i%4==3?.5:.76)*W,2.4,'#556');c.fillStyle='#2b7de0';c.fillRect(12,91,W-24,1.6);});
 P('texto',8.8,5.8,'#f6f6f2',W=>{for(let i=0;i<6;i++)L(12,16+i*13,(i%3==2?.45:.78)*W,5,i==0?'#0a63c9':'#39424d');});
 P('rec',5.5,3.9,'#0c2236',W=>{L(10,24,W-20,60,'#dfe9f2');L(10,24,W-20,11,'#2f7fd8');L(18,43,W*.32,34,'#9fc3ea');for(let i=0;i<4;i++)L(W*.5,43+i*9,W*.36,4,'#5a6b7c');c.fillStyle='#ff3b30';c.beginPath();c.arc(18,12,6,0,7);c.fill();T('REC 00:24',30,13,14,'#fff','left');});
 P('voz',5.3,3.05,N,W=>{T('Hola, ingeniero',W/2,20,18,'#fff');for(let i=0;i<19;i++){const h=8+34*Math.abs(Math.sin(i*1.3)*Math.cos(i*.45));L(W*.08+i*W*.0455,64-h/2,W*.026,h,CI);}T('▶ LEYENDO',W/2,92,11,VE);});
 P('recibo',7.2,9.2,'#f7f7f3',W=>{T('CUENTA DE COBRO',W/2,10,6.6,'#111');T('N.º 0001',W/2,20,7,'#555');for(let i=0;i<5;i++){L(8,30+i*8,W*.46,2.6,'#666');L(W-26,30+i*8,18,2.6,'#666');}L(8,71,W-16,1,'#111');T('TOTAL $',8,79,9,'#111','left');for(let i=0;i<26;i++)L(12+i*2.1,88,i%3?1:.5,8,'#111');});
 P('cobrar',5.1,2.9,N,W=>{T('LISTA',W/2,26,20,VE);T('$ 0,00',W/2,62,36,'#fff');});
 const bur=(x,y,w,h,co,d)=>{c.fillStyle=co;c.beginPath();c.roundRect(x,y,w,h,7);c.fill();c.beginPath();c.moveTo(d?x+w-16:x+8,y+h-1);c.lineTo(d?x+w-4:x+4,y+h+9);c.lineTo(d?x+w-8:x+20,y+h-1);c.fill();};
 P('chatA',4.2,3.2,N,W=>{bur(8,10,W*.66,26,'#e9f1f8');L(16,18,W*.45,4,'#567');L(16,26,W*.3,4,'#567');bur(W*.28,54,W*.64,26,'#25b46b',1);L(W*.36,62,W*.45,4,'#fff');L(W*.36,70,W*.3,4,'#fff');});
 P('chatB',4.2,3.2,N,W=>{bur(W*.28,10,W*.64,26,'#2f8bff',1);L(W*.36,18,W*.45,4,'#fff');L(W*.36,26,W*.28,4,'#fff');bur(8,54,W*.6,26,'#e9f1f8');for(let i=0;i<3;i++){c.fillStyle='#456';c.beginPath();c.arc(24+i*16,67,4.5,0,7);c.fill();}});
 P('ats',9.2,12.2,'#fafaf6',W=>{L(0,0,W,13,'#e0a100');T('ATS',W/2,7,9,'#141414');for(let i=0;i<7;i++){const y=24+i*10;c.strokeStyle='#345';c.lineWidth=1;c.strokeRect(6,y-3.5,7,7);if(i<5){c.strokeStyle='#12944a';c.lineWidth=2;c.beginPath();c.moveTo(7.5,y);c.lineTo(9.5,y+2.5);c.lineTo(14,y-4);c.stroke();}L(18,y-2.6,W*(i%2?.5:.64),2,'#556');L(18,y+1,W*.36,1.4,'#9aa');}L(W-32,94,26,.8,'#223');});
 const ar=(k,t)=>P(k,4.2,1.4,'#f5f5f0',W=>T(t,W/2,54,66,'#1b2733'));ar('arcA','RETIE');ar('arcB','NTC');ar('arcC','NORMAS');
 P('anemo',4.3,2.9,'#a9bfa0',W=>{T('1.8',W*.36,42,50,'#10180f','center',1);T('m/s',W*.83,50,19,'#10180f');T('CAUDAL m³/h',W/2,86,17,'#10180f');});
 P('multi',6.4,3.5,'#a9bfa0',W=>{T('1 bar',W/2,26,32,'#10180f');T('14.504 psi',W/2,68,31,'#10180f');});
 P('bascula',5.5,2.8,N,W=>{T('20.0 kg',W/2,32,42,VE);T('≈ 10.4 gal',W/2,76,28,NA);});
 P('cil',3.8,3.4,'#f2f4f5',W=>{T('GLP',W/2,40,46,'#b3130f');T('PROPANO',W/2,78,17,'#1b2733');});
 R('alti',()=>{c.fillStyle='#f6f1e2';c.fillRect(0,0,256,256);c.save();c.beginPath();c.arc(128,128,66,0,7);c.clip();c.fillStyle='#bfdcec';c.fillRect(0,0,256,256);const M=(p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();};M([[50,200],[104,94],[150,170],[170,200]],'#4c7f9b');M([[90,200],[158,108],[212,200]],'#2f5f4b');M([[104,94],[92,118],[104,112],[114,120]],'#fff');c.restore();c.strokeStyle='#222';for(let i=0;i<=40;i++){const a=(135+i*6.75)*PI/180,r=i%5?112:106;c.lineWidth=i%5?1.5:3.5;c.beginPath();c.moveTo(128+Math.cos(a)*121,128+Math.sin(a)*121);c.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);c.stroke();}c.fillStyle='#1b1b1b';c.font='700 20px Arial';c.textAlign='center';for(let i=0;i<=8;i++){const a=(135+i*33.75)*PI/180;c.fillText(i*5,128+Math.cos(a)*89,128+Math.sin(a)*89);}c.font='700 13px Arial';c.fillText('msnm ×100',128,232);});
 P('sube',1.4,1.8,'#c9ced3',W=>{c.fillStyle='#c0201a';c.beginPath();c.moveTo(W/2,10);c.lineTo(W-10,50);c.lineTo(W/2+12,50);c.lineTo(W/2+12,90);c.lineTo(W/2-12,90);c.lineTo(W/2-12,50);c.lineTo(10,50);c.fill();});
 P('tiro',5,3,N,W=>{T('TIRO',W/2,18,18,CI);T('-5.0',W*.44,56,46,'#fff');T('Pa',W*.84,60,22,'#fff');L(12,84,W-24,6,'#234');L(12,84,W*.5,6,VE);});
 P('gases',6,5,N,W=>{L(0,0,W,15,'#1b62b5');T('COMBUSTIÓN',W/2,8,10,'#fff');[['O₂','4.2 %',CI],['CO','28 ppm',VE],['CO₂','9.6 %',NA],['Tº','148 °C','#ff8f7a']].forEach(([a,v,k],i)=>{T(a,8,29+i*19,14,'#cfe0ee','left');T(v,W-8,29+i*19,16,k,'right');});});
 P('laser',4.5,3,'#a9bfa0',W=>{T('d =',W*.2,30,20,'#10180f');T('0.64',W*.45,60,48,'#10180f');T('m',W*.87,66,28,'#10180f');});
 R('boro',()=>{c.fillStyle='#1a120c';c.fillRect(0,0,256,256);for(let i=7;i>0;i--){const v=20+i*17;c.fillStyle=`rgb(${v*1.15|0},${v*.86|0},${v*.6|0})`;c.beginPath();c.ellipse(132-(7-i)*3,128+(7-i)*3,i*19,i*24,0,0,7);c.fill();}c.fillStyle='#d8d8d2';c.fillRect(0,170,256,18);c.fillStyle='#e8b43a';c.fillRect(0,206,256,14);c.strokeStyle='#5cf09a';c.lineWidth=5;c.strokeRect(74,66,108,116);c.fillStyle='#ff4036';c.beginPath();c.arc(24,28,9,0,7);c.fill();});
 P('co',5.6,3,'#a9bfa0',W=>{T('0',W*.4,46,66,'#10180f','center',1);T('ppm',W*.72,58,24,'#10180f');T('CO',W*.15,20,20,'#10180f');T('NORMAL',W/2,88,15,'#10180f');});
 P('rejilla',7,3,N,W=>{T('ÁREA LIBRE',W/2,20,20,CI);T('600 cm²',W/2,62,44,'#fff');});
 P('calc',8.8,3,'#a9bfa0',W=>{T('sin(30)+√(16)',W-12,24,22,'#10180f','right');T('4,5',W-12,68,50,'#10180f','right',1);T('DEG',10,88,14,'#10180f','left');});
 P('grafica',10.2,8,N,W=>{c.strokeStyle='#23405a';c.lineWidth=.7;for(let i=1;i<10;i++){c.beginPath();c.moveTo(i*W/10,0);c.lineTo(i*W/10,100);c.moveTo(0,i*10);c.lineTo(W,i*10);c.stroke();}c.strokeStyle='#7f9bbb';c.lineWidth=1.3;c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,100);c.moveTo(0,62);c.lineTo(W,62);c.stroke();const G=(f,k)=>{c.strokeStyle=k;c.lineWidth=3;c.beginPath();for(let i=0;i<=80;i++){const x=i/80*20-10,y=62-f(x)*4.6;i?c.lineTo(i/80*W,y):c.moveTo(0,y);}c.stroke();};G(x=>x*x/10,'#ffb020');G(x=>4*Math.sin(x*.8),CI);T('f(x)',8,10,10,CI,'left');T('g(x)',34,10,10,'#ffb020','left');});
 P('notas',10.8,13.4,'#fbf3cf',W=>{L(12,0,.8,100,'#e08a80');for(let i=0;i<9;i++)L(0,19+i*9,W,.6,'#a9c4dc');T('NOTAS',W/2+5,12,8,'#1d3f77');c.strokeStyle='#1d3f77';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();for(let k=0;k<=40;k++){const x=16+k/40*(W-24)*[.95,.8,.9,.6,.4][i],y=25+i*9+Math.sin(k*1.7+i)*1.7;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}});
 P('tareas',10.4,12.6,'#fafaf6',W=>{L(0,0,W,16,'#1b62b5');T('PENDIENTES',W/2,9,9,'#fff');for(let i=0;i<5;i++){const y=28+i*15;c.strokeStyle='#345';c.lineWidth=1.3;c.strokeRect(7,y-5,10,10);if(i<3){c.strokeStyle='#12944a';c.lineWidth=2.8;c.beginPath();c.moveTo(9,y);c.lineTo(12,y+3);c.lineTo(18,y-6);c.stroke();}L(24,y-2,W*[.55,.42,.6,.48,.36][i],4,i<3?'#a5adb5':'#39424d');}});
};
})(window);
