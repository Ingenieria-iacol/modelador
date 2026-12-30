/* ===== V44 · Renderizado 3D realista de tuberías, accesorios y equipos =====
   Archivo independiente dedicado solo a la apariencia. No cambia datos, cálculo ni despiece.
   Cada pieza es una malla 3D real, iluminada en WebGL (sin librerías) y pegada en el mismo lienzo
   de Isoflux, en el orden de profundidad que ya usa el plano. Si no hay WebGL o la pieza no tiene
   modelo, Isoflux dibuja su símbolo de siempre.

   1 Materiales · 2 Constructor de mallas · 3 Modelos · 4 Motor (luz, sombras, atlas) · 5 Vínculo con Isoflux
   Convención de cada modelo: eje x = sentido del flujo, y = arriba, z = lateral; bocas en x = ±9. */
(function(root){
'use strict';
/* ───────── 1 · Materiales: color lineal, metalicidad, rugosidad, textura (+ grano de fundición, − flor de zinc) ───────── */
const MAT={
 laton:[[.80,.56,.22],1,.27,.03], acero:[[.63,.64,.66],1,.26,.02], inox:[[.72,.72,.72],1,.17,0], galv:[[.62,.66,.70],1,.46,-.55],
 alum:[[.62,.63,.65],1,.50,.35], hierro:[[.10,.115,.13],.25,.52,.45], grafito:[[.05,.058,.068],0,.42,.12], cobre:[[.90,.37,.18],1,.24,.02],
 azul:[[.015,.13,.46],0,.27,.05], rojo:[[.56,.014,.012],0,.27,.04], amar:[[.86,.47,.008],0,.30,.04], naranja:[[.80,.19,.01],0,.34,.04], verde:[[.02,.36,.12],0,.3,0],
 negro:[[.10,.11,.125],1,.42,.12], cordon:[[.20,.21,.24],1,.50,.35], estano:[[.70,.71,.72],1,.30,.12], bronce:[[.56,.33,.13],1,.34,.14], pe100:[[.020,.021,.023],0,.40,.03],
 blanco:[[.72,.74,.76],0,.33,.05], gris:[[.30,.33,.36],0,.36,.10], caucho:[[.012,.013,.015],0,.55,.06], pe:[[.80,.55,.02],0,.42,0], vidrio:[[.01,.012,.015],0,.06,0], aceite:[[.42,.22,.02],0,.12,0], brasa:[[2.4,.42,.05],0,.7,0], piedra:[[.40,.37,.33],0,.7,.25], ladrillo:[[.30,.10,.06],0,.75,.3], madera:[[.17,.075,.03],0,.6,.12], refrac:[[.62,.56,.46],0,.85,.3], carne:[[.26,.10,.035],0,.45,.5], guiso:[[.16,.20,.05],0,.35,.2], salsa:[[.30,.035,.012],0,.25,.12], crema:[[.75,.66,.48],0,.4,.05], calco:[[1,1,1],0,.16,0]};
const V3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}};
/* ───────── 2 · Constructor de mallas ───────── */
const EJES={x:[[1,0,0],[0,1,0],[0,0,1]],'-x':[[-1,0,0],[0,1,0],[0,0,-1]],y:[[0,1,0],[-1,0,0],[0,0,1]],'-y':[[0,-1,0],[1,0,0],[0,0,1]],z:[[0,0,1],[0,1,0],[-1,0,0]],'-z':[[0,0,-1],[0,1,0],[1,0,0]]};
const base=d=>{const X=V3.norm(d),t=Math.abs(X[1])>.95?[1,0,0]:[0,1,0],Z=V3.norm(V3.cross(X,t));return[X,V3.cross(Z,X),Z];};
/* BAJO: malla liviana para piezas que se ven pequeñas; se cambia por la fina cuando la pieza se ve grande */
let BAJO=false;
function Malla(){const v=[],idx=[];let O=[0,0,0],E=EJES.x;const pila=[];
 const tp=p=>[0,1,2].map(i=>O[i]+E[0][i]*p[0]+E[1][i]*p[1]+E[2][i]*p[2]),tn=p=>[0,1,2].map(i=>E[0][i]*p[0]+E[1][i]*p[1]+E[2][i]*p[2]);
 const vert=(p,n,m,uv)=>{const a=tp(p),b=tn(n);v.push([a[0],a[1],a[2],b[0],b[1],b[2],m[0][0],m[0][1],m[0][2],m[1],m[2],m[3],1,uv?uv[0]:-1,uv?uv[1]:-1]);return v.length-1;};
 const B={v,idx,
  /* sitúa las piezas siguientes: origen y eje (letra o vector) */
  en(o,eje,f){pila.push([O,E]);const e=typeof eje=='string'?EJES[eje]:Array.isArray(eje)?base(eje):EJES.x;const o2=tp(o),e2=e.map(tn);O=o2;E=e2;f();[O,E]=pila.pop();return B;},
  /* sólido de revolución: perfil [posición en el eje, radio]; lados=6 da una tuerca */
  torno(pf,mat,lados){const m=MAT[mat]||mat,N=lados||(BAJO?14:44),pl=!!lados,S=[];for(let i=0;i<pf.length-1;i++){const dx=pf[i+1][0]-pf[i][0],dr=pf[i+1][1]-pf[i][1],l=Math.hypot(dx,dr);S.push(l<1e-6?null:[-dr/l,dx/l]);}
   for(let i=0;i<S.length;i++){const s=S[i];if(!s)continue;const nx=(o,e)=>{const q=S[o];if(!q||q[0]*s[0]+q[1]*s[1]<.72)return s;const a=q[0]+s[0],b=q[1]+s[1],l=Math.hypot(a,b)||1;return[a/l,b/l];};const n0=nx(i-1),n1=nx(i+1);
    for(let k=0;k<N;k++){const a0=k/N*2*Math.PI,a1=(k+1)/N*2*Math.PI,am=(a0+a1)/2,g=(q,a,n)=>vert([q[0],q[1]*Math.cos(a),q[1]*Math.sin(a)],[n[0],n[1]*Math.cos(pl?am:a),n[1]*Math.sin(pl?am:a)],m);
     const A=g(pf[i],a0,n0),C=g(pf[i],a1,n0),D=g(pf[i+1],a1,n1),F=g(pf[i+1],a0,n1);idx.push(A,C,D,A,D,F);}}return B;},
  cil(x0,x1,r,mat,b){b=b==null?Math.min(.35,r*.12,(x1-x0)*.25):b;return B.torno([[x0,0],[x0,r-b],[x0+b*.3,r-b*.3],[x0+b,r],[x1-b,r],[x1-b*.3,r-b*.3],[x1,r-b],[x1,0]],mat);},
  tuerca(x0,x1,r,mat){const b=Math.min(.5,(x1-x0)*.16);B.torno([[x0,0],[x0,r*.9],[x0+b,r],[x1-b,r],[x1,r*.9],[x1,0]],mat,6);return B;},
  rosca(x0,x1,r,mat,p){p=p||.75;if(BAJO)p=Math.max(p,(x1-x0)/3);const q=[[x0,0],[x0,r-.3]];for(let x=x0;x<x1-p*.6;x+=p)q.push([x+p*.5,r],[x+p,r-.34]);q.push([x1,r-.3],[x1,0]);return B.torno(q,mat);},
  esfera(o,r,mat,ky){const q=[];const g=BAJO?7:18;for(let i=0;i<=g;i++){const a=i/g*Math.PI;q.push([-Math.cos(a)*r*(ky||1),Math.sin(a)*r]);}return B.en(o,'y',()=>B.torno(q,mat));},
  toro(R,r,mat){const q=[];const g=BAJO?6:16;for(let i=0;i<=g;i++){const a=-i/g*2*Math.PI;q.push([Math.sin(a)*r,R-Math.cos(a)*r]);}return B.torno(q,mat);},
  /* caja de cantos redondeados */
  caja(o,w,h,d,r,mat){const m=MAT[mat]||mat,H=[w/2,h/2,d/2];r=Math.min(r,H[0],H[1],H[2]);const K=BAJO?(B.K?2:1):B.K||4,L=[];for(let i=0;i<=K;i++)L.push([-1+i/K,-1]);for(let i=0;i<=K;i++)L.push([i/K,1]);
   for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const a=(ax+1)%3,b=(ax+2)%3,ids=[];L.forEach(([s,ss])=>L.forEach(([t,ts])=>{const n=[0,0,0],c=[0,0,0];n[ax]=sg;n[a]=s;n[b]=t;c[ax]=sg;c[a]=ss;c[b]=ts;const u=V3.norm(n);ids.push(vert([0,1,2].map(i=>o[i]+c[i]*(H[i]-r)+u[i]*r),u,m));}));
    const M=L.length;for(let i=0;i<M-1;i++)for(let j=0;j<M-1;j++){const p=i*M+j;idx.push(ids[p],ids[p+1],ids[p+M+1],ids[p],ids[p+M+1],ids[p+M]);}}return B;},
  /* tubo a lo largo de un camino (palancas, líneas de cobre, codos) */
  camino(P,r0,mat,ky){const m=MAT[mat]||mat,N=BAJO?8:20,R=[],fr=typeof r0=='function';let up=null,r=r0;P.forEach((p,i)=>{let pe=0;if(fr){r=r0(i);const q=P[Math.min(i+1,P.length-1)],z=P[Math.max(i-1,0)];pe=(r0(Math.min(i+1,P.length-1))-r0(Math.max(i-1,0)))/(Math.hypot(q[0]-z[0],q[1]-z[1],q[2]-z[2])||1);}const t=V3.norm(V3.add(P[Math.min(i+1,P.length-1)],V3.mul(P[Math.max(i-1,0)],-1)));if(!up)up=base(t)[1];up=V3.norm(V3.add(up,V3.mul(t,-V3.dot(up,t))));const s=V3.cross(t,up),f=[];for(let k=0;k<N;k++){const a=k/N*2*Math.PI,n=V3.add(V3.mul(up,Math.cos(a)),V3.mul(s,Math.sin(a)));f.push(vert(V3.add(p,V3.add(V3.mul(up,Math.cos(a)*r*(ky||1)),V3.mul(s,Math.sin(a)*r))),pe?V3.norm(V3.add(n,V3.mul(t,-pe))):n,m));}
    if(i==0||i==P.length-1){const c=vert(p,V3.mul(t,i?1:-1),m),g=f.map(j=>{const q=v[j].slice();return q;});g.forEach((q,k)=>{const nn=tn(V3.mul(t,i?1:-1));q[3]=nn[0];q[4]=nn[1];q[5]=nn[2];v.push(q);});const b0=v.length-N;for(let k=0;k<N;k++)idx.push(c,b0+k,b0+(k+1)%N);}R.push(f);});
   for(let i=0;i<R.length-1;i++)for(let k=0;k<N;k++){const k1=(k+1)%N;idx.push(R[i][k],R[i][k1],R[i+1][k1],R[i][k],R[i+1][k1],R[i+1][k]);}return B;},
  punto:p=>tp(p),
  /* manguera con malla metálica tejida (la trama va en la textura) */
  trenza(P,r,reg){const m=[[1,1,1],1,.34,0],q=CALCO[reg],N=BAJO?8:16,F=P.map((p,i)=>{const t=V3.norm(V3.add(P[Math.min(i+1,P.length-1)],V3.mul(P[Math.max(i-1,0)],-1))),e=base(t);return{p,e};});for(let i=0;i<P.length-1;i++)for(let k=0;k<N;k++){const g=(f,j,u,w)=>{const a=j/N*2*Math.PI,n=V3.add(V3.mul(f.e[1],Math.cos(a)),V3.mul(f.e[2],Math.sin(a)));return vert(V3.add(f.p,V3.mul(n,r)),n,m,[q[0]+(q[2]-q[0])*u,q[1]+(q[3]-q[1])*w]);},A=g(F[i],k,0,0),b=g(F[i],k+1,0,1),c=g(F[i+1],k+1,1,1),d=g(F[i+1],k,1,0);idx.push(A,b,c,A,c,d);}return B;},
  /* placa impresa: centro, normal, arriba, ancho, alto */
  placa(o,n,up,w,h,reg){const R=CALCO[reg],rt=V3.cross(up,n),m=MAT.calco,c=(i,j,u,t)=>vert(V3.add(o,V3.add(V3.mul(rt,i*w/2),V3.mul(up,j*h/2))),n,m,[u,t]);const A=c(-1,-1,R[0],R[3]),b=c(1,-1,R[2],R[3]),d=c(1,1,R[2],R[1]),e=c(-1,1,R[0],R[1]);idx.push(A,b,d,A,d,e);return B;},
  /* carátula redonda, normal +z */
  disco(o,R,reg){const q=CALCO[reg],m=MAT.calco,N=BAJO?18:48,n=[0,0,1],um=(q[0]+q[2])/2,vm=(q[1]+q[3])/2,uh=(q[2]-q[0])/2,vh=(q[3]-q[1])/2,c=vert(o,n,m,[um,vm]);let a0=null;for(let i=0;i<=N;i++){const a=i/N*2*Math.PI,x=Math.cos(a),y=Math.sin(a),k=vert([o[0]+x*R,o[1]+y*R,o[2]],n,m,[um+x*uh,vm-y*vh]);if(a0!=null)idx.push(c,a0,k);a0=k;}return B;},
  /* anillo de n pernos alrededor del eje x local */
  pernos(x,R,n,r,mat,largo){for(let i=0;i<n;i++){const a=(i+.5)/n*2*Math.PI;B.en([x,Math.cos(a)*R,Math.sin(a)*R],'x',()=>{B.cil(-.02,.18,r*1.35,'acero',.05);B.tuerca(.15,.15+r*1.1,r,mat||'acero');if(largo)B.rosca(.1+r,.1+r+largo,r*.52,'acero',.3);});}return B;},
  flecha(z,mat,x0,x1,y,g){for(const s of[1,-1]){const m=MAT[mat],zz=z*s,L=x1-x0,hw=g*2.1;B.caja([x0+(L-g*2.4)/2,y,zz],L-g*2.4,g*1.1,.5,.18,mat);const n=[0,0,s],p=[[x1-g*2.8,y-hw,zz+.26*s],[x1,y,zz+.26*s],[x1-g*2.8,y+hw,zz+.26*s]].map(q=>vert(q,n,m));idx.push(...p);}return B;}};
 return B;}
/* oclusión ambiental: se calcula una vez por modelo, marchando rayos en una rejilla de ocupación */
function hornear(B){const v=B.v,I=B.idx;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];v.forEach(p=>{for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i]);}});
 const S=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/54,D=mn.map((m,i)=>Math.ceil((mx[i]-m)/S)+3),G=new Uint8Array(D[0]*D[1]*D[2]),ix=p=>{const a=Math.floor((p[0]-mn[0])/S)+1,b=Math.floor((p[1]-mn[1])/S)+1,c=Math.floor((p[2]-mn[2])/S)+1;return a<0||b<0||c<0||a>=D[0]||b>=D[1]||c>=D[2]?-1:a+D[0]*(b+D[1]*c);};
 /* cada triángulo se muestrea según su largo y su altura: los delgados cuestan poco */
 for(let t=0;t<I.length;t+=3){let a=v[I[t]],b=v[I[t+1]],c=v[I[t+2]];const L=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);let l=L(a,b);const l2=L(b,c),l3=L(c,a);if(l2>l&&l2>=l3){[a,b,c]=[b,c,a];l=l2;}else if(l3>l){[a,b,c]=[c,a,b];l=l3;}if(l<1e-9)continue;
  const x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],h=Math.hypot(x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0])/l,m=Math.min(60,Math.ceil(h/S*1.3)+1),n=Math.min(60,Math.ceil(l/S*1.3)+1);
  for(let j=0;j<=m;j++){const w=j/m,nn=Math.max(1,Math.ceil(n*(1-w)));for(let i=0;i<=nn;i++){const u=i/nn*(1-w),z=ix([a[0]+x[0]*u+y[0]*w,a[1]+x[1]*u+y[1]*w,a[2]+x[2]*u+y[2]*w]);if(z>=0)G[z]=1;}}}
 const NR=BAJO?10:B.K?18:26,R=[];for(let i=0;i<NR;i++){const y=1-2*(i+.5)/NR,r=Math.sqrt(1-y*y),a=i*2.39996;R.push([Math.cos(a)*r,y,Math.sin(a)*r]);}
 const memo=new Map();v.forEach(p=>{const k=[p[0],p[1],p[2],p[3],p[4],p[5]].map(x=>Math.round(x*(B.K?60:8))).join();let o=memo.get(k);if(o==null){const n=[p[3],p[4],p[5]];let h=0,W=0;for(const r of R){const d=V3.dot(r,n);if(d<.12)continue;W+=d;for(let s=0;s<9;s++){const t=S*(2+s*1.25),z=ix([p[0]+n[0]*S*1.3+r[0]*t,p[1]+n[1]*S*1.3+r[1]*t,p[2]+n[2]*S*1.3+r[2]*t]);if(z>=0&&G[z]){h+=d*(1-s/11);break;}}}o=1-h/W;memo.set(k,o);}p[12]=Math.max(.12,Math.pow(o,1.15));});}
/* textos y carátulas: una sola textura de 2048 px */
const CALCO={};let hojaC=null;
function calcos(){hojaC=document.createElement('canvas');hojaC.width=hojaC.height=2048;const c=hojaC.getContext('2d');let i=0;c.textAlign='center';c.textBaseline='middle';
 const R=(k,f)=>{const x=i%8*256,y=(i++>>3)*256;c.save();c.beginPath();c.rect(x,y,256,256);c.clip();c.translate(x,y);f();c.restore();CALCO[k]=[(x+3)/2048,(y+3)/2048,(x+253)/2048,(y+253)/2048];};
 const pl=(k,t,bg,fg,s,sub)=>R(k,()=>{c.fillStyle=bg;c.fillRect(0,0,256,256);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(14,14,228,228);c.save();c.translate(128,sub?104:134);c.scale(1,2);c.fillStyle=fg;c.font='700 '+(s||84)+'px Arial';c.fillText(t,0,0);if(sub){c.font='600 24px Arial';c.fillText(sub,0,44);}c.restore();});
 const M='#c9ced3',T='#1a2027';pl('1ª','1ª',M,T,80,'ETAPA');pl('2ª','2ª',M,T,80,'ETAPA');pl('1','1',M,T,96);pl('2','2',M,T,96);pl('M','M',M,T,90);pl('W','W',M,T,90);pl('R','R',M,T,84,'DOM.');pl('EST','EST',M,T,76);pl('OPSO','OPSO','#15181c','#ffc400',62);pl('PILOTO','PILOTO',M,T,48);pl('REG','REG',M,T,76);pl('SOL','SOL','#dfe4e8',T,80,'24 VDC');pl('MOT','M','#dfe4e8','#0b5fd0',96);pl('EFV','EFV',M,T,76);pl('GLP','GLP','#eef1f3','#b3130f',92);
 pl('O2','O₂','#f4f6f7','#0c6b3a',104);pl('N2','N₂','#f4f6f7','#1a2027',104);pl('AIRE','AIRE','#f4f6f7','#1a2027',70);pl('GN','GAS','#eef1f3','#b88700',86);pl('PSV','PSV',M,T,76);pl('VAP','VAP','#eef1f3','#b3130f',84,'GLP');
 for(const[k,a,b,z]of[['trenza','#c9cdd1','#5b6066','#eef0f2'],['forro','#aeb4ba','#3f444a','#d8dce0']])R(k,()=>{c.fillStyle=b;c.fillRect(0,0,256,256);for(const g of[1,-1])for(let i=-2;i<4;i++){c.strokeStyle=g>0?a:z;c.lineWidth=k=='forro'?92:74;c.beginPath();c.moveTo(i*256-64,g>0?-64:320);c.lineTo(i*256+320,g>0?320:-64);c.stroke();}});
 R('nivel',()=>{c.fillStyle='#f3f4f5';c.fillRect(0,0,256,256);const a=q=>Math.PI*(.8+q*1.4);c.lineWidth=26;[['#d3231a',0,.2],['#1ea24d',.2,.8],['#f2a900',.8,1]].forEach(([k,p,q])=>{c.strokeStyle=k;c.beginPath();c.arc(128,128,104,a(p),a(q));c.stroke();});c.strokeStyle='#12171b';c.lineWidth=12;c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.cos(a(.6))*92,128+Math.sin(a(.6))*92);c.stroke();c.fillStyle='#12171b';c.font='700 40px Arial';c.fillText('%',128,206);});
 R('ptz2',()=>{c.fillStyle='#e9ecee';c.fillRect(0,0,256,256);c.fillStyle='#20262c';c.save();c.scale(1,3);c.font='700 40px Arial';c.fillText('PTZ',128,44);c.restore();});
 R('alarma',()=>{c.fillStyle='#0c1116';c.fillRect(0,0,256,256);c.save();c.scale(1,1.9);c.fillStyle='#ff5a3c';c.font='700 62px "Courier New",monospace';c.fillText('4.1',100,58);c.font='700 30px Arial';c.fillText('bar',206,64);c.fillStyle='#e8edf2';c.font='600 22px Arial';c.fillText('PRESIÓN DE ÁREA',128,112);c.restore();});
 R('cont',()=>{c.fillStyle='#0a0d10';c.fillRect(0,0,256,256);'00248'.split('').concat('7').forEach((d,k)=>{const g=c.createLinearGradient(0,70,0,186),rj=k==5;g.addColorStop(0,rj?'#5a0c08':'#55595d');g.addColorStop(.5,rj?'#d92a1e':'#f4f5f6');g.addColorStop(1,rj?'#5a0c08':'#55595d');c.fillStyle=g;c.fillRect(14+k*39,56,34,144);c.save();c.translate(31+k*39,130);c.scale(.62,2);c.fillStyle=rj?'#fff':'#0c0f12';c.font='700 52px Arial';c.fillText(d,0,0);c.restore();});});
 R('datos',()=>{c.fillStyle='#e9ecee';c.fillRect(0,0,256,256);c.fillStyle='#20262c';c.save();c.scale(1,1.7);c.font='700 38px Arial';c.fillText('G4   m³',128,34);c.font='600 17px Arial';c.fillText('Qmáx 6 m³/h  ·  Pmáx 0,5 bar',128,68);for(let k=0;k<46;k++)if((k*7919)%5)c.fillRect(40+k*3.9,88,(k*31)%3+1,38);c.restore();});
 const lcd=(k,t,u)=>R(k,()=>{c.fillStyle='#93a98d';c.fillRect(0,0,256,256);c.save();c.scale(1,1.6);c.fillStyle='#10180f';c.font='700 50px "Courier New",monospace';c.fillText(t,128,66);c.font='700 25px Arial';c.fillText(u,128,120);c.restore();});lcd('USM','248.71','m³/h');lcd('kg/h','184.20','kg/h');lcd('ΔP','62.40','mbar ΔP');lcd('VTX','231.05','m³/h');lcd('ptz','1048.6','Sm³ corr.');lcd('tempC','71 °C','AGUA');
 R('dial',()=>{const g=c.createRadialGradient(128,120,10,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(1,'#e4e7e9');c.fillStyle=g;c.fillRect(0,0,256,256);const a=q=>Math.PI*(.75+q*1.5);[['#1ea24d',0,.53],['#f2a900',.53,.8],['#d3231a',.8,1]].forEach(([k,p,q])=>{c.strokeStyle=k;c.lineWidth=9;c.beginPath();c.arc(128,128,113,a(p),a(q));c.stroke();});c.strokeStyle=c.fillStyle='#12171b';for(let k=0;k<=50;k++){const z=a(k/50),r=k%5?100:92;c.lineWidth=k%5?1.6:4;c.beginPath();c.moveTo(128+Math.cos(z)*106,128+Math.sin(z)*106);c.lineTo(128+Math.cos(z)*r,128+Math.sin(z)*r);c.stroke();}c.font='700 21px Arial';for(let k=0;k<=5;k++){const z=a(k/5);c.fillText(k*20,128+Math.cos(z)*72,128+Math.sin(z)*72);}c.font='700 20px Arial';c.fillText('%',128,176);});
 const sen=(k,t,co)=>R('sen_'+k,()=>{c.fillStyle='#0c1116';c.fillRect(0,0,256,256);c.strokeStyle=co;c.lineWidth=20;c.beginPath();c.arc(128,128,108,0,7);c.stroke();c.fillStyle=co;c.font='700 128px Arial';c.fillText(t,128,136);});sen('temp','T','#ff7043');sen('cau','Q','#26c6da');sen('pre','P','#ffd54f');sen('vel','v','#9ccc65');sen('otro','S','#ce93d8');
 /* rótulos de los equipos de consumo */
 const LL=(x,y,k,a,z)=>{const g=c.createLinearGradient(0,y,0,y-k*2);g.addColorStop(0,a);g.addColorStop(1,z);c.fillStyle=g;c.beginPath();c.moveTo(x,y-k*2);c.bezierCurveTo(x+k*1.1,y-k*1.1,x+k*.95,y,x,y);c.bezierCurveTo(x-k*.95,y,x-k*1.1,y-k*1.1,x,y-k*2);c.fill();};
 R('llama',()=>{c.fillStyle='#e9ecee';c.fillRect(0,0,256,256);LL(128,222,92,'#0b4fd6','#5fb4ff');LL(128,218,48,'#8fd0ff','#e8f6ff');});
 R('rayo',()=>{c.fillStyle='#ffd21e';c.fillRect(0,0,256,256);c.fillStyle=c.strokeStyle='#14181c';c.lineWidth=14;c.lineJoin='round';c.beginPath();c.moveTo(128,24);c.lineTo(236,226);c.lineTo(20,226);c.closePath();c.stroke();c.beginPath();c.moveTo(142,82);c.lineTo(98,152);c.lineTo(126,152);c.lineTo(112,206);c.lineTo(162,132);c.lineTo(132,132);c.closePath();c.fill();});
 const pan=(k,t,u,co)=>R(k,()=>{c.fillStyle='#0a1016';c.fillRect(0,0,256,256);c.save();c.scale(1,1.6);c.fillStyle=co;c.font='700 78px "Courier New",monospace';c.fillText(t,128,68);c.font='700 26px Arial';c.fillText(u,128,128);c.restore();});pan('termo','180°','TEMPERATURA','#ff8a3c');pan('agua','45°C','AGUA','#58c8ff');pan('gen','60 Hz','220 V · kW','#4fe08a');
 R('vent',()=>{c.fillStyle='#071018';c.fillRect(0,0,256,256);[['#ffd54f',52,30],['#4fe08a',122,26],['#58c8ff',192,30]].forEach(([k,y,a],i)=>{c.strokeStyle=k;c.lineWidth=6;c.beginPath();for(let x=10;x<176;x+=2){const t=(x%56)/56,v=i==1?Math.sin(t*6.28):t<.45?Math.sin(t/.45*3.14):0;x==10?c.moveTo(x,y+18-v*a):c.lineTo(x,y+18-v*a);}c.stroke();c.fillStyle=k;c.font='700 38px Arial';c.fillText(['24','16','98'][i],216,y+4);});});}
