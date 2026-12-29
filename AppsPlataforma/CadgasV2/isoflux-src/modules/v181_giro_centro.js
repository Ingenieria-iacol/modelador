/* v181 · La vista gira sobre el centro de la pantalla.
   Antes el pivote era el centro de todo el dibujo: con mucho acercamiento, girar sacaba de la vista lo que se estaba mirando.
   Ahora queda quieto el punto que está en el centro de la zona visible, a la profundidad del elemento más cercano a ese centro.
   Si hay algo seleccionado y está a la vista, se sigue girando sobre la selección (como antes). Solo cambia la vista, nunca los datos. */
(function(root){'use strict';
/* centro de la zona visible del lienzo, sin contar lo que tapa el panel de propiedades */
function centro(){const W=cv.width,H=cv.height;let x0=0,x1=W;try{const pp=document.getElementById('pp'),r=pp.getBoundingClientRect(),k=cv.getBoundingClientRect(),vis=document.getElementById('vis177');
  if(r.width&&r.height&&getComputedStyle(pp).visibility!=='hidden'){let a=r.left,b=r.right,al=r.height;if(vis&&vis.classList.contains('on')){const v=vis.getBoundingClientRect();if(v.width){a=Math.min(a,v.left);b=Math.max(b,v.right);al=Math.max(al,v.height);}}
   const e=W/(k.width||W);a=Math.max(0,(a-k.left)*e);b=Math.min(W,(b-k.left)*e);if(b>a&&al>k.height*.5){if(a>=W-b){if(a>=160)x1=a;}else if(W-b>=160)x0=b;}}}catch(e){}
 return{x:(x0+x1)/2,y:H/2,x0,x1,H};}
const fuera=o=>{try{return!!(root.CAPOFF&&CAPOFF(o));}catch(e){return false;}};
/* punto del dibujo (sobre un tubo o una pieza) que se ve más cerca de c */
function cercano(c){let m=Infinity,w=[0,0,0];const va=(d,x,y,z)=>{if(d<m){m=d;w=[x,y,z];}};
 for(const n of S.nodes){if(fuera(n))continue;const q=P(n.x,n.y,n.z);va(Math.hypot(q[0]-c.x,q[1]-c.y),n.x,n.y,n.z);}
 for(const p of S.pipes){if(fuera(p))continue;const a=N(p.a),b=N(p.b);if(!a||!b)continue;const A=P(a.x,a.y,a.z),B=P(b.x,b.y,b.z),dx=B[0]-A[0],dy=B[1]-A[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((c.x-A[0])*dx+(c.y-A[1])*dy)/l)):0;
  va(Math.hypot(A[0]+dx*t-c.x,A[1]+dy*t-c.y),a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
 return w;}
/* se lleva w, sin cambiar su profundidad, hasta el centro de la pantalla */
function alCentro(w,c){const o=P(0,0,0),X=P(1,0,0),Y=P(0,1,0),Z=P(0,0,1),f=[X[0]-o[0],Y[0]-o[0],Z[0]-o[0]],g=[X[1]-o[1],Y[1]-o[1],Z[1]-o[1]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],q=P(...w),r=c.x-q[0],s=c.y-q[1],A=D(f,f),B=D(f,g),C=D(g,g),t=A*C-B*B;
 if(!(Math.abs(t)>1e-12*A*C))return w;const u=(C*r-B*s)/t,v=(A*s-B*r)/t;return w.map((k,i)=>k+f[i]*u+g[i]*v);}
let mem=null;/* mientras no se mueva ni se acerque la vista, el giro conserva el mismo punto: ir y volver deja todo igual */
const p0=pivot;
pivot=function(){let c;try{c=centro();const hay=(sel&&so())||(ms&&ms.length)||(typeof segOn==='function'&&segOn());
  if(hay){const w=p0(),q=P(...w);if(w.every(isFinite)&&q[0]>=c.x0&&q[0]<=c.x1&&q[1]>=0&&q[1]<=c.H){mem=null;return w;}}
  if(mem&&mem.n===S.nodes&&mem.s===V.s){const q=P(...mem.w);if(Math.hypot(q[0]-c.x,q[1]-c.y)<.75)return mem.w;}
  const w=alCentro(cercano(c),c);if(!w.every(isFinite))return p0();mem={w,s:V.s,n:S.nodes};return w;}catch(e){API.error=e.message;return p0();}};
const API=root.GIRO181={error:null,centro,/* punto del dibujo en el centro c de otra vista (visor de Psinapsis) */punto:c=>{const w=alCentro(cercano(c),c);return w.every(isFinite)?w:null;}};
})(window);
