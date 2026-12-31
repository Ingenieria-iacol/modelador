/* Visor de la galería de Extensiones: dibuja un equipo con el motor de Isoflux, en perspectiva, con su sombra
   en el piso y girando sobre su eje. Lo arma construir_visor.js; el resultado es vendor/extensiones3d.js.
   EXT3.mostrar(clave, contenedor, {gira, listo}) · EXT3.ocultar() · EXT3.preparar([claves]) · EXT3.foto(clave) */
import {Malla,hornear,calcos,CALCO,hoja,VS,FS,V3} from 'motor';
import 'modelos';
const G=globalThis,GR=Math.PI/180,INC=24*GR,GIRO0=-38*GR,DIST=46,SOM=2048; /* inclinación de la cámara, giro en reposo, distancia (menor = más perspectiva) */
const K=[-.4663,.7382,.4873],LADO=720;
const rot=a=>[[Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)]]; /* columnas: ejes del equipo ya girados */
const R0=[1,0,0],UP=[0,Math.cos(INC),-Math.sin(INC)],VI=[0,Math.sin(INC),Math.cos(INC)];
const ver=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a),X=x*c+z*s,Z=-x*s+z*c,w=1-(y*VI[1]+Z*VI[2])/DIST;return[X/w,(y*UP[1]+Z*UP[2])/w];};

/* ── malla lista para la tarjeta gráfica: se calcula fuera del hilo de la página para no congelarla ── */
function armar(k){const b=Malla();G.EXT3D[k](b);hornear(b);const v=b.v,n=v.length;let a=[1e9,1e9,1e9],z=[-1e9,-1e9,-1e9];
 for(const q of v)for(let j=0;j<3;j++){a[j]=Math.min(a[j],q[j]);z[j]=Math.max(z[j],q[j]);}
 const c=[(a[0]+z[0])/2,a[1],(a[2]+z[2])/2],buf=new ArrayBuffer(n*28),F=new Float32Array(buf),I=new Int8Array(buf),S=new Int16Array(buf),B=new Uint8Array(buf),s1=x=>Math.max(-127,Math.min(127,Math.round(x*127)));let R=0;
 v.forEach((q,i)=>{const o=i*28,w=i*7;for(let j=0;j<3;j++){q[j]-=c[j];F[w+j]=q[j];I[o+12+j]=s1(q[3+j]);B[o+16+j]=Math.max(0,Math.min(255,Math.round(Math.sqrt(q[6+j]/2.5)*255)));}for(let j=0;j<4;j++)I[o+20+j]=s1(q[9+j]);S[w*2+12]=q[13]<0?-32767:Math.round(q[13]*32767);S[w*2+13]=q[14]<0?-32767:Math.round(q[14]*32767);R=Math.max(R,Math.hypot(q[0],q[1],q[2]));});
 /* encuadre en reposo y espacio que ocupa al dar la vuelta */
 const caja=(A)=>{let e=[1e9,1e9,-1e9,-1e9];for(let i=0;i<n;i++){const q=v[i];const[x,y]=ver(q[0],q[1],q[2],A);e[0]=Math.min(e[0],x);e[1]=Math.min(e[1],y);e[2]=Math.max(e[2],x);e[3]=Math.max(e[3],y);}return e;};
 const e=caja(GIRO0),t=e.slice();for(let i=0;i<24;i++){const q=caja(i*Math.PI/12);t[0]=Math.min(t[0],q[0]);t[1]=Math.min(t[1],q[1]);t[2]=Math.max(t[2],q[2]);t[3]=Math.max(t[3],q[3]);}
 const ix=n<65536?new Uint16Array(b.idx):new Uint32Array(b.idx);return{k,buf,ix:ix.buffer,corto:n<65536,n:b.idx.length,R,alto:z[1]-a[1],e,t};}