/* ───────── 3 · Modelos ───────── */
const domo=(R,h,x0)=>{const q=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI/2;q.push([x0+Math.sin(a)*h,R*Math.cos(a)]);}return q;};
const brida=(b,x0,x1,R,sg,mat)=>{b.cil(x0,x1,R,mat||'acero',.22);b.en([sg>0?x1:x0,0,0],sg>0?'x':'-x',()=>b.pernos(0,R*.78,8,.62));};
const bocas=(b,m,r)=>{b.tuerca(-9,-5.9,r||4.7,m);b.tuerca(5.9,9,r||4.7,m);b.torno([[-9.05,3.4],[-9.05,4.0],[-8.4,4.1],[-8.4,3.4]],m);b.torno([[8.4,3.4],[8.4,4.1],[9.05,4.0],[9.05,3.4]],m);};
function palanca(b,abierta,mat,y){b.en([0,y,0],abierta?'x':'z',()=>{b.en([0,0,0],'y',()=>{b.cil(-.9,.35,1.5,'acero');b.tuerca(.3,1.35,1.05,'acero');b.rosca(1.2,1.9,.5,'acero',.3);});b.caja([1.7,0,0],5.4,.5,2.3,.24,'acero');b.en([3.9,.05,0],[.97,.24,0],()=>{b.caja([.9,0,0],2.6,.5,2.1,.24,'acero');b.caja([6.6,.05,0],9.8,1.15,2.75,.55,mat);b.caja([11.2,.05,0],1.2,1.3,2.95,.6,mat);});});}
function cuerpoV(b,m,R){b.torno([[-6.4,0],[-6.4,3.7],[-5.2,3.9],[-4.4,R*.9],[-2.6,R*.99],[0,R],[2.6,R*.99],[4.4,R*.9],[5.2,3.9],[6.4,3.7],[6.4,0]],m);}
function volante(b,y,m){b.en([0,y,0],'y',()=>{b.toro(5.4,.72,m);b.cil(-.7,.7,1.25,m);b.tuerca(.6,1.5,.8,'acero');});for(let i=0;i<5;i++){const a=i/5*2*Math.PI;b.camino([[Math.cos(a)*.8,y,Math.sin(a)*.8],[Math.cos(a)*3,y-.35,Math.sin(a)*3],[Math.cos(a)*5.3,y,Math.sin(a)*5.3]],.5,m);}}
function cabeza(b,y,cal,mec){b.en([0,0,0],'y',()=>{b.cil(y-.4,y+2.6,1.35,'acero');b.tuerca(y+1.7,y+2.9,1.9,'acero');});if(mec){b.caja([0,y+6,0],11,6.4,7,1.1,'gris');b.caja([0,y+9.3,0],10.2,.9,6.2,.4,'grafito');for(const s of[1,-1]){b.caja([0,y+6.1,3.5*s],9,4.2,.7,.3,'grafito');b.placa([0,y+6.1,3.9*s],[0,0,s],[0,1,0],7.8,2.7,'cont');}}
 else{b.en([0,y+6.9,0],'z',()=>{b.torno([[-4.1,0],[-4.1,4.3],[-3.7,4.7],[-1.4,4.7],[-1.3,4.3],[-.9,4.3],[-.8,4.7],[3.7,4.7],[4.1,4.3],[4.1,3.7],[3.8,3.6],[3.8,0]],'azul');});b.placa([0,y+6.9,3.86],[0,0,1],[0,1,0],5.4,3.5,cal);b.placa([0,y+6.9,-4.14],[0,0,-1],[0,1,0],5.4,3.5,cal);b.en([4.2,y+6.9,0],'x',()=>{b.cil(0,1.8,1.2,'azul');b.tuerca(1.6,3,1.35,'acero');});}}
function carrete(b,r,R){b.torno([[-7.4,r*.9],[-6.6,r],[6.6,r],[7.4,r*.9]],'acero');brida(b,-9,-7.4,R,1);brida(b,7.4,9,R,-1);}
function membrana(b,o){/* cuerpo + actuador de diafragma */const x=o.x||0,R=o.R||8.8,y=o.y||6.2,h=o.h||4.6;b.en([x,0,0],'y',()=>{b.torno([[2,0],[2,2.7],[y-1.6,2.5],[y-1.2,3.4],[y-.9,R*.62],[y-.1,R*.94],[y,R*.94]],o.pan||'alum');b.torno([[y-.55,R*.9],[y-.55,R],[y-.35,R+.18],[y+.4,R+.18],[y+.6,R],[y+.6,R*.9]],o.pan||'alum');
  b.torno([[y+.5,R*.93],[y+1.2,R*.9],...domo(R*.86,h,y+1.2).map(q=>[q[0],Math.max(q[1],2.3)]).filter((q,i,a)=>!i||q[1]<a[i-1][1]),[y+h+1.3,2.3],[y+h+1.3,0]],o.domo);
  b.pernos(y+.55,R*.96,o.n||10,.52);b.en([y-.55,0,0],'-x',()=>b.pernos(0,R*.96,o.n||10,.5));
  if(o.res!==0){const t=y+h;b.cil(t,t+(o.res||4.4),2.15,o.domo);b.tuerca(t+(o.res||4.4)-.1,t+(o.res||4.4)+1.1,2.35,'laton');b.cil(t+(o.res||4.4)+1,t+(o.res||4.4)+2,1.5,'laton');}});
 if(o.vent!==0)b.camino([[x+R*.55,y+h*.72,0],[x+R*.8,y+h*.95,0],[x+R*1.02,y+h*.95,0],[x+R*1.12,y+h*.8,0],[x+R*1.12,y+h*.45,0]],.62,'acero');}
function regulador(b,t,cx,op){const o2=/O₂|O2/.test(t);
 if(/Doble|integral|Monitor/.test(t)){const mo=/Monitor/.test(t);bocas(b,mo?'acero':'laton',4.3);b.torno([[-7,0],[-7,3.6],[-6,4.3],[-3,4.7],[3,4.7],[6,4.3],[7,3.6],[7,0]],'alum');membrana(b,{x:-4.5,R:4.6,y:6,h:2.6,domo:'rojo',n:8,res:2.2,vent:0});membrana(b,{x:4.5,R:4.6,y:6,h:2.6,domo:mo?'azul':'galv',n:8,res:2.2,vent:0});for(const s of[1,-1]){b.placa([-4,-.3,4.75*s],[0,0,s],[0,1,0],2.8,2.4,mo?'M':'1');b.placa([4,-.3,4.75*s],[0,0,s],[0,1,0],2.8,2.4,mo?'W':'2');}return;}
 if(/Estabiliz/.test(t)){bocas(b,'laton',4.2);cuerpoV(b,'galv',4.8);membrana(b,{R:7,y:5.6,h:2.8,domo:'amar',n:8,res:1.6,vent:0});for(const s of[1,-1])b.placa([0,-.6,4.86*s],[0,0,s],[0,1,0],4.4,2.6,'EST');return;}
 const pil=/Pilot/.test(t),p1=/Primera/.test(t),p2=/Segunda/.test(t),dom=/domiciliario/.test(t),C=p1||o2?'laton':'alum';
 const bri=pil||/Bridada/.test(cx||'');if(bri){brida(b,-9,-7.4,6.8,1);brida(b,7.4,9,6.8,-1);b.torno([[-7.5,3.9],[-6.5,3.7],[-5,4.4],[-2.5,5.5],[0,5.8],[2.5,5.5],[5,4.4],[6.5,3.7],[7.5,3.9]],'gris');}else{bocas(b,p1||p2||dom?'laton':'hierro',4.6);b.torno([[-6.2,0],[-6.2,3.7],[-5,4.1],[-2.8,5.1],[0,5.5],[2.8,5.1],[5,4.1],[6.2,3.7],[6.2,0]],C);}
 b.en([0,0,0],'-y',()=>{b.tuerca(4.6,6.6,2.6,p1?'laton':'acero');});
 b.flecha(pil?5.75:5.35,p1?'grafito':'rojo',-3.1,3.3,1.35,.6);
 membrana(b,{R:p1?6.9:p2||dom?8:9.2,y:6.4,h:p1?3.6:4.2,domo:o2?'blanco':p1?'rojo':p2||dom?'galv':'azul',res:pil?0:p1?4.2:4.6,n:p1?8:12,vent:pil||/alivio/i.test(t+(op||''))?0:1});
 for(const s of[1,-1]){b.caja([0,-1.7,(pil?5.3:5.05)*s],5.8,3.1,1.2,.3,'acero');b.placa([0,-1.7,(pil?5.92:5.67)*s],[0,0,s],[0,1,0],5.3,2.6,o2?'O2':p1?'1ª':p2?'2ª':dom?'R':pil?'PILOTO':'REG');}
 if(pil){b.en([0,0,0],'y',()=>{b.cil(10,13.4,1.5,'acero');});b.caja([0,15.6,0],6.4,4.6,5,.8,'alum');b.en([0,17.6,0],'y',()=>{b.cil(0,1,3.4,'alum');b.pernos(.95,2.8,6,.4);b.torno([[1,2.4],...domo(2.3,1.6,1.4)],'azul');b.cil(2.4,5,1.1,'azul');});
  b.camino([[-6,3.8,0],[-6,5,0],[-10.4,6.4,0],[-11.4,8,0],[-11.4,14,0],[-10.4,15.6,0],[-3.2,15.6,0]],.5,'cobre');b.camino([[3.2,15.6,0],[10.4,15.6,0],[11.4,14,0],[11.4,8,0],[10.4,6.4,0],[6,5,0],[6,3.8,0]],.5,'cobre');[[-3.6,15.6],[3.6,15.6]].forEach(q=>b.en([q[0]-.6,q[1],0],'x',()=>b.tuerca(0,1.3,.95,'laton')));[-6,6].forEach(x=>b.en([x,3.6,0],'y',()=>b.tuerca(0,1.5,1,'laton')));}
 if(/bloqueo|OPSO|Slam/i.test(t)||/OPSO|bloqueo/.test(op||'')){b.en([-3.6,0,0],'-z',()=>{b.cil(3.5,6,2.1,'alum');});b.caja([-3.6,.4,8.2],6,6.4,5,1,'amar');b.caja([-3.6,.4,-8.2],6,6.4,5,1,'amar');b.en([-3.6,0,0],'z',()=>b.cil(3.5,6,2.1,'alum'));for(const s of[1,-1]){b.placa([-3.6,.6,10.76*s],[0,0,s],[0,1,0],4.6,2.6,'OPSO');b.en([-3.6,3.4,8.2*s],'y',()=>{b.cil(0,1.4,.6,'acero');b.esfera([1.9,0,0],1.05,'rojo');});}}
 if(/alivio/i.test(t)||/Alivio/.test(op||'')){b.camino([[-6.2,9.8,0],[-9.4,10.8,0],[-10.4,12,0],[-10.4,19,0]],.95,'galv');b.en([-10.4,18.4,0],'y',()=>{b.torno([[0,1.1],[.4,1.6],[1.4,1.7],[2.8,0]],'galv');});}}
function valvula(b,t,ab,act,cu,fijo){const M=cu||'laton',MZ=fijo?M:'azul';
 if(t=='Mariposa'){[-1,1].forEach(s=>{b.cil(s<0?-9:5.4,s<0?-5.4:9,3.7,'acero');b.cil(s<0?-5.6:3.2,s<0?-3.2:5.6,8.6,'acero',.25);b.en([s*5.6,0,0],s>0?'x':'-x',()=>b.pernos(0,6.9,8,.72,'acero',.8));});b.torno([[-3.1,0],[-3.1,7],[-2.4,7.6],[2.4,7.6],[3.1,7],[3.1,0]],MZ);for(let i=0;i<8;i++){const a=(i+.5)/8*2*Math.PI;b.en([0,Math.cos(a)*6.9,Math.sin(a)*6.9],'x',()=>b.cil(-3.6,3.6,.6,'acero'));}b.en([0,0,0],'y',()=>{b.cil(7,10.4,1.8,MZ);b.cil(10.2,10.9,2.7,MZ);});palanca(b,ab,ab?'grafito':'rojo',11.6);return;}
 if(/Cheque/.test(t)){brida(b,-9,-7.2,6.8,1);brida(b,7.2,9,6.8,-1);b.torno([[-7.3,3.9],[-6.2,3.8],[-4.4,5.2],[-1.5,6],[2,5.7],[4.8,4.6],[6.2,3.8],[7.3,3.9]],M);b.en([-1,0,0],'y',()=>{b.cil(3.5,7.2,4.1,M);b.cil(7,7.9,5.2,M,.2);b.cil(7.9,9,5.2,M,.25);b.pernos(8.95,4.3,6,.6);});b.flecha(5.75,'amar',-3.6,4,-.6,.8);return;}
 if(/Retenci|Exceso/.test(t)){const f=/Exceso/.test(t),m=M;bocas(b,m,4.7);b.torno([[-6,3.8],[-5.4,4.8],[5.4,4.8],[6,3.8]],m);b.flecha(4.7,f?'naranja':'grafito',-4.2,4.2,1.4,.62);if(f){b.torno([[2.9,4.7],[2.9,5],[4.6,5],[4.6,4.7]],'naranja');for(const s of[1,-1])b.placa([-1,-1.7,4.72*s],[0,0,s],[0,1,0],4,1.9,'EFV');}else b.torno([[-.5,4.7],[-.5,5.1],[.5,5.1],[.5,4.7]],m);return;}
 bocas(b,M);
 if(t=='Compuerta'||t=='Globo'){cuerpoV(b,M,t=='Globo'?6.1:5.1);b.en([0,0,0],'y',()=>{b.torno([[3,0],[3,3.7],[6,3.3],[6.6,3.3],[6.6,0]],M);b.tuerca(6.4,8.4,3.7,M);b.torno([[8.3,2.6],[10,1.8],[10.4,1.8],[10.4,0]],M);b.tuerca(10.2,11.6,1.7,M);b.rosca(11.4,ab?15.6:12.6,.72,'acero',.42);});volante(b,ab?16:13,'rojo');return;}
 cuerpoV(b,M,5.5);b.torno([[-3.2,5.4],[-3.2,5.75],[-2.2,5.75],[-2.2,5.4]],M);
 b.en([0,0,0],'y',()=>{b.torno([[3,0],[3,2.6],[6,2.3],[6.6,2.3],[6.6,0]],M);b.tuerca(6.4,7.5,1.9,M);});
 if(/^Actuada/.test(t)){b.en([0,0,0],'y',()=>{b.cil(7.4,9.6,1.3,'acero');b.cil(9.2,9.9,3,'acero');});if(/Neum|Hidr/.test(act||'')){b.caja([0,13.2,0],8,6.8,6.4,1.2,'alum');[-1,1].forEach(s=>b.en([s*4,13.2,0],s>0?'x':'-x',()=>{b.torno([[0,3.3],[4.4,3.3],[4.6,3.6],[5.4,3.6],[5.8,3.2],[5.8,0]],'alum');b.pernos(5.7,2.5,4,.4);}));}else{b.caja([0,14,0],12.5,7.6,8.6,1.7,'gris');b.caja([0,17.5,0],11.4,1.4,7.6,.6,'grafito');for(const s of[1,-1])b.placa([1.6,14,4.36*s],[0,0,s],[0,1,0],4,3.4,'MOT');b.en([-6,13.6,0],'-x',()=>{b.cil(0,1.6,1.3,'gris');b.tuerca(1.4,2.8,1.4,'acero');});}
  b.en([0,/Neum|Hidr/.test(act||'')?16.5:18,0],'y',()=>{b.cil(0,.9,2.1,'grafito');b.torno([[.9,1.8],...domo(1.7,1.3,1)],ab?'verde':'rojo');});return;}
 if(t=='Solenoide'){b.en([0,0,0],'y',()=>{b.cil(7.2,18,1.5,'acero');b.tuerca(17.4,18.8,1.9,'acero');});b.caja([0,12.4,0],8.6,8.6,8.2,1.1,'grafito');b.caja([0,12.4,0],9,6.2,3,.3,'acero');for(const s of[1,-1])b.placa([0,12.4,4.14*s],[0,0,s],[0,1,0],5.2,4,'SOL');b.caja([5.8,12.2,0],3.6,4.4,4,.6,'caucho');b.camino([[7.4,12,0],[9.4,12,0],[11,13,0],[11.8,15,0],[11.8,18,0]],.7,'caucho');return;}
 palanca(b,ab,t=='Cortagas'||!ab?'rojo':'amar',8.3);/* cerrada: palanca roja y atravesada */}
function medidor(b,t){
 if(/Rotativ/.test(t)){brida(b,-9,-7.4,6.2,1);brida(b,7.4,9,6.2,-1);b.torno([[-7.4,4.2],[-6,4.4],[6,4.4],[7.4,4.2]],'alum');b.en([0,0,0],'z',()=>{b.torno([[-6,0],[-6,6.4],[-5.6,6.9],[5.6,6.9],[6,6.4],[6,0]],'alum');for(let i=-4;i<=4;i++)b.torno([[i*1.15-.22,6.8],[i*1.15-.16,7.6],[i*1.15+.16,7.6],[i*1.15+.22,6.8]],'alum');[1,-1].forEach(s=>b.en([s*6,0,0],s>0?'x':'-x',()=>{b.torno([[0,6.9],[.3,7.3],[1.5,7.3],[1.9,6.8],[2.8,4.6],[2.8,0]],'azul');b.pernos(1.8,6.1,8,.5);}));});cabeza(b,7,'',1);return;}
 if(/Turbina/.test(t)){carrete(b,4.7,6.8);b.torno([[-3.2,4.6],[-3.2,5.5],[3.2,5.5],[3.2,4.6]],'azul');b.flecha(5.4,'blanco',-2.6,2.8,0,.55);cabeza(b,5.2,'',1);return;}
 if(/Ultras/.test(t)){carrete(b,4.7,6.8);[[-3.8,1],[3.8,-1]].forEach(([x,s])=>[1,-1].forEach(z=>b.en([x,s*2.4,3.2*z],[s*-.35,s*.55,z*.8],()=>{b.cil(0,4.6,1.35,'acero');b.tuerca(3.2,4.8,1.75,'acero');b.cil(4.7,6.6,1.1,'grafito');})));cabeza(b,4.6,'USM');return;}
 if(/Coriolis/.test(t)){brida(b,-9,-7.4,6.2,1);brida(b,7.4,9,6.2,-1);b.cil(-7.5,7.5,4.2,'inox');[-1.5,1.5].forEach(z=>{const P=[];for(let i=0;i<=24;i++){const a=Math.PI*(1-i/24);P.push([Math.cos(a)*5.4,-9-Math.sin(a)*5.4,z]);}b.camino([[-5,-2,z],...P,[5,-2,z]],1.15,'inox');});b.caja([0,-8.8,0],12.6,1,5.4,.4,'inox');cabeza(b,4,'kg/h');return;}
 if(/orificio/i.test(t)){b.cil(-9,-3,3.6,'acero');b.cil(3,9,3.6,'acero');b.cil(-3.4,-.6,8,'acero',.25);b.cil(.6,3.4,8,'acero',.25);[1,-1].forEach(s=>b.en([3.4*s,0,0],s>0?'x':'-x',()=>b.pernos(0,6.5,8,.72,'acero',.8)));b.cil(-.55,.55,7.4,'inox');b.caja([0,9.5,0],.9,5,2.6,.2,'inox');[-1,1].forEach(s=>b.camino([[s*2,4.8,6.2],[s*2,7,9],[s*2.4,11,9],[s*2.4,14,5],[s*1.6,14.6,1]],.5,'cobre'));b.caja([0,14.6,0],7.6,2.4,5.6,.5,'acero');cabeza(b,15,'ΔP');return;}
 if(/V[oó]rtex|t[ée]rmico/i.test(t)){const v=/V[oó]r/i.test(t);carrete(b,4.6,6.8);if(v){/* asiento del cuerpo generador de vórtices */b.caja([0,5.2,0],6.2,2,5,.3,'inox');[-1,1].forEach(i=>[-1,1].forEach(j=>b.en([i*2.3,6.1,j*1.8],'y',()=>b.tuerca(0,.8,.6,'acero'))));cabeza(b,6,'VTX');}else{/* sonda de inserción con racor de compresión */b.en([0,0,0],'y',()=>{b.tuerca(4.3,6,2.3,'inox');b.tuerca(6.2,7.8,1.9,'laton');b.cil(7.6,13,1,'inox');});cabeza(b,12,'kg/h');}return;}
 /* diafragma: cuelga de la línea por sus dos racores, como en obra */
 [-1,1].forEach(s=>{b.en([0,0,0],s>0?'x':'-x',()=>{b.tuerca(6.6,9,3.9,'galv');b.camino([[7,0,0],[6.1,0,0],[5.4,-.25,0],[4.9,-.8,0],[4.7,-1.6,0],[4.7,-3,0]],2.7,'galv');});b.en([s*4.7,0,0],'-y',()=>{b.tuerca(2.6,5.2,3.5,'laton');b.cil(5,6.4,2.4,'acero');});});
 b.caja([0,-14.6,-1.9],19,16.6,4.6,2.1,'gris');b.caja([0,-14.6,2.1],19,16.6,5,2.1,'gris');b.caja([0,-14.6,.15],20.4,18,.7,.3,'gris');
 b.caja([0,-6.4,0],16,1.2,6,.5,'gris');b.caja([0,-10.2,4.9],13,5.2,2,.7,'blanco');b.placa([0,-9.9,5.95],[0,0,1],[0,1,0],9.4,2.5,'cont');b.placa([0,-17,4.63],[0,0,1],[0,1,0],10,5.4,'datos');
 [[-9.5,-7],[9.5,-7],[-9.5,-22.2],[9.5,-22.2]].forEach(q=>b.en([q[0],q[1],.5],'z',()=>b.cil(0,.35,.45,'acero')));}
function manometro(b,q){b.en([0,0,0],'y',()=>{b.torno([[1.9,0],[1.9,2.7],[3.3,2.5],[3.6,1.5],[4.6,1.3]],'galv');b.rosca(3,5.4,1.3,'laton',.5);b.tuerca(5.2,7.6,2.3,'laton');b.cil(7.5,9.6,1.35,'laton');});
 b.en([0,16.6,0],'z',()=>{b.torno([[-2.2,0],[-2.2,6.6],[-1.7,7.2],[1.2,7.2],[1.3,7.7],[2,7.8],[2.5,7.5],[2.6,6.9],[1.9,6.7],[1.7,6.6]],'inox');});
 b.disco([0,16.6,1.7],6.75,'dial');const a=-Math.PI*(.75+q*1.5),d=[Math.cos(a),Math.sin(a),0];b.en([0,16.6,2.05],d,()=>{b.torno([[-1.8,0],[-1.8,.42],[0,.36],[5.2,.1],[5.2,0]],'rojo',8);});b.en([0,16.6,1.7],'z',()=>b.cil(0,.75,.75,'grafito'));}
function sensor(b,k){b.en([0,0,0],'y',()=>{b.cil(2.2,4.4,2.2,'acero');b.tuerca(4.3,6.4,2.4,'inox');b.cil(6.3,10.4,1.35,'inox');});b.en([0,15.4,0],'z',()=>{b.torno([[-4.4,0],[-4.4,5.2],[-3.9,5.7],[-1.5,5.7],[-1.4,5.2],[-1,5.2],[-.9,5.7],[3.6,5.7],[4,5.3],[4.1,4.7],[3.6,4.6],[3.5,0]],'azul');});b.disco([0,15.4,3.62],4.6,k);[-1,1].forEach(s=>b.en([s*5.2,15.4,-1.2],s>0?'x':'-x',()=>{b.cil(0,1.9,1.45,'azul');b.tuerca(1.7,3,1.5,'acero');}));}
const SENS=/^sen_/;
const NOMF={galv:'Acero galvanizado',negro:'Acero al carbón',inox:'Acero inoxidable',cobre:'Cobre',bronce:'Bronce',laton:'Latón',pe100:'PE 100',pe:'Polietileno',hierro:'Hierro maleable',acero:'Acero',PE:'PE 100'},
 NOMS={rosca:'Roscada',tope:'Soldada',capilar:'Soldada por capilaridad',electro:'Electrofusión',termo:'Termofusión',press:'Prensada',flare:'Abocinada (flare)',mec:'Compresión',brida:'Bridada'};
/* material y unión con que se dibuja la pieza: la ficha y el despiece leen de aquí para no contradecir el dibujo */
function resuelto(n){const ps=vecinas(n).slice().sort((a,b)=>dmmP(b.dia)-dmmP(a.dia)),p=ps[0],cx=(n.sp||{}).conx,sF=n.type=='tee_red'||n.type=='reduccion'?(/^Bridada/.test(dato(cx))?'brida':conSisT(cx)):'',o={p,union:p?NOMS[sF||sisDe(p)]:'',cuerpo:''};if(n.type=='te'){if(p)o.cuerpo=NOMF[famDe(p.mat,sisDe(p))];return o;}
 if(n.type=='tee_red'){if(p)o.cuerpo=NOMF[cuerpoDe(n.sp,'',famDe(p.mat,sF||sisDe(p)))];return o;}
 let m=null;try{m=modelo(n);}catch(e){}if(m)for(const q of m[0].split('|').slice(1))if(NOMF[q]){o.cuerpo=q=='hierro'&&n.type=='valvula'?'Hierro dúctil':NOMF[q];break;}return o;}
/* n → [clave, constructor, opciones de orientación] o null si no hay modelo */
/* gas del proyecto: los rótulos dependen de él */
const gasN=()=>{try{return CF.gas||'Gas natural';}catch(e){return'GLP';}},gasK=()=>{const g=gasN();return/GLP/i.test(g)?'GLP':/ox[ií]|^O2$|O₂/i.test(g)?'O2':/nitr|^N2$/i.test(g)?'N2':/aire/i.test(g)?'AIRE':'GN';};
const vecinas=n=>{try{return ADJ(n.id);}catch(e){return[];}},dmmP=d=>{try{return dmm(d);}catch(e){return 25.4;}};
/* boca: 'r' roscada, 'b' bridada → la unión con el tubo se dibuja según el material de la tubería */
/* «Según la tubería», «No aplica» y «Sin especificar» no son un valor: manda la tubería */
const dato=x=>x&&!/^(Según|No aplica|Sin especificar)/.test(x)?x:'';
const CNX=new Map(),conDe=n=>dato(CNX.get(n.id)||(n.sp||{}).con);
/* conexión elegida en la ficha → sistema de unión con la tubería */
const conSis=(c,p)=>/Bridada|Roscada/.test(c)?sisDe(p):/Soldada/.test(c)?(/Cobre/.test(p.mat)?'capilar':'tope'):/Termofus/.test(c)?(sisDe(p)=='termo'?'termo':'electro'):/Prensada/.test(c)?'press':'';
const conSisT=c=>/Rosc/.test(c=dato(c))?'rosca':/Electro/.test(c)?'electro':/Prensad/.test(c)?'press':/capilar/.test(c)?'capilar':/Sold|tope/.test(c)?'tope':'';
/* Instrumentos y tomas: en obra miden casi lo mismo sobre un tubo de 1" que sobre uno de 6"; no crecen con el tubo.
   [alto real sobre el tubo en mm (aprox.), alto del modelo en unidades de 3,1 = radio del tubo] */
const FIJOS={ptopres:[95,13.7],manometro:[170,21.3],electrocorrector:[420,29.5]};
/* fracción a la que se reduce la pieza (1 = tal cual); con tamaño puesto a mano en la ficha manda la ficha */
function reduc(n,D){const s=n.sp||{},m=FIJOS[n.type]||(SENS.test(n.type)?[170,18]:null);if(!m||!D||s.tl||s.td||s.tesc)return 1;return Math.min(1,Math.max(.05,Math.round(m[0]/(m[1]*D/6.2)*20)/20));}
function modelo(n,PS){const m=modelo0(n,PS);if(!m)return m;const ps=PS||vecinas(n),D=Math.max(0,...ps.map(p=>dmmP(p.dia))),e=reduc(n,D);if(!(e<1))return m;
 /* dónde se apoya: encima del tubo; de lado si el tubo es vertical; en la punta si el tubo sube y termina ahí */
 let dv=[];try{dv=PS?[]:ps.map(p=>V3.norm(vec(n,N(p.a==n.id?p.b:p.a)))[1]);}catch(_){}
 const ver=dv.length&&dv.every(y=>Math.abs(y)>.9),pos=!ver?'':dv.length==1&&dv[0]<0?'punta':n.type=='ptopres'?'lado':'codo',x0=3.1+7*e;
 return[m[0]+'|e'+e+pos,b=>{const i0=b.v.length;m[1](b,1);for(let i=i0;i<b.v.length;i++){const v=b.v[i],x=v[0]*e,y=(v[1]-3.05)*e;v[2]*=e;
   if(pos=='lado'){v[0]=3.05+y;v[1]=-x;const q=v[3];v[3]=v[4];v[4]=-q;}else if(pos=='codo'){v[0]=x0+x;v[1]=y;}else{v[0]=x;v[1]=(pos?0:3.05)+y;}}
  if(pos=='codo')b.camino([[2.6,-1.6*e,0],[x0-1.6*e,-1.6*e,0],[x0-.4*e,-1.2*e,0],[x0,0,0],[x0,1.2*e,0]],1.3*e,'galv');},Object.assign({},m[2],{libre:1,frente:1,chico:1})];}
