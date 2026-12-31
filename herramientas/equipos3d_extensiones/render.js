/* uso: node render.js carpeta_salida [clave…]  → una imagen WebP transparente por equipo, con el motor de Isoflux y sombra en el piso */
const fs=require('fs'),path=require('path'),{chromium}=require('/opt/node22/lib/node_modules/playwright');
const MOD=(process.env.ISO||'/home/user/modelador')+'/AppsPlataforma/CadgasV2/isoflux-src/modules/v168_render3d.js',out=process.argv[2],keys=process.argv.slice(3);
let s=fs.readFileSync(MOD,'utf8');const cam=(a,b)=>{if(!s.includes(a))throw Error('cambió el motor: '+a);s=s.replace(a,()=>b);};
/* la copia en memoria acepta giros libres, rótulos curvos y las pantallas de las extensiones; el archivo de Isoflux no se toca */
cam("Array.isArray(eje)?base(eje)","Array.isArray(eje)?(Array.isArray(eje[0])?eje:base(eje))");
cam(" /* rótulos de los equipos de consumo */"," i=20;root.EXT3D_CALCOS(c,R);i=60;");
cam("  /* carátula redonda, normal +z */","  franja(reg,n,g,y0,y1){const q=CALCO[reg],m=MAT.calco,A=[];for(let i=0;i<=n;i++){const[p,w]=g(i),u=q[0]+(q[2]-q[0])*i/n;A.push([vert([p[0],y0,p[1]],[w[0],0,w[1]],m,[u,q[3]]),vert([p[0],y1,p[1]],[w[0],0,w[1]],m,[u,q[1]])]);}for(let i=0;i<n;i++)idx.push(A[i][0],A[i+1][0],A[i+1][1],A[i][0],A[i+1][1],A[i][1]);return B;},");
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent('<body></body>');
await p.addScriptTag({content:s.replace("const guardado=","const guardado=")});await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'modelos.js'),'utf8')});
const K=keys.length?keys:await p.evaluate(()=>Object.keys(EXT3D));
for(const k of K){const r=await p.evaluate(k=>{const A=ISO_RENDER,S=720,q2=Math.SQRT1_2,C=A.camara([q2,q2*.5774,0,-.8165,-q2,q2*.5774]);if(!A.iniciar())return'sin gl '+A.error;
 const g=A.geometria(EXT3D[k]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],pr=v=>[dot(C.r0,v),-dot(C.up,v)],Ky=[-.4663,.7382,.4873],ym=g.v.reduce((a,v)=>Math.min(a,v[1]),1e9),so=v=>pr([v[0]-Ky[0]*(v[1]-ym)/Ky[1]*.26,ym,v[2]-Ky[2]*(v[1]-ym)/Ky[1]*.26]);
 let a=1e9,b=-1e9,c=1e9,d=-1e9;const Pts=g.v.map(so);g.v.forEach(v=>{const x=pr(v);a=Math.min(a,x[0]);b=Math.max(b,x[0]);c=Math.min(c,x[1]);d=Math.max(d,x[1]);});const kk=Math.min((S-90)/(b-a),(S-70)/(d-c));
 const o={k:'X'+k,f:EXT3D[k],u:[1,0,0],up:[0,1,0],w:[0,0,1],ax:1,kk};A.ss=2;A.pintar([o],C);const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
 const ox=S/2-(a+b)/2*kk,oy=S-34-d*kk,t=document.createElement('canvas');t.width=t.height=S;const y=t.getContext('2d');y.fillStyle='#000';y.beginPath();for(let i=0;i<g.idx.length;i+=3){const[A1,B1,C1]=[Pts[g.idx[i]],Pts[g.idx[i+1]],Pts[g.idx[i+2]]];const ar=(B1[0]-A1[0])*(C1[1]-A1[1])-(B1[1]-A1[1])*(C1[0]-A1[0]);const T=ar>0?[A1,B1,C1]:[A1,C1,B1];y.moveTo(ox+T[0][0]*kk,oy+T[0][1]*kk);y.lineTo(ox+T[1][0]*kk,oy+T[1][1]*kk);y.lineTo(ox+T[2][0]*kk,oy+T[2][1]*kk);}y.fill();
 x.filter='blur(9px)';x.globalAlpha=.42;x.drawImage(t,0,2);x.filter='none';x.globalAlpha=1;A.pegar(x,o,ox,oy);window.__c=cv;return cv.toDataURL('image/webp',.9);},k);
 if(!r.startsWith('data:'))throw Error(r);fs.writeFileSync(path.join(out,k+'.webp'),Buffer.from(r.split(',')[1],'base64'));}
/* lámina de revisión */
const im=K.map(k=>`<figure><img src="data:image/webp;base64,${fs.readFileSync(path.join(out,k+'.webp')).toString('base64')}"><figcaption>${k}</figcaption></figure>`).join('');const h=await b.newPage({viewport:{width:1560,height:400}});await h.setContent(`<style>body{margin:0;background:#101c2e;color:#cde;font:14px Arial;display:grid;grid-template-columns:repeat(${Math.min(K.length,4)},1fr)}figure{margin:4px;text-align:center}img{width:100%}</style>${im}`);await h.waitForTimeout(400);await h.screenshot({path:'/tmp/e3/lamina.png',fullPage:true});await b.close();})().catch(e=>{console.log(e);process.exit(1)});