if(typeof document=='undefined'){onmessage=m=>{const d=m.data;Object.assign(CALCO,d.calco);try{const r=armar(d.k);postMessage(r,[r.buf,r.ix]);}catch(e){postMessage({k:d.k,error:String(e)});}};}
else{
const YO=document.currentScript;
const VS2=VS.replace('vec3 v=F*q;gl_Position=vec4(T.xy+v.xy*T.zw,-(Z.x+v.z*Z.y),1);','vec3 v=F*q;float w=1.-v.z/'+DIST.toFixed(1)+';gl_Position=vec4(T.xy*w+v.xy*T.zw,-(v.z*Z.y),w);');
const FS2=FS.replace('1./4096.','1./'+SOM+'.').replace(/lej=on>0\.\?[^,]+,s=/,'lej=0.,s=');
const VP=`#version 300 es
layout(location=0)in vec3 p;uniform mat3 G,F;uniform vec4 T;uniform vec3 L;void main(){vec3 g=G*p;g-=L*g.y;vec3 v=F*g;float w=1.-v.z/${DIST.toFixed(1)};gl_Position=vec4(T.xy*w+v.xy*T.zw,0,w);}`;
const FP=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1);}`;
const VQ=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);u=p;gl_Position=vec4(p*2.-1.,.999,1);}`;
const FQ=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D s;uniform vec2 px;out vec4 o;
void main(){float a=0.,b=0.,A=0.;for(int i=-4;i<=4;i++)for(int j=-4;j<=4;j++){float w=exp(-float(i*i+j*j)/9.);vec2 d=vec2(i,j)*px;a+=w*texture(s,u+d*1.1).r;b+=w*texture(s,u+d*2.4).g;A+=w;}a/=A;b/=A;o=vec4(0,0,0,1.-(1.-.50*a)*(1.-.42*b));}`;
let gl=null,cv=null,P1,P2,P3,U={},U2={},U3={},prof,fbS,fbP,tx,NP=256;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;};
const uni=(p,l)=>Object.fromEntries(l.split(' ').map(k=>[k,gl.getUniformLocation(p,k)]));
const tex=(u,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);f();return t;};
const par=(a,b)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,b);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);};
function iniciar(){if(gl!==null)return!!gl;try{if(!hoja())calcos();cv=document.createElement('canvas');cv.className='gal-vivo';cv.setAttribute('aria-hidden','true');gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl){gl=false;return false;}
  P1=prog(VS2,FS2);P2=prog(VP,FP);P3=prog(VQ,FQ);U=uni(P1,'F G LB ax T R SA sh tex sm V grano on tb Z');U2=uni(P2,'G F T L');U3=uni(P3,'s px');
  tex(0,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,hoja());gl.generateMipmap(gl.TEXTURE_2D);par(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);});
  prof=tex(1,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SOM,SOM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);par(gl.NEAREST,gl.NEAREST);});
  tx=tex(2,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,NP,NP,0,gl.RGBA,gl.UNSIGNED_BYTE,null);par(gl.LINEAR,gl.LINEAR);});
  fbS=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,prof,0);gl.drawBuffers([gl.NONE]);
  fbP=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbP);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);
  gl.useProgram(P1);gl.uniform1i(U.tex,0);gl.uniform1i(U.sm,1);gl.uniform1f(U.grano,1);gl.uniform1f(U.on,1);gl.uniform1i(U.tb,0);gl.uniform3f(U.ax,1,1,1);gl.uniform3fv(U.V,VI);gl.uniform4f(U.SA,0,0,1,0);
  const la=V3.norm(V3.cross([0,1,0],K)),lb=V3.cross(K,la);gl.uniformMatrix3fv(U.LB,false,[la[0],lb[0],K[0],la[1],lb[1],K[1],la[2],lb[2],K[2]]);
  gl.useProgram(P3);gl.uniform1i(U3.s,2);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ocultar();mallas.forEach(m=>{m.vao=null;});gl=false;});
  cv.addEventListener('webglcontextrestored',()=>{const c=cv;gl=null;c.remove();});
  return true;}catch(e){EXT3.error=e.message;gl=false;return false;}}

/* ── cola de mallas: la señalada pasa adelante ── */
const mallas=new Map(),espera=new Map();let cola=[],W=null,ocupado=false;
function obrero(){if(W!==null)return W;W=false;try{const t=YO&&!YO.src?YO.textContent:'';const u=t?URL.createObjectURL(new Blob([t],{type:'text/javascript'})):YO.src;const w=new Worker(u);w.onmessage=m=>llega(m.data);w.onerror=()=>{W=false;ocupado=false;sigue();};W=w;}catch(e){}return W;}
function llega(d){ocupado=false;if(!d.error)mallas.set(d.k,d);if(d.error)EXT3.error=d.k+': '+d.error;const f=espera.get(d.k);espera.delete(d.k);if(f&&!d.error)f(d);sigue();}
function sigue(){if(ocupado)return;let k;do{k=cola.shift();}while(k&&mallas.has(k));if(!k)return;ocupado=true;if(!hoja())calcos();const w=obrero();if(w)w.postMessage({k,calco:CALCO});else setTimeout(()=>{try{llega(armar(k));}catch(e){llega({k,error:String(e)});}},0);}
const pide=(k,f)=>{const m=mallas.get(k);if(m)return f(m);espera.set(k,f);cola=[k,...cola.filter(x=>x!=k)];sigue();};
function sube(m){if(m.vao)return;m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.buf,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.corto?new Uint16Array(m.ix):new Uint32Array(m.ix),gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,false,0],[1,3,gl.BYTE,true,12],[2,3,gl.UNSIGNED_BYTE,true,16],[3,4,gl.BYTE,true,20],[4,2,gl.SHORT,true,24]].forEach(([l,s,t,no,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,t,no,28,o);});gl.bindVertexArray(null);m.t=m.corto?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;}

/* encuadre: en un cuadro de 720 el equipo en reposo cabe con margen y se apoya abajo */
const encuadre=m=>{const e=m.e,kk=Math.min((LADO-120)/(e[2]-e[0]),(LADO-92)/(e[3]-e[1]));return{kk,ox:LADO/2-(e[0]+e[2])/2*kk,oy:LADO-66+e[1]*kk};};
/* recuadro (en unidades de 720) que cubre el giro completo y la sombra */
const lienzo=m=>{const c=encuadre(m),g=70;return{x0:Math.min(0,c.ox+m.t[0]*c.kk-g),x1:Math.max(LADO,c.ox+m.t[2]*c.kk+g+40),y0:Math.min(0,c.oy-m.t[3]*c.kk-20),y1:Math.max(LADO,c.oy-m.t[1]*c.kk+g)};};
function dibujar(m,a,r,q){const c=encuadre(m),w=Math.round((r.x1-r.x0)*q),h=Math.round((r.y1-r.y0)*q);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;}sube(m);
 const D=rot(a),Fm=[].concat(...D.map(d=>[V3.dot(R0,d),V3.dot(UP,d),V3.dot(VI,d)])),Gm=[].concat(...D),TT=[(c.ox-r.x0)*q*2/w-1,1-(c.oy-r.y0)*q*2/h,c.kk*q*2/w,c.kk*q*2/h],dib=()=>gl.drawElements(gl.TRIANGLES,m.n,m.t2||m.t,0);
 gl.bindVertexArray(m.vao);gl.disable(gl.BLEND);
 /* 1 · sombra en el piso: rojo = la de la luz, verde = la del contacto */
 gl.useProgram(P2);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fbP);gl.viewport(0,0,NP,NP);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniformMatrix3fv(U2.G,false,Gm);gl.uniformMatrix3fv(U2.F,false,[R0[0],UP[0],VI[0],R0[1],UP[1],VI[1],R0[2],UP[2],VI[2]]);gl.uniform4fv(U2.T,TT);
 gl.colorMask(true,false,false,false);gl.uniform3f(U2.L,K[0]/K[1]*.42,1,K[2]/K[1]*.42);dib();gl.colorMask(false,true,false,false);gl.uniform3f(U2.L,0,1,0);dib();gl.colorMask(true,true,true,true);
 /* 2 · sombra propia */
 gl.useProgram(P1);gl.enable(gl.DEPTH_TEST);gl.uniformMatrix3fv(U.F,false,Fm);gl.uniformMatrix3fv(U.G,false,Gm);gl.uniform1f(U.R,m.R);gl.uniform2f(U.Z,0,.48/m.R);gl.uniform4fv(U.T,TT);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbS);gl.viewport(0,0,SOM,SOM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(U.sh,1);dib();
 /* 3 · piso y equipo */
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,prof);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.depthMask(false);gl.useProgram(P3);gl.uniform2f(U3.px,5*q/w,5*q/h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
 gl.useProgram(P1);gl.uniform1i(U.sh,0);dib();gl.bindVertexArray(null);}

let vivo=null,cuadro=0;
function ocultar(){cancelAnimationFrame(cuadro);vivo=null;if(cv&&cv.parentNode)cv.remove();}
function mostrar(k,caja,o){o=o||{};ocultar();const v=vivo={k};
 pide(k,m=>{if(vivo!==v||!iniciar())return;const r=lienzo(m),pc=x=>(x/LADO*100).toFixed(3)+'%';
  Object.assign(cv.style,{left:pc(r.x0),top:pc(r.y0),width:pc(r.x1-r.x0),height:pc(r.y1-r.y0)});
  let q=Math.min(1.5,Math.max(.4,caja.clientWidth*(o.escala||1)*Math.min(2,G.devicePixelRatio||1)/LADO)),t0=0,ant=0,lentos=0,ang=GIRO0;
  dibujar(m,ang,r,q);caja.appendChild(cv);if(o.listo)o.listo();if(!o.gira)return;
  const paso=t=>{if(vivo!==v)return;if(!t0){t0=ant=t;}const dt=Math.min(100,t-ant);ant=t;
   if(dt>45){if(++lentos==12&&q>.45){q*=.7;lentos=0;}}else lentos=0; /* equipo lento: menos resolución antes que saltos */
   /* de frente pasa despacio y de espaldas más rápido */
   const s=(t-t0)/1000;ang+=dt/1000*Math.min(1,s/.7)*(Math.PI*2/(o.vuelta||9))*(1-.5*Math.cos(ang-GIRO0))/.866;
   if(o.vueltas&&ang>=GIRO0+o.vueltas*Math.PI*2){dibujar(m,GIRO0,r,q);return;}
   dibujar(m,ang,r,q);v.ang=ang;v.cuadros=(v.cuadros||0)+1;cuadro=requestAnimationFrame(paso);};
  cuadro=requestAnimationFrame(paso);});}
const EXT3=G.EXT3={mostrar,ocultar,preparar:l=>{cola.push(...l.filter(k=>!mallas.has(k)&&!cola.includes(k)));sigue();},estado:()=>({k:vivo&&vivo.k,ang:vivo&&vivo.ang,cuadros:vivo&&vivo.cuadros,mallas:mallas.size,obrero:!!W,gl:!!gl,error:EXT3.error}),
 claves:()=>Object.keys(G.EXT3D),
 /* foto en reposo para la imagen fija: mismo encuadre que el giro */
 foto:(k,ang)=>new Promise((s,n)=>pide(k,m=>{if(!iniciar())return n(Error('sin WebGL '+EXT3.error));const S=2;dibujar(m,ang==null?GIRO0:ang,{x0:0,y0:0,x1:LADO,y1:LADO},S);const c=document.createElement('canvas');c.width=c.height=LADO;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,LADO,LADO);s(c.toDataURL('image/webp',.9));}))};
}