/* reducción puesta en una esquina: codo del diámetro mayor (gr) y la reducción sobre el tramo del diámetro menor (ch) */
function enCodo(n,ps){if(n.type!='reduccion'||ps.length!=2)return null;const[a,b]=ps,d=p=>V3.norm(vec(n,N(p.a==n.id?p.b:p.a)));if(V3.dot(d(a),d(b))<-.985)return null;return dmmP(a.dia)>=dmmP(b.dia)?{gr:a,ch:b}:{gr:b,ch:a};}
function modelo0(n,PS){const s=n.sp||{},t=n.type,tp=dato(s.tipo),cn=conDe(n),ps=PS||vecinas(n),pm=ps.slice().sort((a,b)=>dmmP(b.dia)-dmmP(a.dia))[0]||{},mt=pm.mat||'',cx=/Bridada/.test(cn)?'Bridada':/Roscada/.test(cn)?'Roscada':dato(s.conx),sp0=pm.mat?sisDe(pm):'rosca',k=(...a)=>t+'|'+a.join('|');switch(t){
 case'valvula':{const v=tp||'Bola',ab=n.est!='Cerrada',fl=/Mariposa|Cheque/.test(v);if(s.zona){const g=gasK();return[k('zona',ab,g),b=>cajaZona(b,ab,g),{frente:1,boca:'r'}];}
  if(v=='Bola'&&/Polietileno/.test(mt)&&!dato(s.cuerpo)&&!cx)return[k('PE',ab),b=>valvulaPE(b,ab),{boca:'s'}];
  const cd=dato(s.cuerpo),cu=cd?cuerpoDe(s,mt):/inox/.test(mt)?'inox':/Cobre/.test(mt)?'bronce':'laton';
  if(v=='Bola'&&(/Bridada/.test(cx)||(!/Roscada/.test(cx)&&/carb|inox/.test(mt)&&dmmP(pm.dia)>50.8))){const c=cd?cu:/inox/.test(mt)?'inox':/Cobre/.test(mt)?'bronce':'negro';return[k('BB',ab,c),b=>valvulaBridada(b,ab,c),{boca:'b'}];}
  const cv0=cd?cu:/Cheque|Mariposa/.test(v)?'hierro':/Exceso/.test(v)?'acero':/Retenci/.test(v)?'laton':cu;return[k(v,ab,s.act||'',cv0,cd?1:'',fl||/Bridada/.test(cx)),b=>valvula(b,v,ab,s.act,cv0,!!cd),{boca:fl||/Bridada/.test(cx)?'b':'r'}];}
 case'regulador':{const br=/Bridada/.test(cx)||(!/Rosc|POL/.test(cx)&&/Pilot/.test(tp));return[k(tp,br,s.opso||''),b=>regulador(b,tp,cx,s.opso),{boca:br?'b':'r'}];}
 case'medidor':{const di=/^$|Diafrag/.test(tp),bc=/Brid|Wafer/.test(cx)?'b':/Rosc/.test(cx)?'r':di?'r':'b';return[k(tp,bc),b=>medidor(b,tp||'Diafragma'),{frente:di,pie:di,boca:bc}];}
 case'manometro':{const q=lectura(n);return[k(q),b=>manometro(b,q),{frente:1,pie:1,libre:1}];}
 case'brida':{const c=s.conf||'',ai=/dieléctrica/.test(tp);if(/ciega/i.test(c))return[k('ciega'),b=>tapon(b,'brida_ciega',s,'acero')];const x=/inox/.test(mt)?'inox':/Cobre/.test(mt)?'bronce':'acero';const bt=/Deslizante/.test(tp)?'SO':/^Roscada/.test(tp)?'TH':/Loca/.test(tp)?'LJ':'WN';return[k(ai,/simple/.test(c),x,bt),b=>{for(const q of/simple/.test(c)?[-1]:[-1,1])b.en([0,0,0],q>0?'x':'-x',()=>{
   if(bt=='WN'){b.torno([[.5,0],[.5,8.7],[.8,9],[3.6,9],[3.9,8.7],[3.9,5.8],[5,5],[8.4,3.9],[9,3.8],[9,0]],x);b.torno([[8.7,3.7],[8.9,3.98],[9.2,3.98],[9.4,3.1]],'cordon');}
   else if(bt=='LJ'){b.torno([[.5,0],[.5,5.9],[1.3,5.9],[1.5,5.7],[1.5,3.7],[9,3.7],[9,0]],x);b.torno([[1.6,4],[1.6,8.7],[1.9,9],[3.6,9],[3.9,8.7],[3.9,4]],x=='acero'?'galv':x);b.torno([[8.7,3.6],[8.9,3.9],[9.2,3.9],[9.4,3.1]],'cordon');}
   else{b.torno([[.5,0],[.5,8.7],[.8,9],[3.6,9],[3.9,8.7],[3.9,5.3],[6.2,5.1],[6.6,4.8],[6.6,3.2]],x);b.torno(bt=='SO'?[[6.5,4.3],[6.9,4.1],[7.6,3.1]]:[[6.5,3.35],[8.6,3.35],[8.8,3.1]],bt=='SO'?'cordon':'acero');b.torno([[6,3.1],[9,3.1],[9,0]],matSolo(mt||'Acero galvanizado'));}
   b.pernos(3.9,7.2,8,.95,ai?'azul':'acero',1);});b.cil(-.5,.5,ai?9.2:6.4,ai?'rojo':'grafito');}];}
 case'tapon_m':case'tapon_h':case'con_ciego':case'brida_ciega':{const m=t=='con_ciego'?cuerpoDe(s,'','laton'):cuerpoDe(s,mt,/Poliet|Cobre/.test(mt)&&(t=='tapon_m'||/NPT|BSP/.test(dato(s.rosca)))?'laton':undefined);const si=t=='brida_ciega'||t=='con_ciego'?'':t=='tapon_h'&&dato(s.rosca)&&!/NPT|BSP/.test(s.rosca)?'':sp0;return[k(m,dato(s.cabeza),dato(s.rosca),tp,si,mt),b=>tapon(b,t,s,m,si,mt)];}
 case'union_u':{const m=cuerpoDe(s,mt,/Cobre/.test(mt)?'bronce':/inox/.test(mt)?'inox':/PE/.test(mt)||/Poliet/.test(mt)?'laton':/carb/.test(mt)?'negro':'galv');return[k(m,cx),b=>universal(b,m,cx),{boca:/Brid/.test(cx)?'b':/Sold/.test(cx)?0:'r'}];}
 case'union':case'coupling':{const un=t=='union',sis=ps[0]?sisDe(ps[0]):'rosca';let v=/Prensad/.test(tp)?'sis:press':/capilar/.test(tp)?'sis:capilar':/Termofus/.test(tp)?'sis:termo':/flare/.test(tp)?'Compresión':/^Según/.test(tp)?'':tp;if(!v)v={rosca:'Roscado',tope:'Soldable',capilar:'sis:capilar',electro:'Electrofusión',termo:'sis:termo',press:'sis:press',flare:'Compresión',mec:'Compresión',brida:'Roscado'}[sis];const m=cuerpoDe(s,mt,/Electro|termo/.test(v)?'pe100':/Compres|Mec/.test(v)?(/inox/.test(mt)?'inox':/Poliet/.test(mt)?'pe100':'laton'):undefined);return[k(v,m,un,mt),b=>copla(b,v,m,un&&/Rosc/.test(v),mt)];}
 case'reduccion':{const o=ps[0]&&ps[1]?ps:null,si=/Bridada/.test(cx)?'brida':/Electro/.test(cx)?'electro':/Prensad/.test(cx)?'press':/capilar/.test(cx)?'capilar':/Sold/.test(cx)?'tope':/Rosc/.test(cx)?'rosca':sp0,m=cuerpoDe(s,'',si=='electro'?'pe100':/Poliet/.test(mt)?(si=='rosca'?'laton':'pe100'):/PE-AL|flex/.test(mt)?'laton':famDe(mt||'Acero galvanizado',/Copa|Buje/.test(tp)?'rosca':si));let q=.68;if(o&&!PS){const cr=enCodo(n,ps);if(cr)q=+(pw(cr.ch)/pw(cr.gr)+1e-6).toFixed(2);else{const e=eje(n),d=p=>V3.dot(V3.norm(vec(n,N(p.a==n.id?p.b:p.a))),e),L=ps.slice().sort((x,y)=>d(x)-d(y));q=+(pw(L[L.length-1])/pw(L[0])+1e-6).toFixed(2);}}else if(o)q=.68;const tq=si=='rosca'&&/^$|Concé/.test(tp)&&!/Sold/.test(cx)?'Copa':tp;return[k(tq,m,q,si,mt),b=>reduccion(b,tq,m,q,si,mt)];}
 case'transicion':return[k(tp,s.ext||'',s.prot||''),b=>transicion(b,tp,s),{pe:1}];
 case'term_m':case'term_h':{const m=cuerpoDe(s,mt,/Acero|^$/.test(mt)?undefined:'bronce'),w=/Soldar/.test(s.rosca||'');return[k(m,w,sp0,mt),b=>terminal(b,t=='term_m',m,w,sp0,mt)];}
 case'ptopres':return[k(tp),(b,ch)=>toma(b,tp||'válvula de bola 1/4"',ch)];
 case'alivio':{const o=/ox[ií]geno|O2/i.test(tp)||gasK()=='O2';return[k(tp,o),b=>alivio(b,tp,o),{pie:1}];}
 case'multivalvula':return[k(s.func||''),b=>multivalvula(b,s),{frente:1,pie:1}];
 case'electrocorrector':return[k(''),(b,ch)=>electrocorrector(b,ch),{frente:1,pie:1,libre:1}];
 case'filtro_cart':return[k(tp,s.tapa||'',s.dp||''),b=>filtroCart(b,s),{frente:1,pie:1,boca:'b'}];
 case'filtro_sep':return[k(tp),b=>filtroSep(b,s),{frente:1,pie:1,boca:'b'}];
 case'vaporizador':{const z=vapor(s);return z?[k(z.k),b=>EQP.vap.construir(b,z.m,z.m.hp,.017,[]),{frente:1,pie:1,libre:1}]:null;/* en el dibujo lo arma pieza(), en metros */}
 case'consumo':{const e=(n.eq&&n.eq.nombre)||'Ninguno';if(PARED.test(e)){const g=/aire/i.test(e)?'AIRE':/O₂|O2/.test(e)?'O2':gasK();return[k('toma',g),b=>tomaPared(b,g)];}if(e=='Ninguno')return[k('salida'),salida];return null;/* los demás son equipos: ver equipo() */}
 case'filtro_y':{const ro=/Rosc/.test(cx),m=cuerpoDe(s,'','hierro');return[k(ro,m),b=>{if(ro){bocas(b,m,4.8);}else{brida(b,-9,-7.2,6.8,1,m=='hierro'?0:m);brida(b,7.2,9,6.8,-1,m=='hierro'?0:m);}b.torno([[-7.3,3.9],[-6,4],[-3,4.9],[3,4.9],[6,4],[7.3,3.9]],m);b.en([-1.5,-1,0],[.62,-.78,0],()=>{b.torno([[0,3.6],[9.6,3.6],[9.8,5],[11.2,5],[11.2,0]],m);b.cil(11.2,12.6,5,m);b.pernos(12.5,4.1,6,.55);b.tuerca(12.4,14.4,1.7,'laton');});b.flecha(4.75,'amar',-4,3.6,.9,.62);},{boca:ro?'r':'b'}];}
 case'val_sismica':{const d=/Disparada/.test(s.estado||'');return[k(d),b=>{bocas(b,'laton');cuerpoV(b,'alum',5.4);b.en([0,0,0],'y',()=>{b.cil(4,8,2.4,'acero');b.torno([[7.8,0],[7.8,5],[8.4,5.5],[15,5.5],[15.8,5],[15.8,0]],'rojo');b.torno([[15.8,3.6],...domo(3.4,2.6,16)],d?'amar':'vidrio');b.pernos(15.7,4.6,6,.4);});},{boca:'r'}];}
 }if(t=='sen_pre'&&/Alarma/.test(tp))return[k('alarma'),alarma,{frente:1,pie:1,libre:1}];if(SENS.test(t)&&CALCO[t])return[t,b=>sensor(b,t),{frente:1,pie:1,libre:1}];return null;}
let lectura=()=>.37;
/* ───────── 3b · Sistemas de unión: cada tubería se une a su manera (Isoflux ya lo asigna en INST33.unionDe) ───────── */
const SISTEMA=u=>/Roscad/.test(u)?'rosca':/capilar/.test(u)?'capilar':/Soldad/.test(u)?'tope':/Electrofus/.test(u)?'electro':/Termofus/.test(u)?'termo':/Prensad/.test(u)?'press':/Abocinad/.test(u)?'flare':/Mec[aá]nica|compresi/i.test(u)?'mec':/Bridad/.test(u)?'brida':'rosca';
const UNI={'Acero al carbón':'rosca','Acero galvanizado':'rosca','Acero inoxidable':'press','Cobre rígido':'capilar','Cobre flexible':'flare','Polietileno':'electro','PE-AL-PE':'press'};
const sisDe=p=>{try{return SISTEMA(INST33.unionDe(p));}catch(e){return UNI[p.mat]||'rosca';}};
/* ¿hace falta un adaptador de transición entre dos tuberías? Dibujo y despiece usan esta misma regla.
   No lo llevan: rosca con rosca, brida con brida, acero soldado con acero soldado, ni polietileno con polietileno (se funden entre sí) */
const adaptador=(m0,s0,m,s)=>{const pe=x=>/Polietileno/.test(x),fu=x=>/electro|termo/.test(x);if(pe(m0)&&pe(m)&&fu(s0)&&fu(s))return false;if(s0==s)return !/rosca|brida|tope/.test(s)&&m0!=m&&famDe(m0,s0)!=famDe(m,s);return true;};
/* tuberías de un nodo que llegan con adaptador, respecto a la de mayor diámetro */
function transiciones(n){if(n.type!='te'&&n.type!='tee_red')return[];const L=ADJ(n.id);if(L.length<2)return[];const p0=L.slice().sort((a,b)=>pw(b)-pw(a))[0],sF=n.type=='tee_red'?conSisT(dato((n.sp||{}).conx)):'',s0=sF||sisDe(p0);
 return L.filter(p=>p!==p0&&adaptador(p0.mat,s0,p.mat,sF||sisDe(p))).map(p=>({p,p0,s:sisDe(p),s0}));}
/* material de los accesorios según tubería y unión */
const famDe=(m,s)=>/Cobre/.test(m)?(/capilar|press/.test(s)?'cobre':'laton'):/Polietileno/.test(m)?(s=='termo'?'pe':'pe100'):/PE-AL/.test(m)?'laton':/inox/.test(m)?'inox':/galv/.test(m)?'galv':s=='rosca'?'hierro':'negro';
/* material declarado en la ficha del componente; si no hay, el que corresponde a la tubería */
const cuerpoDe=(s,m,d)=>{const c=(s&&s.cuerpo)||'';return/galvaniz/i.test(c)?'galv':/inoxid/i.test(c)?'inox':/PE 100/.test(c)?'pe100':/Cobre/.test(c)?'cobre':/Bronce/.test(c)?'bronce':/Lat[oó]n/.test(c)?'laton':/d[uú]ctil/i.test(c)?'hierro':/carb|forjad|WCB/i.test(c)?'negro':d||(m?famDe(m,UNI[m]):'galv');};
/* construye en otra escala: p' = [x0 + sg·x·kx, y·r, z·r] */
function enEscala(b,x0,sg,kx,r,f){const i0=b.v.length;f(b);const ax=r/kx;for(let i=i0;i<b.v.length;i++){const q=b.v[i];q[0]=sg*(x0+q[0]*kx);q[1]*=r;q[2]*=r;const n=V3.norm([sg*q[3]*ax,q[4],q[5]]);q[3]=n[0];q[4]=n[1];q[5]=n[2];}}
const disco8=(b,x0,x1,R,m)=>{b.torno([[x0,0],[x0,R-.06],[x0+.05,R],[x1-.05,R],[x1,R-.06],[x1,0]],m);b.en([x1,0,0],'x',()=>b.pernos(0,R*.79,8,.17));};
const tuercaR=(b,x0,x1,R,m)=>b.torno([[x0,0],[x0,R*.92],[x0+.1,R],[x1-.1,R],[x1,R*.92],[x1,0]],m,6);
/* unión de una boca con su tubería, en radios del tubo, desde x=0 hacia afuera.  o.hex: lleva racor de transición a rosca */
function unir(b,s,m,o){o=o||{};let x=0;const br=/inox/.test(m)?'inox':/galv/.test(m)?'galv':/carb/.test(m)?'negro':'laton';
 if(o.brida){disco8(b,0,.5,2.2,/Cobre/.test(m)?'bronce':/inox/.test(m)?'inox':'acero');x=.5;if(s=='brida')s='tope';if(/Polietileno/.test(m)){b.torno([[.48,1.6],[.8,1.5],[1.1,1.12]],'pe100');x=.75;}}
 else if(o.hex&&!/rosca|tope|brida/.test(s)){tuercaR(b,-.05,.5,1.42,br);x=.45;}
 const T=(p,mt)=>b.torno(p.map(([a,r])=>[x+a,r]),mt);
 if(s=='rosca'){const q=[[-.02,.99]];for(let i=0;i<3;i++)q.push([i*.08+.04,1.04],[i*.08+.08,.985]);T(q,'acero');}
 else if(s=='tope')T([[.1,.98],[.16,1.06],[.24,1.085],[.32,1.06],[.38,.98]],'cordon');
 else if(s=='capilar'){T([[-.05,1.02],[0,1.14],[.85,1.14],[.88,1.1],[.88,.98]],'cobre');T([[.86,1.12],[.93,1.09],[1.02,.99]],'estano');}
 else if(s=='termo')for(const d of[.12,.26])T([[d-.09,.98],[d-.05,1.1],[d,1.14],[d+.05,1.1],[d+.09,.98]],/Poliet/.test(m)?'pe':'pe100');
 else if(s=='electro'){T([[-.1,1.02],[0,1.36],[1.1,1.36],[1.2,1.28],[1.2,.99]],'pe100');for(const d of[.22,.95])b.en([x+d,1.3,0],'y',()=>{b.torno([[0,.19],[.42,.19],[.46,.15],[.46,.1],[.2,.1]],'pe100',0);b.cil(.1,.36,.07,'laton',.01);});b.en([x+.58,1.33,0],'y',()=>b.cil(0,.07,.09,'amar',.01));}
 else if(s=='press'){if(/PE-AL/.test(m)){T([[0,.99],[0,1.2],[.12,1.2],[.12,.99]],'blanco');T([[.12,1.0],[.12,1.15],[.3,1.15],[.36,1.07],[.46,1.07],[.52,1.15],[.68,1.15],[.74,1.07],[.84,1.07],[.9,1.15],[1.1,1.15],[1.14,1.12],[1.14,.99]],'inox');}
  else{const c=/Cobre/.test(m)?'cobre':'inox';T([[-.05,1.0],[0,1.1],[.3,1.1]],c);b.torno([[x+.28,1.08],[x+.3,1.18],[x+.6,1.18],[x+.62,1.08]],c,6);T([[.62,1.1],[.72,1.13],[.8,1.25],[.92,1.27],[1.03,1.22],[1.08,1.08],[1.08,.99]],c);T([[1.07,1.09],[1.1,1.06],[1.1,.99]],'caucho');}}
 else if(s=='flare'){tuercaR(b,x+.02,x+.72,1.5,'laton');T([[.7,1.36],[.86,1.3],[1.12,1.1],[1.15,.99]],'laton');}
 else if(s=='mec'){if(/Poliet/.test(m)){T([[-.05,1.0],[0,1.5],[1.05,1.44],[1.15,1.3],[1.15,.99]],'pe100');for(let i=0;i<16;i++){const a=i/16*2*Math.PI;b.en([x+.52,Math.cos(a)*1.47,Math.sin(a)*1.47],'x',()=>b.cil(-.44,.44,.09,'pe100',.02));}}else{tuercaR(b,x,x+.75,1.42,br);T([[.75,1.2],[.9,1.12],[.95,.99]],br);}}
 else if(s=='brida'){T([[0,.99],[.05,1.05],[.35,1.6]],'acero');disco8(b,x+.35,x+.75,2.15,'acero');T([[.75,1.5],[1,1.06],[1.1,.99]],'acero');}}
/* codo, tee, cruz o empalme.  E = [{d:dirección, l:largo, r:radio, s:unión, m:material}] ; fam = material del cuerpo */
function accesorio(b,E,fam,s0){const k=s0=='tope'?1:s0=='capilar'?1.10:s0=='electro'?1.24:s0=='termo'?1.05:s0=='press'?1.03:s0=='flare'||s0=='brida'?1.02:s0=='mec'?1.12:1.16;
 const fin=E.map(e=>e.s==s0&&!e.tr?(/rosca|tope/.test(s0)?0:s0=='termo'?.2:.55):.1),rr=e=>k*e.r;
 if(E.length==2&&V3.dot(E[0].d,E[1].d)>-.97){const[A,B]=E,t=s0=='tope'?.97:.86,la=A.l-fin[0],lc=B.l-fin[1],P=[V3.mul(A.d,la)],a=V3.mul(A.d,la*t),c=V3.mul(B.d,lc*t);for(let i=0;i<=18;i++){const u=i/18,w=1-u,q=2*u*w;P.push([0,1,2].map(j=>a[j]*w*w+c[j]*u*u+(a[j]+c[j])*q*.12));}P.push(V3.mul(B.d,lc));b.camino(P,Math.max(rr(A),rr(B)),fam);}
 else if(E.length==2){/* empalme recto: reducción o cambio de material */const[A,B]=E,la=A.l-fin[0],lc=B.l-fin[1];b.en([0,0,0],A.d,()=>{b.torno([[-lc,0],[-lc,rr(B)*1.06],[-lc*.35,rr(B)*1.06],[la*.35,rr(A)*1.06],[la,rr(A)*1.06],[la,0]],fam);if(!/electro|termo|tope/.test(s0))tuercaR(b,-.34,.34,1.36*Math.max(A.r,B.r),fam);});}
 else{E.forEach((e,i)=>b.en([0,0,0],e.d,()=>b.torno([[0,rr(e)],[e.l-fin[i],rr(e)],[e.l-fin[i],0]],fam)));b.esfera([0,0,0],k*Math.max(...E.map(e=>e.r))*1.04,fam);if(s0=='tope')E.forEach(e=>{if(e.r<.98)b.en([0,0,0],e.d,()=>b.torno([[.98,rr(e)],[1.03,rr(e)*1.09],[1.1,rr(e)*1.09],[1.16,rr(e)]],'cordon'));});}
 E.forEach((e,i)=>b.en([0,0,0],e.d,()=>{const x=e.l,R=k*e.r,q=Math.min(.62,x*.4);
  if(e.s==s0&&!e.tr&&s0=='rosca'){b.torno([[x-q-.14,R*.98],[x-q,R*1.12],[x-.1,R*1.12],[x,R*1.07],[x,.9*e.r]],fam);enEscala2(b,x,e.r,()=>unir(b,'rosca',e.m));}
  else enEscala2(b,x-fin[i],e.r,()=>unir(b,e.s,e.m,{hex:!!e.tr}));}));}
/* igual que enEscala pero respetando la orientación local vigente */
function enEscala2(b,x,r,f){const d=b.v.length;b.en([x,0,0],'x',f);if(Math.abs(r-1)<.01)return;const o=b.punto([x,0,0]);for(let i=d;i<b.v.length;i++)for(let j=0;j<3;j++)b.v[i][j]=o[j]+(b.v[i][j]-o[j])*r;}
/* ───────── 3c · Resto de la paleta ───────── */
function valvulaPE(b,ab){b.torno([[-9,3.2],[-6,3.2],[-5,4],[-3.6,5.2],[3.6,5.2],[5,4],[6,3.2],[9,3.2]],'pe100');for(const x of[-3.4,-1.7,0,1.7,3.4])b.torno([[x-.25,5.1],[x-.2,5.5],[x+.2,5.5],[x+.25,5.1]],'pe100');b.en([0,0,0],'y',()=>{b.cil(4,9.4,2.4,'pe100');b.cil(9.2,10,3,'pe100');b.cil(10,10.6,2.7,ab?'amar':'rojo');});b.caja([0,11.9,0],2.9,2.8,2.9,.3,ab?'amar':'rojo');b.caja([ab?2.2:0,10.75,ab?0:2.2],ab?2.4:.7,.4,ab?.7:2.4,.15,'caucho');}
function valvulaBridada(b,ab,m){brida(b,-9,-7.4,6.8,1,m);brida(b,7.4,9,6.8,-1,m);b.torno([[-7.5,4],[-5.6,4.2],[-4.4,5.9],[-1.5,6.5],[1.5,6.5],[4.4,5.9],[5.6,4.2],[7.5,4]],m);b.torno([[-.45,6.4],[-.45,7.7],[.45,7.7],[.45,6.4]],m);b.pernos(.45,7,8,.4);b.en([0,0,0],'y',()=>{b.cil(6,9,2,m);b.cil(8.8,9.5,2.8,m);});palanca(b,ab,ab?'grafito':'rojo',10.2);}
function alivio(b,t,o2){const pil=/Piloto/.test(t),tok=/token/.test(t),m=o2?'laton':'bronce';b.torno([[-9,3.2],[-9,3.9],[-6,3.9],[-5.6,3.3],[5.6,3.3],[6,3.9],[9,3.9],[9,3.2]],'galv');b.en([0,0,0],'y',()=>{b.tuerca(2.8,5.4,3.6,m);b.cil(5.2,9.4,3.3,m);b.en([7.4,0,0],'-y',()=>{b.cil(2,5.6,2.3,m);b.tuerca(4.8,7.2,2.9,m);});b.torno([[9.2,0],[9.2,3.9],[10.2,3.9],[10.5,3.1]],m);b.pernos(10.1,3.5,6,.35);
  if(pil){b.cil(10.2,13.4,3.3,m);b.pernos(13.3,2.6,6,.4);b.caja([16,0,0],4,3.4,3.4,.5,'acero');b.cil(17.8,20.5,1.1,'azul');}else{b.torno([[10.4,3.1],[17.6,2.5],[18,2.1],[18,0]],m);b.tuerca(17.9,19.2,1.7,'laton');b.torno([[19,1.2],[21,1.2],...domo(1.2,.8,21)],tok?'amar':'rojo');}});
 b.camino([[7,7.4,0],[8.6,7.4,0],[9.6,7.8,0],[10,8.8,0],[10,20,0]],1.55,'galv');b.en([10,19.6,0],'y',()=>b.torno([[0,1.7],[.4,2.3],[1.6,2.4],[3,0]],'galv'));if(pil)b.camino([[-4,3,0],[-5,5,0],[-5,16,0],[-1.6,16,0]],.42,'cobre');for(const s of[1,-1])b.placa([0,13.6,(pil?3.34:2.92)*s],[0,0,s],[0,1,0],3.4,2.2,o2?'O2':'PSV');}
/* paso suave de 0 a 1 entre a y b */
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function reduccion(b,t,m,q,sis,mt){const g=3.1/Math.max(q,.3),R=q>=1?3.1*1.0:3.1,A=Math.max(1,1/q);/* q = Ø derecha / Ø izquierda */
 const r1=q<=1?3.1:3.1*1/q*1,r2=q<=1?3.1*q:3.1,a=q<=1?r1:3.1/q,c=q<=1?r2:3.1;
 if(/Brida/.test(t)){const s=a>=c?-1:1,gr=Math.max(a,c),pe=Math.min(a,c);b.en([0,0,0],s<0?'x':'-x',()=>{b.torno([[-9,gr],[-7,gr*1.1],[-4.2,gr*1.55]],'acero');brida(b,-4.3,-2.4,gr*2.25,-1,'acero');b.cil(-2.4,-2,gr*1.7,'grafito');brida(b,-2,0,gr*2.25,1,'acero');b.torno([[0,pe*1.7],[2.4,pe*1.35],[5,pe*1.05],[9,pe]],'acero');});return;}
 if(/Buje/.test(t)){const s=a>=c?'x':'-x',gr=Math.max(a,c),pe=Math.min(a,c);b.en([0,0,0],s,()=>{b.torno([[-9,gr],[-9,gr*1.28],[-8,gr*1.36],[-2.4,gr*1.36],[-1.8,gr*1.28],[-1.8,gr*.9]],m);b.rosca(-1.9,.6,gr,m,.7);b.tuerca(.5,4.2,gr*1.22,m);b.torno([[4.2,pe*1.1],[4.2,pe],[9,pe]],m);});return;}
 if(/Copa/.test(t)){b.torno([[-9,a],[-9,a*1.28],[-8.2,a*1.36],[-6,a*1.36],[-5.6,a*1.2],[-1.4,a*1.2],[1.8,c*1.2],[5.6,c*1.2],[6,c*1.36],[8.2,c*1.36],[9,c*1.28],[9,c]],m);[0,1.57,3.14,4.71].forEach(w=>b.en([-3.6,Math.cos(w)*a*1.2,Math.sin(w)*a*1.2],'x',()=>b.cil(-2.2,2.2,.4,m)));return;}
 if(sis=='brida'){const f=/Poliet|PE-AL/.test(mt)||m=='pe100'||m=='laton'?'acero':m;brida(b,-9,-7.2,a*2.15,1,f);brida(b,7.2,9,c*2.15,-1,f);b.torno([[-7.3,a*1.2],[-6.2,a*1.06]],f);b.torno([[6.2,c*1.06],[7.3,c*1.2]],f);}
 if(sis&&!/rosca|tope|brida/.test(sis)&&!/Exc/.test(t)){const k=sis=='electro'?1.24:1.08;b.torno([[-arr(sis,a)-.2,a*k],[-2.4,a*k],[-1.2,a*k*.9+c*k*.1],[1.2,a*k*.1+c*k*.9],[2.4,c*k],[arr(sis,c)+.2,c*k]],m);enEscala(b,arr(sis,a),-1,a,a,x=>unir(x,sis,mt));enEscala(b,arr(sis,c),1,c,c,x=>unir(x,sis,mt));return;}
 const ex=/Exc/.test(t);const N=14,P=[];if(ex){/* fondo plano; el extremo menor vuelve al eje, porque en el plano los dos tubos comparten centro */const gr=Math.max(a,c),M=N+8;for(let i=0;i<=M;i++){const x=-9+18*i/M,u=ss(-4.5,4.5,x),r=a+(c-a)*u;P.push([x,(r-gr)*.55*(1-(a>=c?ss(4,9,x):ss(-4,-9,x))),0,r]);}b.camino(P.map(p=>p.slice(0,3)),i=>P[Math.max(0,Math.min(i,M))][3]*1.03,m);}
 else{const q=[[-9,a*1.02],[-4.5,a*1.03]];for(let i=1;i<N;i++)q.push([-4.5+9*i/N,(a+(c-a)*ss(0,1,i/N))*1.03]);q.push([4.5,c*1.03],[9,c*1.02]);b.torno(q,m);}
 if(m=='pe100'||m=='pe'||sis=='brida')return;[[-8.6,a],[8.6,c]].forEach(([x,r])=>b.torno([[x-.4,r*.99],[x-.2,r*1.09],[x+.2,r*1.09],[x+.4,r*.99]],'cordon'));}
/* arranque del casquillo para que siempre termine sobre el tubo, sin dejar luz */
const arr=(s,r)=>Math.max(1.2,8.5-({termo:.33,capilar:.95,electro:1.15,flare:1.1}[s]||1.06)*r);
function copla(b,t,m,un,mt){
 if(/^sis:/.test(t)){const s=t.slice(4),k=s=='capilar'?1.1:1.05;if(s=='termo'&&/Poliet/.test(mt))m='pe';{const h=arr(s,3.1)+.3;b.torno([[-h,3.1*k],[h,3.1*k]],m);}if(s=='press'&&/PE-AL/.test(mt))b.tuerca(-2.4,2.4,4.1,m);else b.torno([[-.35,3.1*k],[-.2,3.1*k+.3],[.2,3.1*k+.3],[.35,3.1*k]],m);for(const q of[-1,1])enEscala(b,arr(s,3.1),q,3.1,3.1,x=>unir(x,s,mt));return;}
 if(/Ranurad/.test(t)){b.cil(-9,9,3.1,m=='hierro'?'negro':m);[-1,1].forEach(s=>b.caja([0,0,6.5*s],6.4,3.2,3.4,.6,m=='galv'?'naranja':m));b.torno([[-3.4,3.2],[-3.4,5.4],[-3,5.8],[3,5.8],[3.4,5.4],[3.4,3.2]],m=='galv'?'naranja':m);[-1,1].forEach(s=>b.en([0,0,6.9*s],'y',()=>{b.cil(-3.2,3.2,.75,'acero');b.tuerca(1.7,2.9,1.35,'acero');b.cil(-2.9,-1.6,1.4,'acero');}));return;}
 if(/Compresi|Mec/.test(t)){b.cil(-3,3,4.2,m);b.tuerca(-1.2,1.2,5.1,m);[-1,1].forEach(s=>b.en([0,0,0],s>0?'x':'-x',()=>{b.tuerca(2.4,7,5.2,m);b.torno([[7,4.4],[8.4,3.5],[8.4,3.1]],m);}));return;}
 if(/Electrofus/.test(t)){b.torno([[-8.4,3.1],[-8.4,4.2],[-7.8,4.6],[7.8,4.6],[8.4,4.2],[8.4,3.1]],'pe100');b.torno([[-.3,4.5],[-.3,4.85],[.3,4.85],[.3,4.5]],'pe100');[-1,1].forEach(s=>{b.en([6*s,4.4,0],'y',()=>{b.torno([[0,.75],[2,.75],[2.1,.65],[2.1,.42],[.6,.42]],'pe100');b.cil(.4,1.7,.28,'laton',.03);});b.en([3.4*s,4.5,0],'y',()=>b.cil(0,.35,.4,'amar',.05));});return;}
 if(/Sold/.test(t)){b.torno([[-7,3.1],[-7,4.2],[-6.6,4.5],[6.6,4.5],[7,4.2],[7,3.1]],m);[-1,1].forEach(s=>b.torno([[s*7-.1,4.2],[s*7.4,3.9],[s*7.9,3.4],[s*8.1,3.05]].sort((p,q)=>p[0]-q[0]),'cordon'));return;}
 if(un){/* unión con niple: dos cuellos y hexágono central */b.tuerca(-1.9,1.9,4.9,m);[-1,1].forEach(s=>b.en([0,0,0],s>0?'x':'-x',()=>{b.rosca(1.8,3.6,3.35,m,.6);b.torno([[3.5,3.2],[3.5,4.3],[4,4.7],[8,4.7],[8.6,4.3],[8.6,3.1]],m);}));return;}
 b.torno([[-8.6,3.1],[-8.6,4.4],[-8,5],[-6.2,5],[-5.8,4.5],[5.8,4.5],[6.2,5],[8,5],[8.6,4.4],[8.6,3.1]],m);[0,1,2,3].forEach(i=>{const a=i*Math.PI/2;b.en([0,Math.cos(a)*4.5,Math.sin(a)*4.5],'x',()=>b.cil(-5.6,5.6,.42,m));});}
function universal(b,m,cx){const w=/Sold/.test(cx),f=/Brid/.test(cx);if(f){brida(b,-9,-7.4,6.8,1);brida(b,7.4,9,6.8,-1);b.torno([[-7.5,3.4],[7.5,3.4]],m);}else if(w)[-1,1].forEach(s=>b.en([0,0,0],s>0?'x':'-x',()=>b.torno([[5,4.6],[8.4,4.6],[8.8,4.2],[9,3.1]],m)));else{b.torno([[-9,3.1],[-9,4.2],[-8.4,4.6],[-6.8,4.6],[-6.6,4.2]],m,8);b.torno([[6.6,4.2],[6.8,4.6],[8.4,4.6],[9,4.2],[9,3.1]],m,8);}
 b.torno([[-6.8,4],[-5,4.6],[-3.8,5.2]],m);b.torno([[3.2,5.8],[4.4,5.4],[5.4,4.4],[6.8,4]],m);b.tuerca(-4,3.4,6.9,m);b.torno([[3.3,6],[3.8,5.8],[4,5.2]],'laton');}
/* cuello que recibe el tubo con la unión que le corresponde (prensada, flare, electrofusión…) */
const PROPIA=/^(press|flare|mec|electro|termo|capilar)$/;
function cuello(b,si,mt,m,x1){const x0=arr(si,3.1),h=/Poliet/.test(mt)&&m!='pe100';b.torno([[-x0-.3,3.25],[x1,3.25]],/Poliet/.test(mt)?'pe100':m);enEscala(b,x0,-1,3.1,3.1,q=>unir(q,si,mt));if(h)b.torno([[-1.6,3.2],[-1.6,4.2],[x1,4.2]],m);}
function tapon(b,t,s,m,si,mt){
 if(t=='brida_ciega'){b.torno([[-9,0],[-9,3.2],[-5,4.6],[-3.9,5.8],[-3.9,8.8],[-3.6,9],[-.7,9],[-.5,8.8],[-.5,0]],'acero');b.cil(-.5,.3,6.6,'grafito');b.cil(.3,3.6,9,'acero');b.torno([[3.5,2.6],[3.8,2.6],[3.8,0]],'acero');b.en([3.6,0,0],'x',()=>b.pernos(0,7.2,8,.95,'acero',.8));return;}
 if(t=='tapon_m'){if(PROPIA.test(si||''))cuello(b,si,mt,m,-1.3);else b.torno([[-9,3.1],[-9,4.3],[-8.4,4.8],[-2,4.8],[-1.4,4.4],[-1.4,0]],m);b.rosca(-1.5,.6,3.3,m,.6);const c=s.cabeza||'';if(/Allen/.test(c)){b.cil(.5,2.2,3.6,m);b.torno([[2.05,0],[2.24,1.7],[2.24,0]],'grafito',6);}else if(/Cuadr/.test(c)){b.cil(.5,1.3,3.9,m);b.caja([3,0,0],3.8,4,4,.3,m);}else b.tuerca(.5,4.2,4.2,m);return;}
 if(t=='tapon_h'){if(/Electro/.test(s.rosca||'')||m=='pe100'){b.torno([[-6,3.1],[-6,4.4],[-5.4,4.7],[.4,4.7],[1.6,4],[2.2,2.6],[2.4,0]],'pe100');[-4.6,-1].forEach(x=>b.en([x,4.5,0],'y',()=>{b.torno([[0,.75],[2,.75],[2.1,.65],[2.1,.42],[.6,.42]],'pe100');b.cil(.4,1.7,.28,'laton',.03);}));return;}
  if(m=='cobre'){b.torno([[-5,3.1],[-5,3.5],[.6,3.5],[1.6,3.1],[2.1,2.2],[2.2,0]],m);b.torno([[-5.4,3.05],[-5.1,3.4],[-4.9,3.5]],'estano');return;}
  if(PROPIA.test(si||'')){cuello(b,si,mt,m,-.6);if(/NPT|BSP/.test(s.rosca||''))b.tuerca(-.7,2.2,4.6,m);b.torno([[-.7,3.25],[.6,3.25],[1.8,2.8],[2.6,1.7],[2.8,0]],m);return;}
  b.torno([[-6,3.1],[-6,4.5],[-5.5,5],[-3.9,5],[-3.6,4.5],[.2,4.5]],m);b.torno([[.1,4.5],[1.6,4],[2.4,2.6],[2.6,0]],m);for(let i=0;i<8;i++){const a=i/8*2*Math.PI;b.en([-1.7,Math.cos(a)*4.5,Math.sin(a)*4.5],'x',()=>b.cil(-1.9,1.7,.38,m));}return;}
 const q=s.tipo||'';/* conector ciego */b.tuerca(-7,-3.4,4.3,m);if(/Acople/.test(q)){b.cil(-3.6,1.4,3.7,m);b.torno([[-2.6,3.6],[-2.6,4.5],[-.6,4.5],[-.6,3.6]],'acero');b.torno([[1.2,4.2],[4.2,4.2],[5,3.4],[5,0]],'rojo');b.camino([[4.8,0,0],[6,-3,0],[3,-7,0],[-4,-6.4,0],[-5,-4,0]],.28,'acero');}
 else if(/Niple/.test(q)){b.cil(-3.6,3,3.1,m);b.rosca(0,3,3.25,m,.6);b.tuerca(2,6,4.4,m);b.torno([[6,3.4],[6.8,2.6],[6.8,0]],m);}else{b.rosca(-3.6,-1.2,3.2,m,.55);b.tuerca(/compres/.test(q)?-2.6:-1.6,3.2,4.5,m);b.torno([[3.1,3.6],[4.3,2.8],[4.6,0]],m);}}
function terminal(b,mac,m,w,si,mt){const f=()=>{if(PROPIA.test(si||''))cuello(b,si,mt,m,-2.6);else b.torno([[-9,3.1],[-9,4],[-8.6,4.3],[-3,4.3],[-2.6,4]],m);b.tuerca(-2.8,1.8,5.1,m);if(mac){w?b.cil(1.6,9,3.2,m):b.rosca(1.6,8.8,3.4,m,.75);}else{b.torno([[1.7,4.4],[2,5],[7.8,5],[8.6,4.6],[8.6,3.4],[4,3.2]],m);}};f();}
function transicion(b,t,s){const cu=/Cobre/.test(t),pared=/pared/.test(t);b.torno([[-9,3.1],[-5,3.1]],'pe');b.torno([[-6,3.1],[-6,4.6],[-5.4,5],[-1,5],[-.4,4.6],[-.4,3]],'pe100');[-4.6,-1.6].forEach(x=>b.en([x,4.8,0],'y',()=>{b.torno([[0,.7],[1.7,.7],[1.8,.6],[1.8,.4],[.5,.4]],'pe100');b.cil(.3,1.4,.26,'laton',.03);}));b.torno([[-.6,4.2],[0,4.8],[1.2,4.8],[1.8,3.9]],'acero');for(const x of[.2,.8])b.torno([[x-.15,4.75],[x,5.05],[x+.15,4.75]],'acero');
 if(cu){b.tuerca(1.6,4,4.4,'laton');b.torno([[3.9,3.5],[9,3.5]],'cobre');}else if(/Bridad/.test(s.ext||'')){b.torno([[1.7,3.3],[6,3.3],[7,4.6]],'negro');brida(b,7,9,6.8,-1);}else{b.torno([[1.7,3.3],[9,3.3]],'negro');if(!/Soldar/.test(s.ext||''))b.rosca(6.2,8.9,3.42,'acero',.7);else b.torno([[8.2,3.2],[8.5,3.6],[8.9,3.2]],'cordon');}
 if(pared){b.cil(3.6,4.6,7.4,'acero');b.pernos(4.55,6,4,.7);}else if(!/Sin/.test(s.prot||''))b.torno([[-9,4],[-9,4.3],[-6.6,4.3],[-6.6,4]],'gris');}
function toma(b,t,ch){/* ch: tubo grande, la toma va en una silleta roscada sobre el tubo y no en una te */if(ch)b.en([0,0,0],'y',()=>b.torno([[2.4,3.4],[3.3,3.2],[4.2,2.7],[4.2,0]],'galv'));else b.torno([[-7.4,3.1],[-7.4,4],[-6.8,4.4],[6.8,4.4],[7.4,4],[7.4,3.1]],'galv');const g=/1\/2/.test(t)?1.35:1;b.en([0,0,0],'y',()=>{b.tuerca(3.4,5.2,2.2*g,'galv');b.rosca(5,8,1.25*g,'galv',.5);
  if(/Peterson/.test(t)){b.tuerca(7.6,10,1.9,'laton');b.cil(9.8,12.6,1.3,'laton');b.tuerca(12.4,14.6,1.7,'laton');b.toro(2.4,.25,'acero');}
  else if(/aguja/.test(t)){b.tuerca(7.6,9,1.9,'inox');b.cil(8.8,13.2,1.8,'inox');b.tuerca(13,14.8,2,'inox');b.en([11,0,0],'z',()=>{b.cil(1,4.6,1.1,'inox');b.cil(4.4,5.2,.5,'acero');b.en([5.6,0,0],'y',()=>b.cil(-2.4,2.4,.45,'inox'));});}
  else if(/válvula de bola/.test(t)){b.tuerca(7.6,9.4,2*g,'laton');b.torno([[9.2,1.6*g],[10,2.3*g],[12,2.3*g],[12.8,1.6*g]],'laton');b.tuerca(12.6,14.4,2*g,'laton');b.rosca(14.2,15,1.2*g,'galv',.4);b.tuerca(15,16.8,1.7*g,'galv');b.en([11,0,0],'z',()=>{b.cil(1.6,3.4,.8,'laton');});b.caja([12.6,0,3.7*g],6.4,1.7,.55,.25,'amar');}
  else{b.tuerca(8,10.2,1.9,'galv');}});}
function flexible(b,t,hl,ext,sag){/* hl = semilargo en radios del tubo */const N=Math.max(40,Math.min(150,Math.round(hl*9))),f=Math.min(1.5,hl*.34),x0=hl-f,P=[],cu=/cobre/i.test(t),ti=/Tubing/.test(t),r=ti?.86:/ACME|Alta/.test(t)?1.12:1;for(let i=0;i<=N;i++){const u=-1+2*i/N;P.push([u*x0,-sag*(1-u*u)*(1-u*u),0]);}
 const M=/corrugado/.test(t)?'inox':/trenzado/.test(t)?'trenza':/caucho/i.test(t)?'naranja':/Nitrilo/.test(t)?'caucho':/Flexo/.test(t)?'trenza':/ACME/.test(t)?'caucho':/Alta/.test(t)?'caucho':cu?'cobre':'inox';
 if(/corrugado/.test(t))b.camino(P,i=>i%2?1.12:.88,M);else if(/Flexo/.test(t))b.camino(P,i=>1+.055*Math.sin(i*Math.PI/3),'acero');else if(M=='trenza')b.trenza(P,r,'trenza');else b.camino(P,r,M);
 if(/ACME|Alta/.test(t))[.35,.65].forEach(q=>{const k=Math.round(N*q);b.en(P[k],V3.add(P[k+1],V3.mul(P[k],-1)),()=>b.torno([[-.32,1.1],[-.32,1.16],[.32,1.16],[.32,1.1]],/ACME/.test(t)?'amar':'rojo'));});
 [-1,1].forEach(s=>{const mac=s<0?/^Macho/.test(ext):/Macho$/.test(ext);b.en([0,0,0],s>0?'x':'-x',()=>{const m=/ACME|caucho|cobre|Nitrilo|Flexo/i.test(t)?'laton':/Tubing/.test(t)?'inox':'inox';
  if(!ti)b.torno([[x0-.15,r],[x0-.1,1.3],[x0+f*.35,1.3],[x0+f*.4,1.1]],/ACME|Alta/.test(t)?'acero':'inox');
  if(/ACME/.test(t)&&s>0){b.cil(hl-f*.6,hl,1.75,'laton');for(let i=0;i<4;i++){const a=i*Math.PI/2;b.caja([hl-f*.3,Math.cos(a)*1.8,Math.sin(a)*1.8],f*.42,.4,.4,.08,'laton');}}
  else if(mac&&!ti){tuercaR(b,hl-f*.65,hl-f*.25,1.42,m);b.torno([[hl-f*.27,1.05],[hl-f*.2,1.1],[hl-f*.13,1.03],[hl-f*.06,1.1],[hl,1.0]],m);}else{tuercaR(b,hl-f*.6,hl,1.5,m);}});});}
function multivalvula(b,s){b.cil(-9,9,3.1,'laton');b.en([0,0,0],'y',()=>{b.tuerca(-6.6,-4,4.6,'laton');b.rosca(-9,-6.4,3.6,'laton',.7);b.cil(-4.2,4.4,5.2,'laton');b.cil(4.2,5.2,5.9,'laton');});
 b.en([-2.6,5,-1.8],'y',()=>{b.cil(0,3,1.2,'laton');b.toro(2.6,.55,'azul');b.en([3.4,0,0],'x',()=>{b.toro(2.3,.6,'azul');b.cil(-.5,.5,2,'azul');});});b.en([3.2,5,-1.4],'y',()=>{b.cil(0,3.4,1.9,'laton');b.torno([[3.4,1.9],...domo(1.9,1.3,3.4)],'rojo');});if(/llenado/.test(s.func||'llenado'))b.en([0,5,3.2],'y',()=>{b.tuerca(0,1.4,2,'laton');b.cil(1.4,3.6,1.7,'laton');b.torno([[3.4,2],[5,2],[5.2,1.7],[5.2,0]],'verde');});
 b.en([-3.6,3.4,4.6],[-.3,.45,.85],()=>{b.cil(0,.9,2.4,'acero');});b.en([-3.9,3.9,5.5],'z',()=>b.disco([0,0,.35],2,'nivel'));}
function electrocorrector(b,ch){if(!ch)b.torno([[-7,3.1],[-7,4.2],[-6.5,4.5],[6.5,4.5],[7,4.2],[7,3.1]],'galv');b.en([0,0,0],'y',()=>{b.cil(4,9.6,1.2,'acero');b.tuerca(4,5.6,2,'acero');});b.camino([[-4.5,4.2,0],[-4.5,7,0],[-3.4,9.6,0],[-3.4,11,0]],.4,'cobre');b.camino([[4.5,4.2,0],[4.5,7,0],[3.4,9.6,0],[3.4,11,0]],.5,'caucho');b.caja([0,18.6,0],14,16.6,6.6,1,'gris');b.caja([0,18.6,3.2],12.6,15.2,1,.6,'blanco');b.placa([0,21.4,3.76],[0,0,1],[0,1,0],9.6,5.2,'ptz');[-3,0,3].forEach((x,i)=>b.en([x,16.4,3.6],'z',()=>b.cil(0,.5,.95,i==1?'verde':'azul')));b.placa([0,13.4,3.76],[0,0,1],[0,1,0],8.6,2.2,'ptz2');b.en([5,26.8,0],'y',()=>{b.cil(0,1,.8,'caucho');b.cil(.9,6,.4,'caucho');});}
function filtroCart(b,s){const an=/ngulo/.test(s.tipo||''),rap=!/pernos/.test(s.tapa||'');brida(b,-9,-7.4,6.8,1);b.torno([[-7.5,3.4],[-3,3.4]],'gris');if(an)b.en([0,-2,0],'-y',()=>{b.torno([[7,3.4],[11.4,3.4]],'gris');brida(b,11.2,12.8,6.8,-1);});brida(b,7.4,9,6.8,-1);b.torno([[3,3.4],[7.5,3.4]],'gris');
 b.en([0,0,0],'y',()=>{b.torno([[-9.4,0],[-9.2,2.4],[-8,4.2],[-6,5.2],[-5.4,5.3],[12,5.3]],'gris');b.torno([[-5.6,5.2],[-5.4,5.55],[-5.1,5.2]],'cordon');b.cil(-11.2,-9.2,1.1,'acero');b.tuerca(-12,-10.8,1.5,'laton');if(rap){b.torno([[11.6,5.3],[11.6,6.6],[12,6.9],[14.6,6.9],[15,6.6],[15,0]],'azul');b.torno([[15,4.6],...domo(4.4,1.2,15)],'azul');}else{b.cil(11.6,13,7.2,'gris');b.cil(13,14.6,7.2,'gris');b.pernos(14.5,6.2,10,.6);}});
 if(rap){b.en([0,13.3,0],'x',()=>0);b.caja([7.4,13.3,0],2.4,2,2.6,.5,'acero');b.caja([-7.4,13.3,0],2.4,2.6,2,.4,'acero');b.camino([[-2.2,16,0],[-2.2,18,0],[2.2,18,0],[2.2,16,0]],.5,'acero');}
 if(!/^No/.test(s.dp||'')){b.camino([[0,-3,5.2],[0,-3,7],[-1.6,-1,7.4],[-1.6,3,7.4]],.38,'cobre');b.camino([[0,8.6,5.2],[0,8.6,7],[1.6,7.4,7.4],[1.6,6,7.4]],.38,'cobre');b.en([0,4.4,0],'z',()=>b.torno([[6,0],[6,3],[6.5,3.3],[8.4,3.3],[8.8,3],[8.8,2.8]],'inox'));b.disco([0,4.4,8.45],2.9,'dial');}
 [-1,1].forEach(q=>b.camino([[4*q,-8,2.6],[4.6*q,-15,3]],.55,'gris'));[-1,1].forEach(q=>b.camino([[4*q,-8,-2.6],[4.6*q,-15,-3]],.55,'gris'));}
function filtroSep(b,s){const ver=/Depur|Multi/.test(s.tipo||'');[-1,1].forEach(q=>{brida(b,q<0?-9:7.4,q<0?-7.4:9,6.4,-q);});
 if(ver){b.torno([[-7.5,3.3],[7.5,3.3]],'gris');b.en([0,0,0],'y',()=>{b.torno([[-11.6,0],[-11.4,2.8],[-10,4.8],[-8,5.6],[13,5.6],[15,4.8],[16.4,2.8],[16.6,0]],'gris');[-7.8,12.8].forEach(x=>b.torno([[x-.3,5.5],[x,5.85],[x+.3,5.5]],'cordon'));b.cil(16.4,18.4,1.4,'acero');b.cil(-14,-11.4,1.1,'acero');b.torno([[-16,4.6],[-16,5.3],[-9,5.7],[-9,5.4]],'grafito');});}
 else{b.torno([[-7.5,3.3],[-5.8,3.3],[-5.8,0]],'gris');b.torno([[5.8,0],[5.8,3.3],[7.5,3.3]],'gris');b.en([0,3.4,0],'x',()=>{b.torno([[-13.2,0],[-13,2.6],[-11.6,4.8],[-10,5.5],[10,5.5]],'gris');b.torno([[9.6,5.5],[9.6,6.7],[12.4,6.7],[12.8,6.3],[12.8,0]],'azul');[-9.8,0].forEach(x=>b.torno([[x-.25,5.4],[x,5.75],[x+.25,5.4]],'cordon'));});b.caja([10.8,8.6,0],1.4,3,2,.4,'acero');b.en([-2.6,-5.4,0],'x',()=>b.torno([[-7,0],[-6.8,1.8],[-6,2.8],[4,2.8],[4.8,1.8],[5,0]],'gris'));[-6,1].forEach(x=>b.en([x,-3.4,0],'y',()=>b.cil(-1,2,1.1,'gris')));[-8,8].forEach(x=>{b.caja([x,-8.2,0],1.2,12,7.6,.2,'grafito');b.caja([x,-14.2,0],2.8,.7,9,.2,'grafito');});}
 const z=ver?5.9:3.2,y=ver?-3:-5.4,x=ver?0:-2.6;b.en([x,y-2.4,z],'y',()=>{b.cil(0,4.8,.55,'vidrio');b.tuerca(-.8,.2,.9,'laton');b.tuerca(4.6,5.6,.9,'laton');});b.camino([[x+2,ver?-13.6:-8.2,0],[x+2,ver?-15:-9.6,0]],.6,'acero');b.caja([x+2,ver?-15.6:-10.6,0],2.2,2,2.2,.4,'laton');}
function cilindro(b,x,z,y0,m,r,h){b.en([x,y0,z],'y',()=>{b.torno([[0,0],[0,r*.86],[.03,r],[h*.82,r],[h*.88,r*.92],[h*.94,r*.62],[h*.97,r*.34],[h,r*.3],[h,0]],m);b.cil(h,h+.09,r*.24,'laton',.01);b.en([h+.05,0,0],'z',()=>b.cil(-r*.2,r*.6,r*.14,'laton',.005));b.cil(h+.08,h+.13,r*.42,'grafito',.01);});}
function manifold(b,o2,nn){const r=.115,h=1.4,n=nn||4,y=-1.62;[-1,1].forEach(s=>{for(let i=0;i<n;i++){const x=s*(.32+i*.27);cilindro(b,x,0,y,o2?'blanco':'gris',r,h);b.camino([[x,y+h+.05,.07],[x,y+h+.16,.14],[x-s*.02,-.03,.08],[x,0,0]],.011,'cobre');b.en([x,0,0],'y',()=>b.cil(-.03,.03,.03,'laton',.004));}const L=.32+(n-1)*.27+.08;b.en([0,0,0],s>0?'x':'-x',()=>{b.cil(.14,L,.02,'cobre',.004);b.cil(L-.01,L+.03,.03,'laton',.004);});b.caja([s*(.32+(n-1)*.135),-.75,-.13],(n-1)*.27+.3,.05,.03,.01,'grafito');b.caja([s*(.32+(n-1)*.135),-.75,.125],(n-1)*.27+.3,.02,.008,.004,'acero');});
 b.caja([0,.05,0],.3,.42,.16,.03,'blanco');b.placa([0,.13,.082],[0,0,1],[0,1,0],.14,.1,o2?'O2':'GAS');[-1,1].forEach(s=>{b.en([s*.075,-.03,.08],'z',()=>b.cil(0,.02,.05,'inox',.004));b.disco([s*.075,-.03,.102],.044,'dial');});b.caja([0,-1.66,0],2*(.32+(n-1)*.27)+.3,.06,.5,.01,'gris');}
function criogenico(b,o2){const y=-.75;b.en([0,0,0],'y',()=>{b.torno([[y,0],[y+.02,.45],[y+.14,.72],[y+.3,.8],[3.2,.8],[3.38,.72],[3.5,.45],[3.54,0]],'blanco');[.2,1.6,3.1].forEach(x=>b.torno([[x-.02,.79],[x,.812],[x+.02,.79]],'blanco'));b.cil(3.5,3.66,.07,'acero',.01);b.torno([[1.1,.802],[1.1,.806],[1.24,.806],[1.24,.802]],o2?'verde':'azul');});for(let i=0;i<3;i++){const a=i*2.094+.5;b.camino([[Math.cos(a)*.66,y+.3,Math.sin(a)*.66],[Math.cos(a)*.74,y-.42,Math.sin(a)*.74]],.05,'gris');b.caja([Math.cos(a)*.74,y-.44,Math.sin(a)*.74],.24,.04,.24,.01,'gris');}
 [1,-1].forEach(s=>b.placa([0,2.4,.808*s],[0,0,s],[0,1,0],.62,.42,o2?'O2':'GAS'));b.caja([0,.2,.86],.5,.62,.16,.03,'gris');b.en([0,.3,.94],'z',()=>b.cil(0,.03,.1,'inox',.005));b.disco([0,.3,.975],.088,'dial');b.caja([-.12,.04,.96],.1,.1,.05,.02,'laton');b.caja([.12,.04,.96],.1,.1,.05,.02,'laton');
 for(let i=0;i<4;i++){const x=1.35+(i%2)*.42,z=i>1?.24:-.24;b.en([x,-1.05,z],'y',()=>b.cil(0,2.5,.03,'alum',.005));for(let k=0;k<8;k++){const a=k*Math.PI/4;b.caja([x+Math.cos(a)*.085,.2,z+Math.sin(a)*.085],Math.abs(Math.cos(a))*.13+.008,2.2,Math.abs(Math.sin(a))*.13+.008,.003,'alum');}}b.camino([[.7,-.5,0],[1.1,-.5,0],[1.35,-.7,-.24],[1.35,-.95,-.24]],.03,'cobre');[[1.35,1.4],[1.77,-.98]].forEach(([x,y])=>b.camino([[x,y,-.24],[x,y+.06*Math.sign(y),0],[x,y,.24]],.03,'cobre'));}
function tanqueV(b,L,fal){const h=L/2,q=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;q.push([-h-.5*Math.cos(a),Math.sin(a)]);}for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;q.push([h+.5*Math.sin(a),Math.cos(a)]);}b.en([0,0,0],'y',()=>{b.torno(q,'blanco');[-h,0,h].forEach(x=>b.torno([[x-.022,.99],[x-.01,1.012],[x+.01,1.012],[x+.022,.99]],'blanco'));b.torno([[h+.47,.3],[h+.74,.3],[h+.8,.24],[h+.84,0]],'blanco');b.torno([[-h-1,.92],[-h-1,1],[-h,1.005]],'gris');b.torno([[-h-1,0],[-h-1,1.12],[-h-.94,1.12],[-h-.94,.9]],'gris');});for(const s of[1,-1])b.placa([0,h*.4,1.006*s],[0,0,s],[0,1,0],.7,.4,'GLP');}
/* toma y equipo de consumo sin equipo asignado */
function tomaPared(b,g){b.caja([1.2,0,0],2.4,15,12,.9,'blanco');b.caja([2.5,0,0],.6,13,10,.5,'inox');b.en([2.7,-1.4,0],'x',()=>{b.torno([[0,3.9],[.8,3.9],[1.2,3.5],[1.2,2.3],[.5,2.2],[.5,0]],'blanco');b.cil(.5,1.7,.9,'laton');});b.placa([2.86,4.4,0],[1,0,0],[0,1,0],6.6,2.8,g);b.tuerca(-3,0,4,'laton');}
function salida(b){b.tuerca(-8,-5,4.3,'laton');b.torno([[-5.2,3.4],[-4,4.4],[-1.4,4.4],[-.4,3.4]],'laton');b.en([-2.7,0,0],'y',()=>{b.cil(3.8,6,1.3,'laton');});palancaChica(b,-2.7,6.2);b.tuerca(-.6,2,4,'laton');b.rosca(2,4.4,3.2,'laton',.6);b.tuerca(3.6,7.4,4.2,'rojo');b.torno([[7.3,3.4],[8.4,2.6],[8.6,0]],'rojo');}
const palancaChica=(b,x,y)=>{b.en([x,y,0],'y',()=>b.tuerca(0,.8,.9,'acero'));b.caja([x+2.4,y+.2,0],7,.7,2,.3,'amar');};
function cajaZona(b,ab,gas){b.caja([0,1.5,-3.6],21,17,1,.3,'acero');[[0,10,20.6,.8],[0,-7,20.6,.8]].forEach(q=>b.caja([q[0],q[1],-1],q[2],q[3],6,.2,'acero'));[-10.2,10.2].forEach(x=>b.caja([x,1.5,-1],.8,17,6,.2,'acero'));valvula(b,'Bola',ab,'','cobre');b.placa([0,-4.7,-3.05],[0,0,1],[0,1,0],12,2.6,gas);b.disco([6,6.4,-2.9],1.9,'dial');}
function alarma(b){sensorBase(b);b.caja([0,17.4,0],12,14,5,.8,'blanco');b.caja([0,17.4,2.5],10.8,12.6,.4,.3,'grafito');b.placa([0,20.6,2.74],[0,0,1],[0,1,0],8.4,3.6,'alarma');[-3,0,3].forEach((x,i)=>b.en([x,16.6,2.6],'z',()=>b.cil(0,.5,.9,['verde','amar','rojo'][i])));b.en([0,13.2,2.6],'z',()=>{b.cil(0,.4,1.5,'gris');});}
const sensorBase=b=>b.en([0,0,0],'y',()=>{b.cil(2.2,4.4,2.2,'acero');b.tuerca(4.3,6.4,2.4,'inox');b.cil(6.3,10.6,1.35,'inox');});
/* tanque: cuerpo rolado, cabezales 2:1, cordones de soldadura, silletas, domo de válvulas (unidad = radio) */
function tanque(b,L,sil,lab){const h=L/2,q=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;q.push([-h-.5*Math.cos(a),Math.sin(a)]);}for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;q.push([h+.5*Math.sin(a),Math.cos(a)]);}
 b.torno(q,'blanco',0);[-h,-h/3,h/3,h].forEach(x=>b.torno([[x-.022,.99],[x-.01,1.012],[x+.01,1.012],[x+.022,.99]],'blanco'));
 [-1,1].forEach(s=>{const x=s*h*.62;b.torno([[x-.16,.99],[x-.16,1.02],[x+.16,1.02],[x+.16,.99]],'gris');b.caja([x,-1-sil/2+.12,0],.13,sil+.35,1.45,.03,'gris');[-.5,0,.5].forEach(z=>b.caja([x,-1-sil/2+.1,z],.42,sil+.3,.06,.02,'gris'));b.caja([x,-1-sil,0],.62,.09,1.75,.03,'gris');});
 b.en([0,0,0],'y',()=>{b.torno([[.95,.34],[1.24,.34],[1.24,.37],[1.28,.37],[1.36,.33],[1.4,0]],'blanco');b.torno([[.97,.4],[1.03,.4],[1.03,.34]],'blanco');});
 [h*.55,-h*.55].forEach((x,i)=>b.en([x,0,0],'y',()=>{b.cil(.95,1.1,.1,'acero',.01);b.cil(1.08,1.13,.17,'acero',.01);b.cil(1.12,1.3,.06,i?'laton':'rojo',.01);}));
 for(const s of[1,-1]){b.placa([-h*.36*s,.34,1.0*s],V3.norm([0,.34,.94*s]),V3.norm([0,.94,-.34*s]),.8,.42,lab||'GLP');}}
/* ───────── 3d · Equipos de consumo (modelos en v167_equipos3d.js) ───────── */
const EQP=root.ISO_EQUIPOS,FUEGO=new Map();
/* vaporizador: medidas en metros según su tipo y capacidad (v167) */
const vapor=s=>{if(!EQP||!EQP.vap)return null;const m=EQP.vap.medidas(s);return{m,k:[m.t,m.W,m.D,m.H].join('|')};};
/* base de concreto bajo un equipo (metros): x, z = medidas en planta; y0 = piso, y1 = base del equipo */
const placaBase=(b,x,z,y0,y1)=>{if(y1-y0>.01)b.caja([0,(y0+y1)/2,0],x,y1-y0,z,.015,EQP&&EQP.vap?EQP.vap.concreto:'piedra');};
/* dónde queda la base de un equipo respecto a su nodo; lo resuelve v190 según el piso. Fuera de Isoflux no hay ajuste */
const apoyo=n=>root.APOYO?root.APOYO.de(n):null;
const PARED=/^Toma de (O₂|O2|aire medicinal)/i;
/* medidas y modelo del equipo de una ficha; null si es una toma de pared o no hay equipo */
function equipo(e,hn){e=e||{};const nm=e.nombre||'Ninguno';if(!EQP||nm=='Ninguno'||PARED.test(nm))return null;const t=EQP.tipo(nm);if(!t)return null;let d=[.55,.55,.55,.15];try{const Q=root.EQD||EQP.medidas;d=Q[nm]||Q.Ninguno||d;}catch(_){}
 const W=+e.an>0?+e.an:d[0],D=+e.fo>0?+e.fo:d[1],H=+e.al>0?+e.al:d[2],h=hn!=null?hn:Math.min(d[3],H*.5),k='EQ|'+[t,W,D,H,h,EQP.clave(e),t=='freid'?nm:''].join('|');
 return{k,t,W,D,H,h,f:b=>{FUEGO.set(k,EQP.construir(b,nm,W,D,H,h,e));}};}
/* racor de entrada: tuerca y niple entre la tubería y el equipo (r en metros) */
const racor=(b,r)=>{b.tuerca(-.012-r*.9,-.004,r*1.7,'laton');b.cil(-.01,.045,r*1.15,'laton',r*.1);};
/* ───────── 4 · Motor ───────── */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec4 m;layout(location=4)in vec2 t;
uniform mat3 F,G,LB;uniform vec3 ax;uniform vec4 T;uniform float R;uniform vec4 SA;uniform bool sh,tb;uniform vec2 Z;
out vec3 vN,vC,vP,vS;out vec4 vM;out vec2 vT;
void main(){vec3 q=p*ax,g=G*q;vN=G*(n/ax);vC=c*c*2.5;vM=m;vT=t;vP=tb?q:p;
 vec3 l=LB*(g+(sh?vec3(0):normalize(vN)*R*.012));vS=vec3(SA.xy+SA.z*(l.xy/R*.5+.5),.5-l.z/R*.48);
 if(sh){gl_Position=vec4(vS.xy*2.-1.,vS.z*2.-1.,1);return;}
 vec3 v=F*q;gl_Position=vec4(T.xy+v.xy*T.zw,-(Z.x+v.z*Z.y),1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 vN,vC,vP,vS;in vec4 vM;in vec2 vT;uniform sampler2D tex,sm;uniform vec3 V;uniform vec4 SA;uniform bool sh;uniform float grano,on;out vec4 o;
const vec3 K=vec3(-.4663,.7382,.4873);
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cel(vec3 x){vec3 i=floor(x),f=fract(x);float d=9.,k=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c),q=g+vec3(h3(i+g),h3(i+g+7.),h3(i+g+13.))-f;float e=dot(q,q);if(e<d){d=e;k=h3(i+g+31.);}}return k;}
float caja(vec3 d,vec3 c,float a,float s){return smoothstep(cos(a+s),cos(max(a-s,0.)),dot(d,c));}
vec3 env(vec3 d,float r){float s=.05+r*.95;float y=d.y;vec3 e=mix(vec3(.15,.16,.18),vec3(.20,.23,.28),smoothstep(-.25-s*.6,.35+s*.6,y));e+=vec3(.16,.19,.24)*smoothstep(.1-s,.9,y);
 float w=1./(1.+r*1.8);e+=vec3(2.9,2.8,2.6)*w*caja(d,K,.42,s*.55);e+=vec3(1.15,1.28,1.5)*w*caja(d,normalize(vec3(.86,.22,.46)),.30,s*.5);e+=vec3(.9,.95,1.)*w*caja(d,normalize(vec3(.15,.55,-.82)),.4,s*.5);e+=vec3(1.5,1.55,1.6)*w*caja(d,normalize(vec3(-.42,-.58,.70)),.2,s*.5);e+=vec3(.16,.13,.10)*caja(d,normalize(vec3(-.2,-.9,.3)),.5,s*.6);return e;}
float sombra(){vec2 px=vec2(1./4096.);float a=0.;vec2 lo=SA.xy+px*2.,hi=SA.xy+SA.z-px*2.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 q=clamp(vS.xy+vec2(i,j)*px*1.15,lo,hi);a+=step(vS.z-.0035,texture(sm,q).r);}return a/25.;}
void main(){if(sh){o=vec4(1);return;}
 vec3 N=normalize(vN),al=vC;float me=vM.x,ro=vM.y,ao=vM.w;
 if(grano>0.&&vM.z>0.&&vT.x<0.){float g=grano*vM.z,f=2.6;vec3 q=vP*f;float a=ns(q),e=.09;N=normalize(N+g*.55*vec3(a-ns(q+vec3(e,0,0)),a-ns(q+vec3(0,e,0)),a-ns(q+vec3(0,0,e)))/e*.22);ro=clamp(ro+(ns(vP*1.1)-.5)*.16*step(.04,vM.z),.05,1.);}
 if(grano>0.&&vM.z<0.){float k=cel(vP*1.05);al*=1.+(k-.5)*.34*grano;ro+=(k-.5)*.16*grano;}
 if(vT.x>=0.){vec4 t=texture(tex,vT);al=pow(t.rgb,vec3(2.2));}
 if(dot(N,V)<.02)N=normalize(N+V*(.02-dot(N,V)));
 float nv=max(dot(N,V),.02),nl=max(dot(N,K),0.),lej=on>0.?smoothstep(9.5,13.5,abs(vP.x)):1.,s=lej<1.?mix(sombra(),1.,lej):1.;ao=mix(ao,1.,lej);vec3 R=reflect(-V,N),H=normalize(K+V);
 vec3 F0=mix(vec3(.045),al,me),Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 float a=ro*ro+.002,nh=max(dot(N,H),0.),D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)),G=.25/mix(nl*nv+.05,1.,a);
 vec3 irr=mix(vec3(.13,.13,.14),vec3(.50,.55,.62),N.y*.5+.5)+vec3(.13,.15,.18)*max(dot(N,V),0.)+vec3(.30,.34,.40)*max(dot(N,normalize(vec3(.86,.22,.46))),0.);
 float so=clamp(pow(nv+ao,exp2(-6.*ro))-1.+ao,0.,1.);so=min(so,mix(.45,1.,s));
 vec3 c=(1.-me)*(1.-Fr)*al*(irr*ao+vec3(1.32,1.25,1.16)*nl*s)+env(R,ro)*Fr*so*(me>.5?1.12:1.)+vec3(2.2,2.1,1.95)*min(D*G,6.)*F0*nl*s*.5;
 if(al.r>1.)c=vec3(1.25,.26,.03)*(.75+.25*ns(vP*9.)); /* cerámica o carga al rojo */
 c*=.98;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}`;
const K=[-.4663,.7382,.4873]; /* dirección de la luz principal, la misma del sombreador */
let gl=null,glc=null,PG=null,U={},depth=null,fbo=null;const MODS=new Map();
/* si la tarjeta gráfica se queda sin memoria o el navegador la reinicia, se vuelve a intentar solo, con menos exigencia cada vez */
let FALLOS=0,SOM=4096,tRe=0;let MOTIVO='',TARJETA='';
function perdida(m){gl=false;glc=null;MODS.clear();FINAS.clear();BYT=0;SOMB='';firma='';FALLOS++;MOTIVO=m;SOM=FALLOS>1?1024:2048;clearTimeout(tRe);if(FALLOS<=6)tRe=setTimeout(reintentar,[0,700,2500,8000,20000,45000,90000][FALLOS]);try{root.draw&&root.draw();}catch(_){}}
function reintentar(){gl=null;glc=null;MODS.clear();FINAS.clear();BYT=0;SOMB='';firma='';try{root.draw&&root.draw();}catch(_){}}
function iniciar(){if(gl!==null)return!!gl;try{calcos();glc=glc||document.createElement('canvas');glc.width=glc.height=1024;const nota=e=>{MOTIVO=e.statusMessage||'el navegador no entregó la tarjeta gráfica';};glc.addEventListener('webglcontextcreationerror',nota);gl=glc.getContext('webgl2',{antialias:FALLOS<2,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl){gl=false;MOTIVO=MOTIVO||'este navegador no tiene WebGL 2 activo';if(FALLOS)perdida(MOTIVO);return false;}try{const x=gl.getExtension('WEBGL_debug_renderer_info');TARJETA=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'';}catch(e){}
  const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s.replace('1./4096.','1./'+SOM+'.'));gl.compileShader(o);if(!gl.isContextLost()&&!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};PG=gl.createProgram();gl.attachShader(PG,S(gl.VERTEX_SHADER,VS));gl.attachShader(PG,S(gl.FRAGMENT_SHADER,FS));gl.linkProgram(PG);if(!gl.getProgramParameter(PG,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(PG));gl.useProgram(PG);
  ['F','G','LB','ax','T','R','SA','sh','tex','sm','V','grano','on','tb','Z'].forEach(k=>U[k]=gl.getUniformLocation(PG,k));
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,hojaC);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
  depth=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depth);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SOM,SOM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);['MIN_FILTER','MAG_FILTER'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.NEAREST));['WRAP_S','WRAP_T'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.CLAMP_TO_EDGE));
  fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.uniform1i(U.tex,0);gl.uniform1i(U.sm,1);gl.uniform1f(U.grano,1);gl.uniform1f(U.on,1);gl.enable(gl.DEPTH_TEST);
  const lz=K,la=V3.norm(V3.cross([0,1,0],lz)),lb=V3.cross(lz,la);gl.uniformMatrix3fv(U.LB,false,[la[0],lb[0],lz[0],la[1],lb[1],lz[1],la[2],lb[2],lz[2]]);
  glc.addEventListener('webglcontextlost',function(){if(this===glc)perdida('la tarjeta gráfica se reinició o se quedó sin memoria');});return true;}catch(e){API.error=MOTIVO=e.message;gl=false;return false;}}
/* cada malla se guarda compacta (28 bytes por vértice). Primero se arma la liviana; la fina se prepara por partes, sin congelar la pantalla,
   solo para las piezas que se ven grandes. La memoria de la tarjeta gráfica tiene tope: sale lo que hace más tiempo no se usa */
const TOPE=170*1048576;let BYT=0,CUA=0,FINAS=new Map(),ticF=0;
function subir(b){const n=b.v.length,buf=new ArrayBuffer(n*28),F=new Float32Array(buf),I=new Int8Array(buf),S=new Int16Array(buf),B8=new Uint8Array(buf),s1=x=>Math.max(-127,Math.min(127,Math.round(x*127)));let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],R=0;
 b.v.forEach((q,i)=>{const o=i*28,w=i*7;for(let j=0;j<3;j++){F[w+j]=q[j];mn[j]=Math.min(mn[j],q[j]);mx[j]=Math.max(mx[j],q[j]);I[o+12+j]=s1(q[3+j]);B8[o+16+j]=Math.max(0,Math.min(255,Math.round(Math.sqrt(q[6+j]/2.5)*255)));}for(let j=0;j<4;j++)I[o+20+j]=s1(q[9+j]);S[w*2+12]=q[13]<0?-32767:Math.round(q[13]*32767);S[w*2+13]=q[14]<0?-32767:Math.round(q[14]*32767);R=Math.max(R,Math.hypot(q[0],q[1],q[2]));});
 const ix=n<65536?new Uint16Array(b.idx):new Uint32Array(b.idx),m={n:b.idx.length,t:n<65536?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,vao:gl.createVertexArray(),mn,mx,R,by:buf.byteLength+ix.byteLength,uso:CUA};
 gl.bindVertexArray(m.vao);m.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,false,0],[1,3,gl.BYTE,true,12],[2,3,gl.UNSIGNED_BYTE,true,16],[3,4,gl.BYTE,true,20],[4,2,gl.SHORT,true,24]].forEach(([l,s,ty,no,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,ty,no,28,o);});gl.bindVertexArray(null);BYT+=m.by;return m;}
function armar(k,f,liso,bajo){const b0=BAJO;BAJO=bajo;try{const b=Malla();f(b);if(!liso)hornear(b);const m=subir(b);MODS.set(k,m);return m;}finally{BAJO=b0;}}
/* kk = píxeles por unidad de la pieza; sin él (iconos y piezas sueltas) siempre la fina */
function malla(k,f,liso,kk){if(kk!=null){const kl=k+'~',l=MODS.get(kl)||armar(kl,f,liso,true);l.uso=CUA;if(l.R*kk<34)return l;const a=MODS.get(k);if(a){a.uso=CUA;return a;}if(!YA&&!liso){if(BYT<TOPE)FINAS.set(k,[f,liso]);return l;}if(BYT>TOPE*1.3)return l;}
 let m=MODS.get(k);if(!m)m=armar(k,f,liso,false);m.uso=CUA;return m;}
let YA=false;
function refinar(){if(ticF||!FINAS.size)return;let t0=performance.now();const paso=()=>{ticF=0;if(!gl||!FINAS.size)return;if(performance.now()-gesto<250){ticF=setTimeout(paso,260);return;}const t=performance.now();for(const[k,[f,l]]of FINAS){FINAS.delete(k);if(!MODS.has(k))try{armar(k,f,l,false);}catch(e){API.error=e.message;}if(performance.now()-t>24)break;}
  if(!FINAS.size||performance.now()-t0>900){t0=performance.now();try{root.draw&&root.draw();}catch(e){}}if(FINAS.size)ticF=setTimeout(paso,12);};ticF=setTimeout(paso,40);}
function limpiar(){CUA++;if(BYT<TOPE&&MODS.size<2500)return;const L=[...MODS].filter(([,m])=>m.uso<CUA-2).sort((a,b)=>a[1].uso-b[1].uso);for(const[k,q]of L){if(BYT<TOPE*.7&&MODS.size<1800)break;gl.deleteVertexArray(q.vao);gl.deleteBuffer(q.vb);gl.deleteBuffer(q.ib);BYT-=q.by;MODS.delete(k);}}
/* cámara a partir de la matriz de Isoflux (PM) */
function camara(m){const r=V3.norm([m[0],m[2],m[4]]),up=[-m[1],-m[3],-m[5]],v=V3.norm(V3.cross([m[0],m[2],m[4]],up)),h=V3.norm(V3.cross(r,[0,1,0]));return{r0:[m[0],m[2],m[4]],up,v,r,h,V:[V3.dot(r,v),v[1],V3.dot(h,v)],k:m.map(x=>x.toFixed(4)).join()};}
/* lista de piezas {k,f,u,up,w,kk,ax} → cada una recibe su recorte en el atlas */
let firma='',SOMB='',MINI=false;
function medir(o,C,kk){const m=o.m=malla(o.k,o.f,0,kk);let a=1e9,b=-1e9,c=1e9,d=-1e9,R=0;for(let i=0;i<8;i++){const q=[(i&1?m.mx:m.mn)[0]*o.ax,(i&2?m.mx:m.mn)[1],(i&4?m.mx:m.mn)[2]],W=[0,1,2].map(j=>o.u[j]*q[0]+o.up[j]*q[1]+o.w[j]*q[2]),x=V3.dot(C.r0,W)*o.kk,y=-V3.dot(C.up,W)*o.kk;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);R=Math.max(R,Math.hypot(...q));}o.R=R;o.x0=a-2;o.y0=c-2;o.w0=b-a+4;o.h0=d-c+4;}
function pintar(L,C){if(!L.length)return;limpiar(L);L.forEach(o=>medir(o,C));
 let q=API.ss,A=2048,ok=false;const ord=L.slice().sort((a,b)=>b.h0-a.h0);for(let it=0;it<30&&!ok;it++){let x=0,y=0,h=0;ok=true;for(const o of ord){const w=Math.ceil(o.w0*q)+2,H=Math.ceil(o.h0*q)+2;if(w>A||H>A){ok=false;break;}if(x+w>A){x=0;y+=h;h=0;}if(y+H>A){ok=false;break;}o.sx=x;o.sy=y;o.sw=w;o.sh=H;x+=w;h=Math.max(h,H);}if(!ok){if(A<4096)A=4096;else q*=.8;}}
 const f=C.k+q+A+L.map(o=>[o.k,o.kk.toFixed(2),o.ax.toFixed(2),o.u.map(x=>x.toFixed(3)),o.up.map(x=>x.toFixed(3)),o.sx,o.sy]).join(';');L.forEach(o=>o.q=q);if(f===firma)return;firma=f;API.cuadros++;
 if(glc.width!=A){glc.width=glc.height=A;}gl.useProgram(PG);const g=MINI?8:Math.ceil(Math.sqrt(L.length)),z=1/g,rec=(a,b)=>{if(MINI){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,a,b,b);}else gl.disable(gl.SCISSOR_TEST);};gl.uniform3fv(U.V,C.V);gl.uniform1i(U.tb,0);gl.uniform1f(U.on,1);gl.uniform1f(U.grano,1);SOMB='';
 const pone=(o,i)=>{const D=[o.u,o.up,o.w];gl.uniformMatrix3fv(U.F,false,D.flatMap(d=>[V3.dot(C.r0,d),V3.dot(C.up,d),V3.dot(C.v,d)]));gl.uniformMatrix3fv(U.G,false,D.flatMap(d=>[V3.dot(C.r,d),d[1],V3.dot(C.h,d)]));gl.uniform3f(U.ax,o.ax,1,1);gl.uniform1f(U.R,o.R);gl.uniform2f(U.Z,0,.48/o.R);gl.uniform4f(U.SA,(i%g)*z,Math.floor(i/g)*z,z,0);gl.bindVertexArray(o.m.vao);};
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,SOM,SOM);gl.clearDepth(1);rec(0,SOM>>3);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,1);L.forEach((o,i)=>{pone(o,i);gl.drawElements(gl.TRIANGLES,o.m.n,o.m.t,0);});
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depth);gl.viewport(0,0,A,A);gl.clearColor(0,0,0,0);rec(A-256,256);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,0);
 L.forEach((o,i)=>{pone(o,i);const cx=o.sx+1-o.x0*q,cy=o.sy+1-o.y0*q,s=o.kk*q*2/A;gl.uniform4f(U.T,cx*2/A-1,1-cy*2/A,s,s);gl.drawElements(gl.TRIANGLES,o.m.n,o.m.t,0);});gl.bindVertexArray(null);}
/* escena completa: todas las piezas y tuberías en una sola imagen con profundidad real; lo que está delante tapa a lo que está detrás desde cualquier ángulo.
   L piezas · T tramos y juntas · z = profundidad en píxeles · q = píxeles de la imagen por píxel del lienzo */
function escena(L,T,C,W,H,q){limpiar(L);q=Math.min(q,4096/Math.max(W,H));const w=Math.max(1,Math.round(W*q)),h=Math.max(1,Math.round(H*q));if(glc.width!=w||glc.height!=h){glc.width=w;glc.height=h;}firma='';
 let z0=1e9,z1=-1e9;const all=[];L.forEach(o=>{o.ve=0;o.mal=0;const c=o.k[0]=='F'?12*o.kk:o.eq||o.k[0]=='T'||o.k.startsWith('flex')?1e9:30*Math.max(1,o.ax)*o.kk;if(o.x+c<0||o.x-c>W||o.y+c<0||o.y-c>H){o.m=null;o.R=o.x0=o.y0=o.w0=o.h0=0;return;}try{medir(o,C,o.kk);}catch(e){o.mal=1;o.m=null;API.error=e.message;return;}const r=o.R*o.kk;if(o.x+o.x0>W||o.x+o.x0+o.w0<0||o.y+o.y0>H||o.y+o.y0+o.h0<0)return;o.ve=1;all.push(o);z0=Math.min(z0,o.z-r);z1=Math.max(z1,o.z+r);});
 T.forEach(o=>{const l=o.esf?0:o.ax*o.kk,ex=V3.dot(C.r0,o.u)*l,ey=-V3.dot(C.up,o.u)*l,c=(o.ap||1.2)*o.kk;if(Math.max(o.x,o.x+ex)+c<0||Math.min(o.x,o.x+ex)-c>W||Math.max(o.y,o.y+ey)+c<0||Math.min(o.y,o.y+ey)-c>H)return;try{o.m=malla(o.k,o.f,!o.ap,o.kk*(o.ap?1:7));}catch(e){API.error=e.message;return;}const v=o.esf?0:V3.dot(C.v,o.u)*o.ax*o.kk,g=o.kk*(o.ap||1);all.push(o);z0=Math.min(z0,o.z-g,o.z+v-g);z1=Math.max(z1,o.z+g,o.z+v+g);});
 gl.useProgram(PG);gl.uniform3fv(U.V,C.V);const zm=(z0+z1)/2,zk=1.96/Math.max(1,z1-z0);
 /* sombras propias: las piezas que se ven a buen tamaño; se reutilizan mientras no cambie el ángulo */
 const G=L.filter(o=>o.ve&&Math.max(o.w0,o.h0)>26).sort((a,b)=>b.h0-a.h0).slice(0,100),g=Math.max(1,Math.ceil(Math.sqrt(G.length))),z=1/g;L.forEach(o=>{o.si=-1;});G.forEach((o,i)=>{o.si=i;});
 const pone=o=>{const D=[o.u,o.up,o.w];gl.uniformMatrix3fv(U.F,false,D.flatMap(d=>[V3.dot(C.r0,d),V3.dot(C.up,d),V3.dot(C.v,d)]));gl.uniformMatrix3fv(U.G,false,D.flatMap(d=>[V3.dot(C.r,d),d[1],V3.dot(C.h,d)]));gl.uniform3f(U.ax,o.ax,1,1);gl.uniform1f(U.R,o.R||1);if(o.si>=0)gl.uniform4f(U.SA,(o.si%g)*z,Math.floor(o.si/g)*z,z,0);gl.bindVertexArray(o.m.vao);};
 gl.disable(gl.SCISSOR_TEST);gl.uniform1i(U.tb,0);
 const f=C.k+G.map(o=>o.k+o.ax.toFixed(2)+o.u.map(x=>x.toFixed(2))+o.up.map(x=>x.toFixed(2))).join(';');
 if(f!==SOMB&&G.length){SOMB=f;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,SOM,SOM);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,1);G.forEach(o=>{pone(o);gl.drawElements(gl.TRIANGLES,o.m.n,o.m.t,0);});gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depth);}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,0);let tb=0;
 all.forEach(o=>{pone(o);const t=o.tb?1:0;if(t!=tb){tb=t;gl.uniform1i(U.tb,t);}gl.uniform1f(U.on,o.si>=0?1:0);gl.uniform1f(U.grano,o.kk>1.6?1:0);gl.uniform2f(U.Z,(o.z-zm)*zk,o.kk*zk);gl.uniform4f(U.T,o.x*2/W-1,1-o.y*2/H,o.kk*2/W,o.kk*2/H);gl.drawElements(gl.TRIANGLES,o.m.n,o.m.t,0);});gl.bindVertexArray(null);API.cuadros++;}
const pegar=(c,o,x,y)=>{c.imageSmoothingQuality='high';c.drawImage(glc,o.sx,o.sy,o.sw,o.sh,x+o.x0-1/o.q,y+o.y0-1/o.q,o.sw/o.q,o.sh/o.q);};
/* material de cada tubería */
const lin=h=>{const v=parseInt(h.slice(1),16);return[v>>16&255,v>>8&255,v&255].map(x=>Math.pow(x/255,2.2));};
const TUB={'Acero al carbón':[[.17,.185,.21],1,.40],'Acero galvanizado':[[.56,.60,.64],1,.27],'Acero inoxidable':[[.74,.74,.74],1,.18],'Cobre rígido':[[.90,.37,.18],1,.22],'Cobre flexible':[[.92,.42,.23],1,.28],'Polietileno':[[.80,.55,.02],0,.40],'PE-AL-PE':[[.22,.50,.78],0,.30]};
const GR=m=>/galv/.test(m)?-.4:/carb/.test(m)?.12:0;
/* rótulo impreso en el tubo, con el material y el diámetro del propio plano */
function rotulo(c,A,B,w,p){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=p.mat||'',t=m.toUpperCase()+'  Ø'+p.dia+'"  '+gasN().toUpperCase();c.save();c.setLineDash([]);c.font='600 '+(w*.27).toFixed(1)+'px Arial';if(l>c.measureText(t).width+w*5){let g=Math.atan2(B[1]-A[1],B[0]-A[0]);if(Math.cos(g)<-1e-6||(Math.abs(Math.cos(g))<1e-6&&Math.sin(g)>0))g+=Math.PI;c.globalAlpha=.62*Math.min(1,(w-9)/9);c.fillStyle=/carb/.test(m)?'#eef1f3':'#14181b';c.textAlign='center';c.textBaseline='middle';c.translate((A[0]+B[0])/2,(A[1]+B[1])/2);c.rotate(g);c.fillText(t,0,w*.1);}c.restore();}
/* el usuario puede volver al dibujo clásico desde Vista › Capas y apariencia; se recuerda en este navegador */
const guardado=()=>{try{return localStorage.getItem('isoflux_dibujo3d_v2')!=='0';}catch(e){return true;}};
const API=root.ISO_RENDER={SISTEMA,UNI,famDe,enEscala,unir,flexible,manifold,criogenico,tanqueV,version:'1.0',on:guardado(),ss:2,cuadros:0,error:null,MAT,modelo,camara,malla,pintar,pegar,iniciar,escena,TUB,regulador,valvula,medidor,manometro,accesorio,tanque,GR};
/* ───────── 5 · Pieza suelta e iconos de la paleta: la misma pieza 3D, con el material de tubería elegido para dibujar ───────── */
const FLEX=['Acero inoxidable corrugado','Acero inoxidable trenzado','Nitrilo (elastómero)','Flexo metálico (elastómero con forro metálico)','Alta presión (media y alta presión)','ACME (GLP líquido)','Manguera de caucho para gas','Tubing de cobre (flare)','Tubing de acero inoxidable'];
const CAMI=camara([Math.SQRT1_2,Math.SQRT1_2*.5774,0,-.8165,-Math.SQRT1_2,Math.SQRT1_2*.5774]);
/* diámetro y largo del tanque (m): los de la ficha; si faltan, los que da su capacidad. kg y lb son de GLP: 0,51 kg/L con llenado del 80 % */
const medTanque=(r,v)=>{let D=+r.diam||+v.D||0,L=+r.largo||+v.L||0;if(!(D>0&&L>0)){const g=+r.cap?r.cap*({L:.26417,'m³':264.17,kg:.6475,lb:.2937}[r.ucap]||1):+v.gal||0;if(g>0){D=Math.cbrt(4*g*.00378541/(3*Math.PI));L=3*D;}else{D=1.3;L=4;}}return[D,L];};
function piezaSola(t,sp,mat,o){o=o||{};sp=sp||{};let q=sisDe({mat,dia:o.dia||'1'});const p={mat,dia:o.dia||'1'},mt=matSolo(mat),fin=/^(tapon_|con_ciego|brida_ciega|consumo)/.test(t);
 if(t=='codo'||t=='te'||t=='tee_red'){const cr=t=='tee_red'?conSisT(sp.conx):'';if(cr)q=cr;const fm=t=='tee_red'?cuerpoDe(sp,'',famDe(mat,q)):famDe(mat,q),E=(t=='codo'?[[-1,0,0],[0,-1,0]]:[[-1,0,0],[1,0,0],[0,0,1]]).map((d,i)=>({d,l:2.3,r:t=='tee_red'&&i==2?.62:1,s:q,m:mat}));return{k:'S'+t+mat+q+fm,f:b=>{accesorio(b,E,fm,q);E.forEach(e=>b.en([0,0,0],e.d,()=>b.torno([[1.8,e.r],[5.6,e.r],[5.6,e.r*.82],[2,e.r*.82]],mt)));}};}
 if(t=='consumo'){const q=equipo(o.eq);if(q){const gx=(q.D+.06)/2;return{k:'S'+q.k,f:b=>{b.en([0,0,0],[0,0,1],()=>{b.en([-gx,0,0],'x',()=>q.f(b));});},giro:1};}}
 if(t=='tubo')return{k:'Stubo'+mat,f:b=>b.torno([[-7,.82],[-7,1],[7,1],[7,.82],[-7,.82]],mt)};
 if(t=='flexible'){const f=sp.tipo||FLEX[0];return{k:'Sfl'+f+mat,f:b=>{flexible(b,f,6.4,'Macho – Hembra',/Tubing/.test(f)?0:.9);b.torno([[-9,1],[-6.3,1]],mt);b.torno([[6.3,1],[9,1]],mt);}};}
 if(t=='tanque'){const c=sp.tipo||'',r=sp.rec||{},nn=Math.max(2,Math.min(8,Math.round((+sp.ncil||6)/2)));if(/cilindros/i.test(c))return{k:'Smani'+nn,f:b=>manifold(b,1,nn)};if(/criog/i.test(c))return{k:'Svie',f:b=>criogenico(b,1)};
  const da=+r.diam||+r.largo||+r.cap,[D,L]=medTanque(r,sp.vapor||{}),l=da?+(L/(D/2)).toFixed(1):3.4,h=+r.hbase>0?+Math.min(2,r.hbase/(D/2)).toFixed(2):.55;return/Vertical/i.test(r.ori||'')?{k:'StV'+l,f:b=>tanqueV(b,l)}:{k:'Stq'+l+'|'+h+gasK(),f:b=>tanque(b,l,h,gasK())};}
 if(t=='vaporizador'){const z=vapor(sp);if(z)return{k:'SVAP'+z.k,f:b=>b.en([0,z.m.hp-z.m.H/2,0],'x',()=>EQP.vap.construir(b,z.m,z.m.hp,.017))};}
 const n={id:'__ic',type:t,sp:sp||{},est:o.est||'Abierta',eq:o.eq},M=modelo(n,[p]);if(!M)return null;const cn=dato(sp.con),bo=/Bridada/.test(cn)?'b':/Roscada/.test(cn)?'r':cn?'s':(M[2]||{}).boca,li=(M[2]||{}).libre;if(cn)q=conSis(cn,p)||q;return{k:'S'+M[0]+mat+q+(cn?bo:''),f:b=>{M[1](b);(fin?[-1]:[-1,1]).forEach(s=>{if(bo)enEscala(b,9,s,3.1,3.1,x=>unir(x,q,mat,{hex:bo=='r',brida:bo=='b'}));b.en([0,0,0],s>0?'x':'-x',()=>b.torno([[li?0:bo?9:7.5,3.1],[li?14:19,3.1],[li?14:19,2.6],[li?12:12,2.6]],mt));});}};}
const matSolo=m=>[...(TUB[m]||TUB['Acero galvanizado']),GR(m)];
function icono(t,sp,mat,W,H,o){if(!iniciar())return null;const p=piezaSola(t,sp,mat,o);if(!p)return null;const q={...p,u:[1,0,0],up:[0,1,0],w:[0,0,1],ax:1,kk:1},s0=API.ss,d=Math.max(2,root.devicePixelRatio||1),m=malla(p.k,p.f);let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let i=0;i<8;i++){const v=[0,1,2].map(j=>(i>>j&1?m.mx:m.mn)[j]),x=V3.dot(CAMI.r0,v),y=-V3.dot(CAMI.up,v);a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);f=Math.max(f,y);}
 q.kk=Math.min((W-3)/(b-a),(H-3)/(f-e));API.ss=Math.min(2*d,240/Math.max(W,H));MINI=Math.max(W,H)*API.ss<=240.5;try{pintar([q],CAMI);}finally{MINI=false;API.ss=s0;firma='';}
 const c=document.createElement('canvas');c.width=W*d;c.height=H*d;const x=c.getContext('2d');x.scale(d,d);pegar(x,q,W/2-q.x0-q.w0/2,H/2-q.y0-q.h0/2);return c;}
API.memoria=()=>({mallas:MODS.size,MB:Math.round(BYT/1048576),pendientes:FINAS.size});API.estado=()=>({on:API.on,gl:gl===null?'sin iniciar':gl?'activo':'no disponible',fallos:FALLOS,motivo:MOTIVO,error:API.error,tarjeta:TARJETA});
API.reintentar=()=>{FALLOS=Math.min(FALLOS,1);if(!API.on)API.alternar(true);if(!gl||gl.isContextLost())reintentar();};
API.icono=icono;API.brazoReal=brazoReal;API.equipo=equipo;API.resuelto=resuelto;API.NOMS=NOMS;API.sisDe=sisDe;API.transiciones=transiciones;API.medTanque=medTanque;API.colorTubo=m=>TUB[m]&&TUB[m][0].map(x=>Math.round(255*Math.pow(x,1/2.2)));API.dato=dato;API.gas=gasK;API.piezaSola=piezaSola;API.FLEX=FLEX;
const vec=(a,b)=>[b.x-a.x,b.y-a.y,b.z-a.z];
/* eje de la pieza en el espacio, de aguas arriba hacia aguas abajo (mismo criterio que usa Isoflux) */
let RIO=null;
function rio(){const m=new Map();try{for(const r of(calcR&&calcR.pipes)||[]){if(r.from==null)continue;const p=Pi(r.id),t=p&&(p.a==r.from?p.b:p.a);if(p&&!m.has(t))m.set(t,r.from);}}catch(e){}return m;}
function eje(n){if(n.type=='reduccion'){const c=enCodo(n,ADJ(n.id));if(c)return V3.norm(vec(n,N(c.ch.a==n.id?c.ch.b:c.ch.a)));}const f=(RIO||rio()).get(n.id);let up=f==null?null:N(f),s=1;if(!up){const ps=ADJ(n.id),q=ps.find(p=>p.b==n.id)||ps[0];if(!q)return[1,0,0];up=N(q.a==n.id?q.b:q.a);if(q.a==n.id&&!/^(tapon|con_ciego|brida_ciega)/.test(n.type))s=-1;}if(!up)return[1,0,0];const d=V3.norm(vec(up,n));return V3.mul(d,(n.inv||(n.sp||{}).sentido=='Invertido')?-s:s);}
/* malla sin WebGL, para quien trae su propio motor (recorrido VR): vértices de 15 valores (posición, normal, color lineal, metal, rugosidad, grano, sombra de contacto, u, v) e índices */
API.hoja=()=>{if(!hojaC)calcos();return hojaC;};
API.geometria=f=>{API.hoja();const b=Malla();f(b);hornear(b);return{v:b.v,idx:b.idx};};
Object.assign(API,{racor,placaBase,famDe,matSolo,cuerpoDe,adaptador,conSisT,conSis,conDe,vec,eje});
/* ───────── 6 · Vínculo con Isoflux: solo sustituye funciones de dibujo en memoria; el archivo original no se edita ───────── */
if(typeof ORDEN!='function'||typeof P!='function')return;
let C=null,SPR=new Map(),CURP=null;
/* fluidez: mientras la persona gira, acerca o arrastra se conserva el dibujo realista; si el equipo va justo baja la nitidez de esos cuadros y al soltar vuelve la completa.
   No aplica a capturas, videos ni recorridos: solo cuando hay un gesto en curso sobre el lienzo */
const NIT=2;let costo=0,gesto=-1e9,nivel=1,ult=-1e9,vuelve=0,MOV=false;API.fluidez=()=>({costo:Math.round(costo),nivel});
/* el modo simplificado de planos grandes ya no reemplaza al realista: solo entra desde 2500 tubos visibles o si no hay tarjeta gráfica */
const sano=()=>API.on&&gl!==false;for(const[k,v]of[['LOD_VS',.001],['LOD_VIS',2500]]){let w=root[k];try{Object.defineProperty(root,k,{configurable:true,get:()=>w||(sano()?v:undefined),set:x=>{w=x;}});}catch(e){}}
const activo=()=>API.on&&!window.LOD_ON&&!(window.CADM&&CADM.on)&&iniciar();
lectura=n=>{try{const R=calcR;if(R&&R.pn&&R.pn[n.id]&&isFinite(R.pn[n.id].P)){let mx=0;for(const k in R.pn)if(isFinite(R.pn[k].P))mx=Math.max(mx,R.pn[k].P);return Math.round(Math.max(0,Math.min(1,R.pn[n.id].P/(mx*1.3||1)))*40)/40;}}catch(e){}return 0;};
const proy=d=>Math.hypot(V3.dot(C.r0,d),V3.dot(C.up,d));
function marco(n,o,ue){let u=ue||eje(n);o=o||{};const vert=Math.abs(u[1])>.9;if(o.libre||(o.pie&&vert)){const w=C.h;return{u:V3.cross([0,1,0],w),up:[0,1,0],w,f:1};}
 if(vert){const up=[0,0,1];return{u,up,w:V3.cross(u,up)};}let w=V3.norm(V3.cross(u,[0,1,0])),up=V3.cross(w,u);if(o.frente&&V3.dot(w,C.v)<0){w=V3.mul(w,-1);u=V3.mul(u,-1);}return{u,up,w};}
const matTubo=p=>{const on=isS('p',p.id),col=window.DIB82&&DIB82.col(p);if(on)return[[.18,.62,.95],0,.3,0];if(col&&/^#/.test(col))return[lin(col),0,.32,0];const t=TUB[p.mat];return t?[...t,GR(p.mat)]:[lin(p.color&&/^#/.test(p.color)?p.color:'#999999'),0,.35,0];};
/* los accesorios abrazan el tubo: su grueso sale del diámetro y conservan el largo que ya les da Isoflux */
const ABRAZA=/^(reduccion|union|coupling|transicion|term_m|term_h|tapon_m|tapon_h|con_ciego|ptopres|consumo)$/;
function medida(n,M){const ax=M.f?1:((window.AXF&&AXF[n.id])||1),k=nodeK(n),s=n.sp||{};if(!(ABRAZA.test(n.type)||M.chico)||s.tl||s.td||s.tesc)return[k,ax];let w=0;for(const p of ADJ(n.id))w=Math.max(w,pw(p));if(!w)return[k,ax];const q=w/2/3.1;if(n.type=='consumo')return[q*(PARED.test((n.eq||{}).nombre||'')?1.6:1.15),1];return[q,Math.max(.6,Math.min(3,k*ax/q))];}
/* unión en un punto de la red (codo, te, cruz o cambio de material): brazos en metros reales, iguales desde cualquier ángulo */
function ajuste(n,ps0,q,h,emp){let wm=0,p0=null;for(const p of ps0){if(!N(p.a==n.id?p.b:p.a))return null;const w=pw(p);if(w>wm){wm=w;p0=p;}}if(emp&&wm<.3)return null;const red=n.type=='tee_red',cr=red?dato((n.sp||{}).conx):'',sF=conSisT(cr),s0=sF||sisDe(p0),fm=red?cuerpoDe(n.sp,'',famDe(p0.mat,s0)):famDe(p0.mat,s0),k=wm/2,cut={};
 const E=ps0.map(p=>{const v=vec(n,N(p.a==n.id?p.b:p.a)),L=Math.hypot(...v)*V.s,d=V3.norm(v),si=sF||sisDe(p),l0=emp?1.5:Math.min(6,Math.min(h,L*.5)/k),l=l0>1.5?Math.floor(l0*4+1e-6)/4:+(l0+1e-6).toFixed(1);cut[p.id]=[Math.max(0,l-(pw(p)<wm*.9?.6:.3))*k];return{p,d:d.map(x=>+x.toFixed(2)),l,r:+(pw(p)/wm+1e-6).toFixed(2),s:si,m:p.mat,tr:adaptador(p0.mat,s0,p.mat,si)||undefined};});
 /* tee de reducción sin ramal todavía: se dibuja la tee completa, con la salida tapada */
 if(red&&E.length==1)E.push({d:E[0].d.map(x=>-x),l:E[0].l,r:1,s:s0,m:p0.mat});
 if(red&&E.length==2){const d=E[0].d,u=Math.abs(d[1])>.9?[1,0,0]:V3.norm(V3.add([0,1,0],V3.mul(d,-d[1])));E.push({d:u.map(x=>+x.toFixed(2)),l:E[0].l,r:.6,s:s0,m:p0.mat});}
 const col=window.DIB82&&DIB82.col(p0),mt=col&&/^#/.test(col)?[lin(col),0,.32,.05]:fm;
 return{emp,cut,k:'F'+s0+(col||fm)+JSON.stringify(E.map(e=>[e.d,e.l,e.r,e.s,e.m,e.tr])),f:b=>accesorio(b,E,mt,s0),u:[1,0,0],up:[0,1,0],w:[0,0,1],kk:k,ax:1,p:q};}
/* largo del brazo de un codo en píxeles (misma regla de tamaño que usa Isoflux) */
const DMX=ps=>Math.max(...ps.map(p=>dmm(p.dia)));
const brazo=ps=>GKM()=='c'?Math.max(...ps.map(pw))*1.35:brazoReal(ps)*Math.max(...ps.map(p=>pw(p)/(dmm(p.dia)||25.4)*(dmm(p.dia)==DMX(ps)?1000:0)));
/* centro a cara de codos y tes, en metros, según la unión (6" roscado: 130 mm; 6" soldado: 229 mm radio largo, 152 mm radio corto).
   Roscado: ASME B16.3 clase 150. Soldado: ASME B16.9; si el tramo no da para dos codos de radio largo se usa radio corto. Las demás uniones: aproximado. */
function brazoReal(ps,Lm){/* Lm: tramo más corto, en metros (el recorrido VR lo entrega ya medido) */const p0=ps.reduce((a,b)=>dmm(b.dia)>dmm(a.dia)?b:a),D=dmm(p0.dia)/1000,s=sisDe(p0);
 if(s=='rosca')return .0137+.694*D;
 if(s=='tope'){if(ps.length>2)return .85*D+.01;const L=Lm||Math.min(...ps.map(p=>{const a=N(p.a),b=N(p.b);return a&&b?Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z):1e9;}));return L<3*D?.905*D:1.35*D;}
 return 1.15*D;}
const recto=(n,ps)=>{try{return colineal(n,ps);}catch(e){return true;}};
/* cada pieza lleva: p = posición real, cut = lo que ocupa sobre cada tubería (px desde el nodo), mas = piezas de apoyo, gira = orientación que depende del ángulo de vista */
function pieza(n){if(window.CAPOFF&&CAPOFF(n))return null;const q=[n.x,n.y,n.z],ps0=ADJ(n.id);
 if(n.type=='te'||(n.type=='tee_red'&&ps0.length)){let h=n.type=='te'&&!(PORTS&&PORTS.F[n.id])?0:(PORTS&&PORTS.H[n.id])||0,emp=false;
  if(!h){if(n.type!='te'||ps0.length!=2)return null;const[a,c]=ps0;if(a.mat==c.mat&&a.dia==c.dia&&sisDe(a)==sisDe(c))return null;emp=true;}else if(h<.3)return null;
  return ajuste(n,ps0,q,h,emp);}
 if(n.type=='tanque'){const r=(n.sp&&n.sp.rec)||{},v=(n.sp&&n.sp.vapor)||{};const tt=(n.sp&&n.sp.tipo)||'',g0=gasK();if(/cilindros|criog/i.test(tt)){const cr=/criog/i.test(tt),o2=g0=='O2'||g0=='GLP'||g0=='GN',nn=Math.max(2,Math.min(8,Math.round((+(n.sp.ncil||0)||8)/2)));let u=[1,0,0];const pp=ps0[0];if(pp){const v=vec(n,N(pp.a==n.id?pp.b:pp.a)),h=Math.hypot(v[0],v[2]);if(h>1e-3)u=[v[0]/h,0,v[2]/h];}const w=V3.cross(u,[0,1,0]),g=()=>V3.dot(w,C.v)<0?{u:V3.mul(u,-1),up:[0,1,0],w:V3.mul(w,-1)}:{u,up:[0,1,0],w};const A=apoyo(n),dy=A?+A.dy.toFixed(2):0,pl=A&&!A.aire?A.pl:0,rt=ps0.length?+(pw(ps0[0])/2/V.s).toFixed(3):0;return{k:'TX'+cr+o2+nn+'|'+dy+'|'+pl+(dy?rt:''),f:b=>{b.en([0,dy,0],'x',()=>{cr?criogenico(b,o2):manifold(b,o2,nn);const y=cr?-1.21:-1.69;placaBase(b,cr?2.2:2*(.32+(nn-1)*.27)+.6,cr?2.2:.9,y-pl,y);});if(rt&&Math.abs(dy)>.02)b.en([0,0,0],dy>0?'y':'-y',()=>b.cil(0,Math.abs(dy),rt,'cobre',.002));},...g(),gira:g,kk:Math.max(.05,V.s),ax:1,p:q,fijo:1};}const[D,L]=medTanque(r,v);let fx=0,fz=0;ADJ(n.id).forEach(p=>{const o=N(p.a==n.id?p.b:p.a);if(o){const h=Math.hypot(o.x-n.x,o.z-n.z);if(h>1e-3){fx+=(o.x-n.x)/h;fz+=(o.z-n.z)/h;}}});const az=(Math.hypot(fx,fz)>1e-3?Math.atan2(fx,-fz):+n.gir||0)+(+r.az||0)*Math.PI/180;let u=[Math.cos(az),0,Math.sin(az)],w=V3.cross(u,[0,1,0]);const l=+(L/(D/2)).toFixed(1),s=+(+r.hbase>0?Math.min(8,r.hbase/(D/2)):.55).toFixed(2),vt=/Vertical/i.test(r.ori||'');
  /* todo en radios del tanque: lo que baja o sube el cuerpo respecto al nodo, la base de concreto y el tubo que llega al cuerpo cuando la red pasa por debajo o por encima de él */
  const R=D/2,A=apoyo(n),dy=A?+(A.dy/R).toFixed(2):0,pl=A&&!A.aire?+(A.pl/R).toFixed(2):0,rt=ps0.length?+(Math.max(...ps0.map(pw))/2/V.s/R).toFixed(3):0,bj=vt?-l/2-.5:-1,ar=vt?l/2+.84:1.4,en0=dy+bj>0?dy+bj+.04:dy+ar<0?dy+ar-.04:0;
  const base=(b,f)=>{b.en([0,dy,0],'x',()=>{f();const y=vt?-l/2-1:-1.045-s;placaBase(b,vt?2.7:l*.62+1.5,vt?2.7:2.2,y-pl,y);});if(rt&&en0)b.en([0,0,0],en0>0?'y':'-y',()=>b.cil(0,Math.abs(en0),rt,matSolo(ps0[0].mat),.001));},ka='|'+dy+'|'+pl+(en0&&rt?'|'+rt+ps0[0].mat:'');
  if(vt)return{k:'TV'+l+ka,f:b=>base(b,()=>tanqueV(b,l)),u:[1,0,0],up:[0,1,0],w:[0,0,1],kk:Math.max(.05,D/2*V.s),ax:1,p:q};return{k:'T'+l+'|'+s+g0+ka,f:b=>base(b,()=>tanque(b,l,s,g0)),u,up:[0,1,0],w,kk:Math.max(.05,D/2*V.s),ax:1,p:q};}
 /* vaporizador a escala real, apoyado en el piso; la tubería entra por un costado y sale por el otro */
 if(n.type=='vaporizador'){const z=vapor(n.sp);if(z){const m=z.m,A=apoyo(n),yn=+(A?A.yn:m.hp).toFixed(2),pl=A&&!A.aire?A.pl:0;let u=eje(n);if(Math.hypot(u[0],u[2])<.3){const h=ps0.map(p=>vec(n,N(p.a==n.id?p.b:p.a))).find(v=>Math.hypot(v[0],v[2])>1e-3);u=h?h:[Math.cos(+n.gir||0),0,Math.sin(+n.gir||0)];}u=V3.norm([u[0],0,u[2]]);
   const w=V3.cross(u,[0,1,0]),fr=(n.sp||{}).vuelta?-1:1,r=ps0.length?Math.pow(1.3,Math.round(Math.log(Math.max(.008,Math.min(.06,Math.max(...ps0.map(pw))/2/V.s)))/Math.log(1.3))):.017,bo=EQP.vap.boca(m,r),cut={},lados=[];
   ps0.forEach(p=>{const v=vec(n,N(p.a==n.id?p.b:p.a)),L=Math.hypot(...v),d=V3.norm(v),a=V3.dot(d,u),c=Math.abs(V3.dot(d,w));if(Math.abs(a)>.9)lados.push(Math.sign(a)*fr);const t=Math.min(Math.abs(a)>.02?bo/Math.abs(a):1e9,c>.02?m.D/2/c:1e9,d[1]>.05?Math.max(.05,m.H-yn)/d[1]:1e9);cut[p.id]=[Math.min(t,L*.98)*V.s];});
   /* con «vuelta» el frente mira al otro lado y se conservan la entrada y la salida */
   return{k:'TW'+z.k+'|'+yn+'|'+pl+'|'+r.toFixed(3)+lados.join(),f:b=>{EQP.vap.construir(b,m,yn,r,ps0.length?lados:[]);placaBase(b,m.W+.3,m.D+.3,-yn-pl,-yn);},u:V3.mul(u,fr),up:[0,1,0],w:V3.mul(w,fr),kk:Math.max(.05,V.s),ax:1,p:q,cut,cuerpo:1};}}
 if(n.type=='consumo'){const A=apoyo(n),e=equipo(n.eq,A?+A.yn.toFixed(2):null),pl=A&&!A.aire?A.pl:0;if(e){const p=ps0[0],o=p&&N(p.a==n.id?p.b:p.a);let u=[1,0,0];if(o){const v=vec(o,n),h=Math.hypot(v[0],v[2]);if(h>1e-3)u=[v[0]/h,0,v[2]/h];else if(n.gir!=null)u=[Math.cos(n.gir),0,Math.sin(n.gir)];}const g=(+(n.eq.rot)||0)*Math.PI/180;if(g){const c=Math.cos(g),s=Math.sin(g);u=[u[0]*c-u[2]*s,0,u[0]*s+u[2]*c];}
   /* el grueso dibujado del tubo cambia con el zoom: el racor lo sigue por escalones para no rehacer la malla */
   const r=p?Math.pow(1.3,Math.round(Math.log(Math.max(.008,Math.min(.06,pw(p)/2/V.s)))/Math.log(1.3))):.012;
   return{k:e.k+'|'+r.toFixed(4)+'|'+pl,f:b=>{e.f(b);if(e.h<-.01){b.camino([[0,0,0],[0,-e.h+.07,0]],r*1.05,'laton');b.en([0,-e.h+.07,0],'x',()=>racor(b,r));}else racor(b,r);b.en([.03+e.D/2,0,0],'x',()=>placaBase(b,e.D+.2,e.W+.2,-e.h-pl,-e.h));},u,up:[0,1,0],w:V3.cross(u,[0,1,0]),kk:V.s,ax:1,p:q,eq:e};}}
 let clave,cons,op={},kk,ax=1,medio;
 if(n.type=='flexible'){if(!ps0.length)return null;kk=Math.max(...ps0.map(pw))/2;const hl=+(flexL(n)*V.s/2/kk+1e-6).toFixed(1);if(!(hl>1.2)||kk<.05)return null;const s=n.sp||{},t=s.tipo||'Acero inoxidable corrugado',e=s.ext||'Macho – Hembra',d=eje(n),sg=/Tubing/.test(t)||Math.abs(d[1])>.5?0:+Math.min(1.5,hl*.13).toFixed(1);clave='flex|'+t+hl+e+sg;cons=b=>flexible(b,t,hl,e,sg);medio=hl;}
 else{const m=modelo(n);if(!m)return null;clave=m[0];cons=m[1];op=m[2]||{};}
 const E0=eje(n),flex=n.type=='flexible',L3=p=>{const v=vec(n,N(p.a==n.id?p.b:p.a)),l=Math.hypot(...v);return[V3.norm(v),l*V.s];};let ue=E0,pA=null,des=0,q1=q,mas=[],cut={};
 /* tramos casi en línea (hasta unos 14°, por puntos corridos unos milímetros): no es una esquina, la pieza se queda en su punto */
 const casi=ps0.length==2&&V3.dot(L3(ps0[0])[0],L3(ps0[1])[0])<(n.type=='reduccion'?-.985:-.97),esq=ps0.length==2&&!op.libre&&!casi&&!recto(n,ps0);
 if(esq&&op.pie&&Math.abs(ue[1])>.9){/* aparato que cuelga: se monta sobre el tramo horizontal */const h=ps0.find(p=>Math.abs(L3(p)[0][1])<.3);if(h)ue=L3(h)[0];}
 const cr=enCodo(n,ps0);
 let M=marco(n,op,ue);if(!flex)[kk,ax]=medida(n,M);let hp=(flex?medio:9*ax)*kk;
 /* pieza en una esquina: en obra va sobre uno de los tramos, junto al codo; se corre sobre su eje y en el nodo queda el codo que une los dos tubos */
 if(esq&&!M.f){const c=ps0.map(p=>[p,...L3(p)]).find(o=>Math.abs(V3.dot(o[1],M.u))>.97);if(c){const[p,d,l]=c,o=N(p.a==n.id?p.b:p.a),hb=brazo(ps0),wm=Math.max(...ps0.map(pw)),lo=ps0.map(p=>L3(p)[1]),re=Math.min(hb,Math.min(...lo)*.4)+wm*.15,otro=o.type=='te'||o.type=='consumo'?((PORTS&&PORTS.H[o.id])||0):o.type=='tanque'?0:Math.min(l*.4,nodeK(o)*9),lib=l*.96-otro-re,f=Math.min(1,lib/(2*hp));
   if(f>.3&&lib>.1*wm){kk*=f;hp*=f;des=re+hp;pA=p;q1=q.map((x,i)=>x+d[i]*des/V.s);const co=hb>0?ajuste({id:n.id,type:'te',x:n.x,y:n.y,z:n.z},cr?ps0.map(p=>p===cr.ch?Object.assign({},p,{dia:cr.gr.dia,mat:cr.gr.mat}):p):ps0,q,hb,false):null;if(co)mas.push(co);ps0.forEach(z=>{cut[z.id]=co?[...co.cut[z.id]]:[0];});}}}
 /* las uniones con cada tubo son piezas aparte: así todas las válvulas iguales comparten un solo modelo, sin importar largo ni diámetro */
 for(const p of ps0){const o=N(p.a==n.id?p.b:p.a);if(!o)continue;const[d,l]=L3(p),e=V3.dot(d,M.u);if(Math.abs(e)<=.97){if(!pA)cut[p.id]=[0];continue;}if(pA&&p!==pA)continue;/* el hueco se abre solo en el tramo donde quedó la pieza */const r=+(pw(p)/2/kk+1e-6).toFixed(2);
  if(flex){if(!pA)cut[p.id]=[Math.min(hp,l*.5)];else cut[p.id]=[cut[p.id][0],des-hp,des+hp];continue;}
  const bo=op.boca||0,cn=conDe(n),b2=/Bridada/.test(cn)?'b':/Roscada/.test(cn)?'r':cn?'s':bo,une=(x1,sg)=>{const si=(bo||cn)&&x1>=9*ax+8.5?(conSis(cn,p)||sisDe(p)):0;if(!si)return 7.6*ax*kk;const u=V3.mul(M.u,sg),D=9*ax*kk/V.s;mas.push({k:'U'+si+p.mat+b2,f:b=>unir(b,si,p.mat,{hex:b2=='r',brida:b2=='b'}),u,up:M.up,w:V3.cross(u,M.up),kk:kk*r,ax:1,p:q1.map((x,i)=>x+u[i]*D)});return(9*ax-1)*kk;};
  if(pA){const x1=Math.min(9*ax+10,(l-des)/kk*.5+4.5*ax);const m=(bo||cn?9*ax-1:7.6*ax)*kk;cut[p.id]=[cut[p.id][0],des-m,des+m];if(x1>9*ax)une(x1,Math.sign(e));}
  else{const x1=Math.min(9*ax+10,l/kk*.5);cut[p.id]=[op.libre?0:Math.min(x1,7.6*ax)*kk];if(x1>9*ax)cut[p.id]=[une(x1,Math.sign(e))];}}
 return{k:clave,f:cons,u:M.u,up:M.up,w:M.w,gira:(op.frente||op.libre||M.f)?()=>marco(n,op,ue):null,kk,ax,p:q1,des,cut,mas};}
{const pc=portsCalc;portsCalc=function(){const r=pc.apply(this,arguments);try{C=camara(PM());if(activo())S.nodes.forEach(n=>{{const a=ADJ(n.id);if(n.type=='tee_red'&&a.length)r.H[n.id]=brazo(a);else if(n.type=='te'&&(a.length>2||a.length==2&&!colineal(n,a))){r.H[n.id]=brazo(a);r.F[n.id]=a.length>2?'tee':'codo';}}if(r.H[n.id]&&n.type!='te'&&n.type!='tee_red'&&n.type!='flexible'&&n.type!='tanque'){const m=modelo(n);if(m&&!(m[2]&&m[2].libre)){const ps=ADJ(n.id)[0],o=ps&&N(ps.a==n.id?ps.b:ps.a);if(o&&!(m[2]&&m[2].pie&&Math.abs(V3.norm(vec(n,o))[1])>.9))r.H[n.id]*=proy(V3.norm(vec(n,o)));}}});}catch(e){}return r;};}
const ORD=ORDEN,TUB0=window.tubo,ACO=acople,DF1=drawFit1;
/* tramos de tubería como cilindros reales, de boca a boca de las piezas; donde no hay accesorio, una esfera cierra la junta */
let TBS=new Set(),HOJA=null;const claveT=mt=>'TUBO'+mt.flat().map(x=>(+x).toFixed(3));
/* la línea de un tubo nunca baja de este grueso en pantalla, para poder seguir el trazado de lejos */
const TMIN=()=>1.2*Math.max(1,cv.width/1920);
/* tramo que una pieza tapa de verdad sobre el eje de un tubo, medido en su propia malla (en unidades de la pieza, desde su centro).
   El tubo solo se recorta ahí: si una pieza falta, sale corta o queda corrida, el tubo sigue entero y conserva su longitud real */
const ALC=new Map(),MAL=new Map();
function alcance(g,d,R){const e=[V3.dot(g.u,d)*g.ax,V3.dot(g.up,d),V3.dot(g.w,d)],lim=Math.max(R*1.5/g.kk,g.k[0]=='F'||g.k[0]=='U'?2.5:4.2),k=g.k+'|'+e.map(x=>x.toFixed(2))+'|'+g.ax.toFixed(2)+'|'+lim.toFixed(1);let a=ALC.get(k);if(a)return a;
 let v=MAL.get(g.k);if(!v){const b0=BAJO;BAJO=true;try{const b=Malla();g.f(b);v=new Float32Array(b.v.length*3);b.v.forEach((q,i)=>{v[i*3]=q[0];v[i*3+1]=q[1];v[i*3+2]=q[2];});}finally{BAJO=b0;}if(MAL.size>400)MAL.clear();MAL.set(g.k,v);}
 let lo=1e9,hi=-1e9;for(let i=0;i<v.length;i+=3){const x=v[i],y=v[i+1],z=v[i+2],t=x*e[0]+y*e[1]+z*e[2],q=x*x*g.ax*g.ax+y*y+z*z-t*t;if(q>lim*lim)continue;if(t<lo)lo=t;if(t>hi)hi=t;}
 a=[lo,hi];if(ALC.size>8000)ALC.clear();ALC.set(k,a);return a;}
function tapado(n,d,R){const o=SPR.get(n.id),I=[];if(!o)return I;for(const g of[o,...(o.mas||[])])try{const w=[(g.p[0]-n.x)*V.s,(g.p[1]-n.y)*V.s,(g.p[2]-n.z)*V.s],c=V3.dot(w,d);if(Math.hypot(...w)**2-c*c>R*R)continue;const[a,b]=alcance(g,d,R);if(b>a)I.push([c+a*g.kk,c+b*g.kk]);}catch(e){API.error=e.message;}return I;}
function tramos(){const T=[],J=new Map();TBS.clear();for(const p of S.pipes)try{if(window.CAPOFF&&CAPOFF(p))continue;const a=N(p.a),b=N(p.b);if(!a||!b)continue;const v=vec(a,b),l=Math.hypot(...v);if(!(l>1e-6))continue;const d=V3.norm(v),L=l*V.s,on=isS('p',p.id),w=Math.max(TMIN(),pw(p))+(on?2:0),k=w/2,mt=matTubo(p),ca=corte(a,p),cb=corte(b,p);
  let s=[[0,L]];const quita=(x,y)=>{s=s.flatMap(([i,j])=>y<=i||x>=j?[[i,j]]:[[i,Math.max(i,x)],[Math.min(j,y),j]]);},
   recorta=(n,c,q,inv)=>{if(!(c[0]>0||c.length>1))return;const I=tapado(n,q,k),H=[[0,c[0]]];if(c.length>1)H.push([c[1],c[2]]);for(const[x,y]of H)for(const[p0,p1]of I){const i=Math.max(0,x,p0),j=Math.min(y,p1-k*.04);if(j>i)inv?quita(L-j,L-i):quita(i,j);}};
  recorta(a,ca,d,false);recorta(b,cb,V3.mul(d,-1),true);
  let up=Math.abs(d[1])>.9?[0,0,1]:[0,1,0];const ww=V3.norm(V3.cross(d,up));up=V3.cross(ww,d);const ky=claveT(mt),f=c=>c.torno([[0,0],[0,1],[1,1],[1,0]],mt);
  TBS.add(p.id);s.forEach(([i,j])=>{if(j-i<.4)return;T.push({k:ky,f,tb:1,p:[a.x+d[0]*i/V.s,a.y+d[1]*i/V.s,a.z+d[2]*i/V.s],u:d,up,w:ww,kk:k,ax:(j-i)/k,id:p.id});});
  if(k>.1)[[a,ca],[b,cb]].forEach(([n,c])=>{if(c[0]>0||SPR.has(n.id)&&!SPR.get(n.id).des)return;const e=J.get(n.id);if(!e)J.set(n.id,{c:1,k,mt,n});else{e.c++;if(k>e.k){e.k=k;e.mt=mt;}}});}catch(e){API.error=e.message;}
 J.forEach(e=>{if(e.c>1)T.push({k:'JUNTA'+claveT(e.mt),f:c=>c.esfera([0,0,0],1,e.mt),esf:1,p:[e.n.x,e.n.y,e.n.z],u:[1,0,0],up:[0,1,0],w:[0,0,1],kk:e.k,ax:1});});return T;}
/* soportería declarada en cada tubería (panel ▸ Condiciones de instalación ▸ Soportería) como piezas reales de la escena.
   Posiciones, separación y alturas son las de SOP67; el muro queda detrás del equipo que alimenta el tramo o en el muro dibujado más cercano */
const SOPK={
 /* apoyo sobre silleta: abrazadera en U, tuercas y aislante dieléctrico; unidad = radio del tubo, X = eje del tubo */
 silleta:(b,m,di)=>{b.caja([0,-1.42,0],2.4,.24,3.5,.06,m);if(di)b.caja([0,-1.15,0],2.1,.3,2.3,.06,'caucho');const A=[[0,-1.95,1.2]];for(let i=0;i<=16;i++){const a=i/16*Math.PI;A.push([0,Math.sin(a)*1.2,Math.cos(a)*1.2]);}A.push([0,-1.95,-1.2]);b.camino(A,.13,'acero');for(const s of[1,-1])b.en([0,-1.3,s*1.2],'y',()=>{b.tuerca(0,.24,.3,'acero');b.tuerca(-.5,-.26,.3,'acero');});},
 /* abrazadera partida que rodea el tubo, con sus pernos */
 anillo:(b,m,di)=>{if(di)b.torno([[-.62,1.0],[-.62,1.16],[.62,1.16],[.62,1.0]],'caucho');b.torno([[-.45,1.1],[-.45,1.32],[.45,1.32],[.45,1.1]],'acero');for(const s of[1,-1]){b.caja([0,0,s*1.62],.9,.42,.72,.06,'acero');b.en([0,0,s*1.7],'y',()=>{b.tuerca(.21,.46,.26,'acero');b.tuerca(-.46,-.21,.26,'acero');});}},
 /* placa con cuatro pernos y cartelas; X = hacia afuera de la superficie de apoyo */
 placa:(b,m,h,ct)=>{b.caja([.07,0,0],.14,2*h,2,.04,m);for(const y of[1,-1])for(const z of[1,-1])b.en([.14,y*(h-.32),z*.68],'x',()=>b.tuerca(0,.13,.15,'acero'));if(ct)for(const z of[1,-1])b.en([.14,0,0],'x',()=>b.camino([[0,0,z*.8],[.9,0,z*.12]],.07,m));},
 barra:(b,m)=>b.caja([.5,0,0],1,2,2,.12,m), varilla:(b,m)=>b.torno([[0,0],[0,1],[1,1],[1,0]],m)};
function apoyos(){const Z=window.SOP67;if(!Z||!Z.puntos||!Z.on())return[];const R=[],col=Z.color(),m=[lin(col),.35,.42,.12],s=V.s,pf=Z.piso();let EQ=null;
 const pon=(k,p,u,kk,ax,up,...a)=>{if(!(kk>0))return;up=up||(Math.abs(u[1])>.9?[0,0,1]:[0,1,0]);const w=V3.norm(V3.cross(u,up));R.push({k:'SOP'+k+col+a.join(),f:b=>SOPK[k](b,m,...a),p,u,up:V3.cross(w,u),w,kk:kk*s,ax:ax||1,ap:5});},
  tira=(k,a,b,r)=>{const v=b.map((x,i)=>x-a[i]),l=Math.hypot(...v);if(l>1e-4)pon(k,a,V3.norm(v),r,l/r);};
 /* dirección del muro para un punto: contraria al frente del equipo más cercano */
 const muro=q=>{if(!EQ)EQ=S.nodes.filter(n=>n.type=='consumo').map(n=>{const o=SPR.get(n.id);return[n,o&&o.eq?o.u:null];}).filter(x=>x[1]);let b=null,d=9;EQ.forEach(([n,u])=>{const l=Math.hypot(n.x-q.x,n.y-q.y,n.z-q.z);if(l<d){d=l;b=u;}});return b?[-b[0],0,-b[2]]:[0,0,-1];};
 S.pipes.forEach(p=>{if(window.CAPOFF&&CAPOFF(p))return;const t=Z.tipo(p);if(!t||Z.enterrada(p)||pw(p)<1.6)return;const di=Z.metal(p)?1:0,la=+(p.anc&&p.anc.l)||0;Z.puntos(p).forEach(q=>{const r=q.rW,c=[q.x,q.y,q.z],d=q.d;
  if(q.ver){const w=muro(q),off=r+Math.max(.08,r*2.5),a=V3.add(c,V3.mul(w,r*1.3)),b=V3.add(c,V3.mul(w,off));pon('anillo',c,d,r,1,w,di);tira('varilla',a,b,Math.max(.006,r*.3));pon('placa',b,V3.mul(w,-1),Math.max(.04,r*1.5),1,null,1.3,0);return;}
  if(t=='Aéreo'){const y1=q.y+(la>0?r*1.5+la:Math.max(.6,r*10));pon('anillo',c,d,r,1,V3.norm(V3.cross(d,[0,1,0])),di);tira('varilla',[q.x,q.y+r*1.3,q.z],[q.x,y1,q.z],Math.max(.005,r*.2));pon('placa',[q.x,y1,q.z],[0,-1,0],Math.max(.045,r*1.7),1,null,1,0);return;}
  const yb=q.y-r*1.54;pon('silleta',c,d,r,1,null,di);
  if(t=='Soporte'){let y0=pf;if(la>0)y0=yb-la;else if(yb-y0<.12)y0=yb-Math.max(.2,r*4);tira('barra',[q.x,y0,q.z],[q.x,yb,q.z],Math.max(.012,r*.5));pon('placa',[q.x,y0,q.z],[0,1,0],Math.max(.055,r*2),1,null,1,1);return;}
  const n=[-q.dz,0,q.dx],W=window.PLANTA26_MURO?PLANTA26_MURO(q):null,g=muro(q),e=V3.dot(g,n),k=W?W.s:Math.abs(e)>.2?Math.sign(e):(n[2]||n[0])<0?1:-1,off=W?Math.max(r+.02,W.off):r+(la>0?la:Math.max(.12,r*3)),w=V3.mul(n,k),hp=Math.max(.14,r*4.5),b=[q.x+w[0]*off,yb,q.z+w[2]*off],g0=Math.max(.01,r*.42);
  pon('placa',[b[0],yb-hp*.42,b[2]],V3.mul(w,-1),Math.max(.035,r*1.4),1,[0,1,0],+Math.max(1,hp*.62/Math.max(.035,r*1.4)).toFixed(1),0);tira('barra',b,[q.x-w[0]*r*1.4,yb,q.z-w[2]*r*1.4],g0);tira('barra',[b[0],yb-hp*.85,b[2]],[q.x+w[0]*off*.3,yb-g0,q.z+w[2]*off*.3],g0*.7);});});return R;}
if(window.SOP67&&SOP67.puntos){const a=SOP67.pre,b=SOP67.post;SOP67.pre=function(){if(!activo())return a.apply(this,arguments);};SOP67.post=function(){if(!GU||!activo())return b.apply(this,arguments);};}
const corte=(n,p)=>{const o=SPR.get(n.id);return(o&&o.cut&&o.cut[p.id])||[0];};
/* durante un gesto de cámara nada cambia salvo el ángulo, el zoom y el desplazamiento: se reutiliza lo ya calculado */
let GU=null;const UNO=new Uint8Array(4),huella=()=>{let h=S.nodes.length*7919+S.pipes.length;for(const n of S.nodes)h=(h*31+n.x*9973+n.y*7919+n.z*6007)%1e12;return h+'|'+JSON.stringify(sel)+(typeof ms!='undefined'&&ms?ms.length:0)+GKM();};
function situar(o,f){if(f!==1)o.kk*=f;if(o.gira){const m=o.gira();o.u=m.u;o.up=m.up;o.w=m.w;}const q=P(...o.p);o.x=q[0];o.y=q[1];o.z=V3.dot(o.p,C.v)*V.s;}
function reunir(){const h=MOV?huella():'';if(MOV&&GU&&GU.h===h){const f=V.s/GU.s;GU.s=V.s;RIO=GU.rio;GU.L.forEach(o=>situar(o,f));GU.T.forEach(o=>situar(o,f));return GU;}
 RIO=rio();const L=[];SPR.clear();S.nodes.forEach(n=>{try{const o=pieza(n);if(!o)return;SPR.set(n.id,o);L.push(o,...(o.mas||[]));}catch(e){API.error=e.message;}});const T=tramos();try{T.push(...apoyos());}catch(e){API.error=e.message;}GU={h:MOV?h:huella(),s:V.s,L,T,rio:RIO};L.forEach(o=>situar(o,1));T.forEach(o=>situar(o,1));return GU;}
ORDEN=function(DP,DN,CAD){HOJA=null;if(CAD||!activo()){SPR.clear();TBS.clear();GU=null;return ORD(DP,DN,CAD);}
 const t0=performance.now(),rap=!snapF&&(MOV||t0-ult<120);C=camara(PM());let ok=false;try{const g=reunir();const fino=snapF?NIT:FALLOS>1||costo>70?1:FALLOS||costo>35?1.5:NIT;YA=!!snapF||!!API.sinc;escena(g.L,g.T,C,cv.width,cv.height,rap?Math.min(nivel,fino):fino);const mal=g.L.filter(o=>o.mal);if(mal.length){SPR.forEach((o,k)=>{if(o.mal)SPR.delete(k);});g.L=g.L.filter(o=>!o.mal);/* sin esa pieza, el tubo vuelve a llegar completo */g.T=g.T.filter(o=>!o.tb&&!o.esf).concat(tramos());g.T.forEach(o=>situar(o,1));escena(g.L,g.T,C,cv.width,cv.height,rap?Math.min(nivel,fino):fino);}if(rap)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,UNO);/* espera a la tarjeta gráfica para medir el tiempo real */ok=!!gl&&!gl.isContextLost();}catch(e){API.error=MOTIVO=e.message;}
 if(!ok){SPR.clear();TBS.clear();GU=null;return ORD(DP,DN,CAD);}
 /* la línea del terreno de los tramos enterrados va detrás de la red, no encima */
 try{if(window.SUPLIN){SUPLIN();window.SUPYA=true;}}catch(e){}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingQuality='high';ctx.drawImage(glc,0,0,cv.width,cv.height);ctx.restore();
 ORD(p=>{CURP=p;/* el trazo plano de la tubería se omite: ya está en la escena */if(TBS.has(p.id)&&largoP(p)>.5)ctx.stroke=function(){delete ctx.stroke;};try{DP(p);}finally{delete ctx.stroke;CURP=null;}},n=>nodo(n,DN),CAD);
 refinar();const t1=performance.now(),d=t1-t0;ult=t1;costo=costo?costo*.5+d*.5:d;
 /* cuadros seguidos (gesto o simulación): se ajusta la nitidez al equipo y, al parar, se repinta completo */
 if(rap){const n0=nivel;if(d>45&&nivel>.6)nivel=nivel>1?1:.6;else if(costo<9&&nivel<NIT)nivel=nivel<1?1:NIT;if(n0<NIT&&!MOV){clearTimeout(vuelve);vuelve=setTimeout(draw,170);}}};
const largoP=p=>{const a=N(p.a),b=N(p.b),A=P(a.x,a.y,a.z),B=P(b.x,b.y,b.z),t=trimEnds(p,A,B);return Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]);};
{const D0=draw;draw=function(){MOV=performance.now()-gesto<160&&!snapF;if(MOV){clearTimeout(vuelve);const fin=()=>{if(performance.now()-gesto<160)vuelve=setTimeout(fin,90);else draw();};vuelve=setTimeout(fin,170);}return D0.apply(this,arguments);};
 const toca=e=>{if(e.type=='wheel'||e.buttons)gesto=performance.now();};['pointermove','wheel'].forEach(k=>cv.addEventListener(k,toca,{capture:true,passive:true}));}
/* ¿qué hay delante? mapa grueso de profundidad (celdas de 4 px) para no escribir avisos ni rótulos encima de lo que los tapa */
function hoja(){const K=4,w=Math.ceil(cv.width/K),h=Math.ceil(cv.height/K),M=new Float32Array(w*h).fill(-1e9),cinta=(A,B,za,zb,r)=>{const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(l/K)),ux=l?dx/l:1,uy=l?dy/l:0,m=Math.max(0,Math.floor(r/K));if(Math.max(A[0],B[0])<-r||Math.min(A[0],B[0])>cv.width+r||Math.max(A[1],B[1])<-r||Math.min(A[1],B[1])>cv.height+r)return;for(let i=0;i<=n;i++){const t=i/n,x=A[0]+dx*t,y=A[1]+dy*t,z=za+(zb-za)*t;for(let j=-m;j<=m;j++){const a=Math.floor((x-uy*j*K)/K),b=Math.floor((y+ux*j*K)/K);if(a<0||b<0||a>=w||b>=h)continue;const c=a+b*w;if(z>M[c])M[c]=z;}}};
 GU.T.forEach(o=>{if(o.esf||o.ap)return;const L=o.ax*o.kk;cinta([o.x,o.y],[o.x+V3.dot(C.r0,o.u)*L,o.y-V3.dot(C.up,o.u)*L],o.z,o.z+V3.dot(C.v,o.u)*L,o.kk);});
 GU.L.forEach(o=>{if(o.eq||/^T/.test(o.k)){cinta([o.x+o.x0+o.w0*.15,o.y+o.y0+o.h0/2],[o.x+o.x0+o.w0*.85,o.y+o.y0+o.h0/2],o.z,o.z,o.h0*.35);return;}const L=6*o.ax*o.kk,a=V3.dot(C.r0,o.u)*L,b=V3.dot(C.up,o.u)*L,z=V3.dot(C.v,o.u)*L;if(o.cut&&o.k[0]!='F')cinta([o.x-a,o.y+b],[o.x+a,o.y-b],o.z-z,o.z+z,o.kk*5);});return{M,w,h,K};}
const seVe=(x,y,z,t)=>{if(!GU)return true;const q=HOJA=HOJA||hoja(),a=Math.floor(x/q.K),b=Math.floor(y/q.K);return a<0||b<0||a>=q.w||b>=q.h||z+t>=q.M[a+b*q.w];};
if(window.DIB82&&DIB82.tramo){const t0=DIB82.tramo;DIB82.tramo=function(p,w,A,B){if(!CURP||!TBS.has(p.id)||!activo())return t0.apply(this,arguments);const a=N(p.a),b=N(p.b),za=V3.dot([a.x,a.y,a.z],C.v)*V.s,zb=V3.dot([b.x,b.y,b.z],C.v)*V.s,l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,Math.min(60,Math.ceil(l/14))),ux=(B[0]-A[0])/(l||1),uy=(B[1]-A[1])/(l||1),h=w/2+22,ve=[];
  /* extremos recortados → fracción real del tramo */
  const PA=P(a.x,a.y,a.z),PB=P(b.x,b.y,b.z),LL=Math.hypot(PB[0]-PA[0],PB[1]-PA[1])||1,f0=Math.hypot(A[0]-PA[0],A[1]-PA[1])/LL,f1=1-Math.hypot(B[0]-PB[0],B[1]-PB[1])/LL,LR=len(p)*V.s||1,ca=corte(a,p),cb=corte(b,p),li=Math.max(...ca),lf=LR-Math.max(...cb);
  for(let i=0;i<n;i++){const t=(i+.5)/n,f=f0+(f1-f0)*t;ve.push(f*LR>=li&&f*LR<=lf&&seVe(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,za+(zb-za)*f,w*.6+3));}
  if(ve.every(x=>!x))return;const todo=ve.every(x=>x),nada=()=>{},r=l/n;
  /* el letrero solo va si alrededor del centro hay tubo a la vista; en tramos cortos basta la línea */
  const tx=l>=96&&ve.every((v,i)=>v||Math.abs(i+.5-n/2)*r>48);
  ctx.save();if(!todo){ctx.beginPath();ve.forEach((v,i)=>{if(!v)return;const q=(t,s)=>[A[0]+(B[0]-A[0])*t-uy*h*s,A[1]+(B[1]-A[1])*t+ux*h*s],c=[q(i/n,-1),q((i+1)/n,-1),q((i+1)/n,1),q(i/n,1)];ctx.moveTo(...c[0]);c.slice(1).forEach(k=>ctx.lineTo(...k));ctx.closePath();});ctx.clip();}
  try{if(todo&&tx)return t0.apply(this,arguments);ctx.fillText=ctx.strokeText=nada;t0.apply(this,arguments);}finally{delete ctx.fillText;delete ctx.strokeText;ctx.restore();}
  if(tx){ctx.save();ctx.stroke=ctx.fill=nada;try{t0.apply(this,arguments);}finally{delete ctx.stroke;delete ctx.fill;ctx.restore();}}};}
function nodo(n,DN){const o=SPR.get(n.id);if(!o||(window.CAPOFF&&CAPOFF(n)))return DN(n);const on=isS('n',n.id);if(n.type=='te'){if(on||n.src)DN(n);return;}
 if(o.eq)vivo(n,o);
 if(on){ctx.save();ctx.strokeStyle='#8fe0ff';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.ellipse(o.x+o.x0+o.w0/2,o.y+o.y0+o.h0/2,o.w0/2+5,o.h0/2+5,0,0,7);ctx.stroke();ctx.restore();}
 const kk=o.kk;if((labs&&(n.lab!==false||snapF)&&inFoc('n',n.id))||isH('n',n.id)){(LO='n'+n.id,LA=[o.x,o.y],LK='tag',lab)(n.tag+(n.press?' '+n.press:'')+(n.y?` · ${n.y}m`:'')+OBRAT(n),o.x+8+8*Math.min(kk,8),o.y+6+13*Math.min(kk,8),'#2e9e4f');}}
/* una pieza junto a un codo se puede tocar donde se ve, no solo en el nodo */
{const n0=nodeAt;nodeAt=function(mx,my){const r=n0.apply(this,arguments);if(r||!activo())return r;let b=null,bz=-1e9;const cuerpo=/^(sel|mov|rotb)$/.test(tool)&&!pipeAt(mx,my);SPR.forEach((o,id)=>{if(cuerpo&&/^T/.test(o.k)&&o.w0!=null&&Math.abs(mx-o.x-o.x0-o.w0/2)<o.w0*.42&&Math.abs(my-o.y-o.y0-o.h0/2)<o.h0*.42&&o.z>bz){bz=o.z;b=N(id);return;}if(!o.des||o.w0==null)return;const s=Math.max(12,Math.min(o.w0,o.h0)*.42);if(Math.hypot(mx-o.x,my-o.y)<s&&o.z>bz){bz=o.z;b=N(id);}});return b;};}
/* lo que se mueve o cambia con la simulación va encima de la pieza: llamas y rótulos de zona */
function llama(x,y,s,q,leno){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y-s*.5,0,x,y-s*.5,s*1.7);g.addColorStop(0,'rgba(70,140,255,.45)');g.addColorStop(1,'rgba(40,90,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-s*.5,s*1.7,0,7);ctx.fill();ctx.restore();
 const f=(h,w,a,b)=>{const g=ctx.createLinearGradient(0,y,0,y-h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y-h*q);ctx.bezierCurveTo(x+w,y-h*.5,x+w*.8,y,x,y);ctx.bezierCurveTo(x-w*.8,y,x-w,y-h*.5,x,y-h*q);ctx.fill();};if(leno){f(s*2.6,s*1.05,'rgba(255,96,16,.95)','rgba(255,190,70,.2)');f(s*1.5,s*.55,'rgba(255,214,110,.95)','rgba(255,150,40,.4)');return;}f(s*2.1,s*.95,'rgba(30,107,255,.95)','rgba(150,215,255,.15)');f(s*1.25,s*.5,'rgba(190,235,255,.95)','rgba(255,190,90,.55)');}
function vivo(n,o){const e=o.eq,pt=(x,y,z)=>{const w=[0,1,2].map(i=>o.u[i]*x+o.up[i]*y+o.w[i]*z);return P(n.x+w[0],n.y+w[1],n.z+w[2]);};
 if(e.t=='matriz'){const z=Math.max(1,Math.min(12,+n.eq.zonas||3)),y=e.H*.45-e.h;ctx.save();ctx.font='700 10px Inter,Arial';ctx.textAlign='center';ctx.textBaseline='middle';for(let i=0;i<z;i++){const c=z>1?(e.W/2-e.W*i/(z-1))*.96:0,q=pt(e.D+.2,y,c);ctx.lineWidth=3;ctx.strokeStyle='rgba(5,9,14,.9)';ctx.strokeText('Z'+(i+1),q[0],q[1]);ctx.fillStyle='#ffd08a';ctx.fillText('Z'+(i+1),q[0],q[1]);}ctx.restore();}
 try{if(!sim||n.op=='Apagado'||(root.V37lit&&!V37lit(n))||/^(AIRE|N2)$/.test(gasK())||(gasK()=='O2'&&!/^(lanza|horoxi)$/.test(e.t)))return;}catch(x){return;}
 const t=(root.FLUJO_T!=null?FLUJO_T*1000:performance.now())/110,k=root.V37k?V37k(n):1,fr=V3.dot(o.u,C.v)>.12;let vis=0;(FUEGO.get(e.k)||[]).forEach(([x,y,z,s,d],i)=>{if(d=='frente'&&!fr)return;vis++;const q=pt(x,y,z);llama(q[0],q[1],Math.max(2.2,s*V.s*.62*k),.85+.18*Math.sin(t+i*1.9)+.1*Math.sin(t*2.3+i),/^chim/.test(e.t));});
 /* visto por detrás la llama no se ve: se conserva el indicador de encendido sobre el equipo */
 if(!vis){const q=pt(e.D/2,e.H-e.h,0);ctx.save();const c=Math.max(.7,Math.min(2.2,V.s*.012))*k;ctx.translate(q[0],q[1]+12*c);ctx.scale(c,c);flame();ctx.restore();}}
/* sombra de apoyo y clic sobre el volumen */
if(root.EQ3D){const p0=EQ3D.pre,h0=EQ3D.hit;EQ3D.pre=function(){if(!activo())return p0.apply(this,arguments);S.nodes.forEach(n=>{if(n.type!='consumo'||(root.CAPOFF&&CAPOFF(n))||!equipo(n.eq))return;try{const G=EQ3D.geo(n),c=[[0,-1],[1,-1],[1,1],[0,1]].map(([a,b])=>G.Q(a?G.a1:G.a0,b*G.W/2,G.u0)),x=c.reduce((s,q)=>s+q[0],0)/4,y=c.reduce((s,q)=>s+q[1],0)/4,R=Math.max(6,Math.max(Math.hypot(c[0][0]-c[2][0],c[0][1]-c[2][1]),Math.hypot(c[1][0]-c[3][0],c[1][1]-c[3][1]))/2);ctx.save();const g=ctx.createRadialGradient(x,y,R*.2,x,y,R*1.15);g.addColorStop(0,'rgba(2,6,12,.42)');g.addColorStop(1,'rgba(2,6,12,0)');ctx.fillStyle=g;ctx.beginPath();c.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](x+(q[0]-x)*1.16,y+(q[1]-y)*1.16));ctx.fill();ctx.restore();}catch(e){}});};
 EQ3D.hit=function(n,mx,my){const o=activo()&&SPR.get(n.id);if(o&&!o.eq)return mx>o.x+o.x0&&mx<o.x+o.x0+o.w0&&my>o.y+o.y0&&my<o.y+o.y0+o.h0;return h0.apply(this,arguments);};}
drawFit1=function(id){if(SPR.has(id)||SPR.has(+id)||SPR.has(''+id))return;if(!GU||!activo())return DF1(id);};
window.tubo=function(A,B,w,ux,uy){if(!C||!CURP||!TBS.has(CURP.id)||!activo())return TUB0(A,B,w,ux,uy);const p=CURP,a=N(p.a),b=N(p.b),col=window.DIB82&&DIB82.col(p);if(w<13||isS('p',p.id)||(col&&/^#/.test(col)))return;
 /* rótulo impreso en el tubo, solo si esa parte queda a la vista */
 const m=[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2],q=P(...m),z=V3.dot(m,C.v)*V.s,l=Math.hypot(B[0]-A[0],B[1]-A[1]),t=w*1.6/(l||1);if([-t,0,t].every(k=>seVe(q[0]+(B[0]-A[0])*k,q[1]+(B[1]-A[1])*k,z,w*.6+3+l*t)))rotulo(ctx,A,B,w,p);};
acople=function(x,y,ux,uy,w){if(CURP&&TBS.has(CURP.id)&&activo())return;return ACO(x,y,ux,uy,w);};
const ANT=new WeakMap();
let COLA=[],TIC=0,MATP='';const ICO=new Map();
/* los iconos se dibujan de a uno, primero los que están a la vista, para no frenar el arranque */
function paleta(ya){const mat=(document.getElementById('dmt')||{}).value||'Acero galvanizado',on=API.on&&iniciar();MATP=mat;COLA=[];document.querySelectorAll('button[data-t]').forEach(b=>{const im=b.querySelector('img.symi');if(!im)return;if(!ANT.has(im))ANT.set(im,im.src);if(!on){im.src=ANT.get(im);return;}COLA.push([b,im,mat]);});
 const paso=n=>{try{const[b,im,mat,nm]=n;let sp={},eq=nm?{nombre:nm}:undefined;try{sp=JSON.parse(b.dataset.pre||'{}');}catch(e){}if(sp.__eq){eq=sp.__eq;sp={};}const t=nm?'consumo':b.dataset.t;if(t=='flexible')sp={tipo:b.dataset.ft||FLEX[0]};const w=im.width||28,k=[t,JSON.stringify(sp),eq&&eq.nombre,mat,w,gasK()].join();let u=ICO.get(k);if(!u){const c=icono(t,sp,mat,w,w,{eq});u=c?c.toDataURL():nm?'':ANT.get(im);ICO.set(k,u);}im.src=u;}catch(e){API.error=e.message;}};
 /* equipos de consumo de la paleta */
 document.querySelectorAll('button[data-eq97] .i97').forEach(s=>{const nm=s.closest('button').dataset.eq97;if(!on){if(s.querySelector('img')){s.dataset.ic3='';}return;}COLA.push([s.closest('button'),{width:34,set src(u){if(u){s.innerHTML='<img width="34" height="34" alt="" src="'+u+'">';s.dataset.ic3=nm;s.style.cssText='display:inline-flex;align-items:center;justify-content:center';}}},'',nm]);});if(!on)try{EQICO3D.sweep();}catch(e){}
 if(ya){COLA.forEach(paso);COLA=[];return;}
 COLA.sort((a,b)=>(b[0].offsetParent?1:0)-(a[0].offsetParent?1:0));clearTimeout(TIC);const go=()=>{const n=COLA.shift();if(!n)return;paso(n);TIC=setTimeout(go,30);};go();}
API.paleta=paleta;
/* al elegir otro material para dibujar, la paleta muestra las piezas en ese material */
document.addEventListener('click',()=>setTimeout(()=>{const d=document.getElementById('dmt');if(d&&d.value!=MATP&&MATP)paleta();},60),true);
/* con el dibujo realista, bridas, roscas y soldaduras de «Conexión a la tubería» ya van en la pieza 3D: se omite el trazo plano que las superponía */
{const d0=draw;let niv=0;draw=function(){if(niv||!activo())return d0.apply(this,arguments);niv=1;const L=S.nodes.filter(n=>n.sp&&dato(n.sp.con)&&modelo(n));L.forEach(n=>{CNX.set(n.id,n.sp.con);n.sp.con='';});try{return d0.apply(this,arguments);}finally{L.forEach(n=>{n.sp.con=CNX.get(n.id);});CNX.clear();niv=0;}};}
/* ───── proporción real ───── El diámetro y las piezas se dibujan a la misma escala que la longitud (un tubo de 6" mide 6").
   La escala es la misma a cualquier acercamiento; lo que de lejos no se alcanza a ver se señala con su etiqueta. */
/* En una vista isométrica las longitudes sobre los tres ejes se acortan a raíz(2/3) = 81,6 % y los grosores no, así que un tubo a escala
   se ve 22 % más grueso de lo que dicen sus cotas. ISO aplica ese mismo acortamiento a los grosores: en pantalla, diámetro y longitud guardan la relación real. */
const ISO=Math.sqrt(2/3);
let REAL=true;try{REAL=localStorage.getItem('isoflux_escala_real')!=='0';}catch(e){}
if(typeof root.SCALE_E==='function'){const SE0=root.SCALE_E,
 real=()=>REAL&&API.on&&gl!==false&&!(root.CADM&&CADM.on)&&GKM()=='auto',mu=()=>(root.V39rep&&V39rep.R.mult)||1;API.fija=real;
 /* una sola escala a cualquier acercamiento: nada se engruesa de lejos ni se adelgaza de cerca */
 root.SCALE_E=function(){return real()?ISO*mu():SE0();};
 root.PWE=p=>real()?(dmm(p.dia)||25.4)/1000*V.s*ISO*mu():0;
 /* la cadena de reglas de nodeK trae mínimos en píxeles que hacían crecer las piezas al alejar: se mide siempre a una escala de referencia */
 const REF=4000,nk=nodeK;nodeK=function(n){if(!real())return nk.apply(this,arguments);const z=V.s;V.s=REF;try{return nk.apply(this,arguments)*z/REF;}finally{V.s=z;}};root.nodeK=nodeK;}
/* ───── etiquetas de lejos ───── Cuando una pieza queda más chica de lo que se alcanza a reconocer, su etiqueta avisa que está ahí.
   Se reparten sin montarse: si no caben todas, manda la pieza más importante y «+n» cuenta las vecinas que representa. */
let ETQ=true,ET=[];try{ETQ=localStorage.getItem('isoflux_etq_lejos')!=='0';}catch(e){}
const EPRI=['tanque','consumo','regulador','medidor','vaporizador','val_sismica','valvula','alivio','filtro_sep','filtro_cart','filtro_y','electrocorrector','multivalvula','manometro'],
 EPR=t=>{const i=EPRI.indexOf(t);return i>=0?i:SENS.test(t)?14:t=='ptopres'?15:16;},
 ECOL={tanque:'#ff8a65',consumo:'#c58bff',regulador:'#3d9bff',medidor:'#8f82ff',valvula:'#ffc93c',val_sismica:'#ff5a4d',alivio:'#ff5a4d',manometro:'#4fd06a',ptopres:'#4fd06a'};
/* si la pieza no tiene etiqueta propia (N12…), se muestra qué es */
const ENOM={tanque:'Tanque',consumo:'Equipo',regulador:'Regulador',medidor:'Medidor',vaporizador:'Vaporizador',val_sismica:'V. sísmica',valvula:'Válvula',alivio:'Alivio',filtro_sep:'Filtro sep.',filtro_cart:'Filtro',filtro_y:'Filtro Y',electrocorrector:'Corrector',multivalvula:'Multiválvula',manometro:'Manómetro',ptopres:'Toma'},
 rot=n=>{const t=String(n.tag||'').trim();if(t&&!/^N\d+$/.test(t))return t.slice(0,18);const q=n.type=='consumo'&&n.eq&&n.eq.nombre;return q&&q!='Ninguno'?String(q).slice(0,18):ENOM[n.type]||(SENS.test(n.type)?'Sensor':t);};
function etiquetas(){ET=[];if(!ETQ||!activo()||!API.fija||!API.fija()||!GU||(root.CADM&&CADM.on))return;const u=Math.max(1,snapF?cv.width/1920:1),L=[];
 for(const n of S.nodes){if(n.type=='te'||n.type=='tee_red')continue;const pr=EPR(n.type);if(pr>15)continue;/* uniones, reducciones, tapones: son parte del tubo */const o=SPR.get(n.id);if(!o||(root.CAPOFF&&CAPOFF(n)))continue;const x=o.x,y=o.y;if(x<0||y<0||x>cv.width||y>cv.height||Math.max(o.w0,o.h0)>=14*u)continue;
  if(labs&&(n.lab!==false||snapF)&&inFoc('n',n.id)||isH('n',n.id))continue;L.push({n,x,y,p:pr});}
 if(!L.length)return;L.sort((a,b)=>a.p-b.p||a.y-b.y||a.x-b.x);ctx.save();ctx.font='600 '+10.5*u+'px Inter,Arial,sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
 const h=16*u,C2=new Map(),cel=90*u,cerca=(x,y)=>{const R=[],i=Math.floor(x/cel),j=Math.floor(y/cel);for(let a=-2;a<3;a++)for(let b=-1;b<2;b++){const q=C2.get((i+a)+','+(j+b));if(q)R.push(...q);}return R;};
 for(const e of L){const t=rot(e.n),w=ctx.measureText(t).width+20*u,V=cerca(e.x,e.y);let ok=null;
  for(const[dx,dy]of[[10,-24],[-10-w/u,-24],[10,9],[-10-w/u,9]]){const X=e.x+dx*u,Y=e.y+dy*u;if(!V.some(v=>X<v.X+v.w+26*u&&X+w+26*u>v.X&&Y<v.Y+h+8*u&&Y+h+8*u>v.Y)){ok=[X,Y];break;}}
  if(ok){const c={n:e.n,x:e.x,y:e.y,X:ok[0],Y:ok[1],w,h,t,m:0},k=Math.floor(e.x/cel)+','+Math.floor(e.y/cel);C2.has(k)?C2.get(k).push(c):C2.set(k,[c]);ET.push(c);}
  else{let v0=null,d0=1e9;for(const v of V){const d=Math.hypot(v.x-e.x,v.y-e.y);if(d<d0){d0=d;v0=v;}}if(v0)v0.m++;}}
 for(const c of ET){const col=ECOL[c.n.type]||'#9fc3e6',on=isS('n',c.n.id);if(c.m){c.t+='  +'+c.m;c.w=ctx.measureText(c.t).width+20*u;}
  const ax=Math.max(c.X,Math.min(c.X+c.w,c.x)),ay=c.Y>c.y?c.Y:c.Y+h;ctx.strokeStyle=col;ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(ax,ay);ctx.stroke();
  ctx.fillStyle=snapF?'#ffffff':'rgba(9,20,36,.9)';ctx.strokeStyle=on?'#8fe0ff':col;ctx.lineWidth=(on?2:1)*u;ctx.beginPath();ctx.roundRect(c.X,c.Y,c.w,h,4*u);ctx.fill();ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(c.X+8*u,c.Y+h/2,3*u,0,7);ctx.fill();ctx.fillStyle=snapF?'#10233a':'#e6f1ff';ctx.fillText(c.t,c.X+14*u,c.Y+h/2+.5*u);}
 ctx.restore();}
{const d1=draw;let dn=0;draw=function(){if(dn)return d1.apply(this,arguments);dn=1;try{return d1.apply(this,arguments);}finally{dn=0;try{etiquetas();}catch(e){API.error=e.message;}}};}
/* clic en la etiqueta = clic en la pieza */
if(typeof nodeAt==='function'){const na=nodeAt;nodeAt=function(mx,my){if(/^(sel|mov|rotb)$/.test(tool))for(const c of ET)if(mx>=c.X&&mx<=c.X+c.w&&my>=c.Y&&my<=c.Y+c.h){const n=N(c.n.id);if(n)return n;}return na.apply(this,arguments);};}
API.etiquetas=function(v){ETQ=v==null?!ETQ:!!v;try{localStorage.setItem('isoflux_etq_lejos',ETQ?'1':'0');}catch(e){}const b=document.getElementById('b3et');if(b)b.classList.toggle('on',ETQ);draw();return ETQ;};API.verEtiquetas=()=>ET.map(c=>({id:c.n.id,t:c.t,X:c.X,Y:c.Y,w:c.w,h:c.h}));
API.escalaReal=function(v){REAL=v==null?!REAL:!!v;try{localStorage.setItem('isoflux_escala_real',REAL?'1':'0');}catch(e){}const b=document.getElementById('b3er');if(b)b.classList.toggle('on',REAL);draw();return REAL;};
API.alternar=function(v){API.on=v==null?!API.on:!!v;try{localStorage.setItem('isoflux_dibujo3d_v2',API.on?'1':'0');}catch(e){}const b=document.getElementById('b3dr');if(b)b.classList.toggle('on',API.on);draw();paleta();};
{const a=document.getElementById('bk');if(a){const b=document.createElement('button');b.id='b3dr';b.textContent='Dibujo realista';b.title='Alternar entre el dibujo 3D realista y el dibujo clásico';b.classList.toggle('on',API.on);b.onclick=()=>API.alternar();a.after(b);const e=document.createElement('button');e.id='b3er';e.textContent='Proporción real';e.title='Dibuja el diámetro y las piezas a la misma escala que la longitud. Apagado: tuberías y piezas ampliadas para verlas mejor de lejos';e.classList.toggle('on',REAL);e.onclick=()=>API.escalaReal();b.after(e);const t=document.createElement('button');t.id='b3et';t.textContent='Etiquetas al alejar';t.title='Señala con una etiqueta las piezas que de lejos quedan muy pequeñas para verse';t.classList.toggle('on',ETQ);t.onclick=()=>API.etiquetas();e.after(t);}}
/* aviso visible: si el dibujo realista no se está usando, dice por qué y deja reactivarlo */
let AV=null;function aviso(){const cad=window.CADM&&CADM.on,m=cad||snapF?'':!API.on?'Dibujo clásico: el realista está apagado.':gl===false?'Dibujo clásico por ahora: '+MOTIVO+'.':'';if(!m){if(AV)AV.style.display='none';return;}
 if(!AV){AV=document.createElement('div');AV.id='av168';AV.style.cssText='position:absolute;left:12px;top:12px;z-index:30;max-width:430px;background:#1a2433;color:#ffe2b0;border:1px solid #b9791f;border-radius:9px;padding:7px 10px;font:12px/1.4 system-ui,Arial;display:flex;gap:9px;align-items:center';AV.innerHTML='<span></span><button type="button" style="white-space:nowrap"></button>';AV.lastChild.onclick=()=>API.reintentar();AV.addEventListener('pointerdown',e=>e.stopPropagation());(document.getElementById('cw')||document.body).appendChild(AV);}
 AV.style.display='flex';AV.firstChild.textContent=m;AV.lastChild.textContent=API.on?'Reintentar':'Activar el realista';}
setInterval(aviso,1500);
try{draw();setTimeout(paleta,1200);}catch(e){API.error=e.message;}
})(window);
