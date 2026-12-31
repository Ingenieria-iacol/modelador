/* NODE_PATH=<node_modules con esbuild> node construir_visor.js
   Toma el motor de Isoflux (v168, sin modificarlo) y los modelos de la galería y arma «Modales Plataforma/vendor/extensiones3d.js» */
const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const RZ=path.resolve(__dirname,'../..'),MOD=RZ+'/AppsPlataforma/CadgasV2/isoflux-src/modules/v168_render3d.js',SAL=RZ+'/Modales Plataforma/vendor/extensiones3d.js';
let s=fs.readFileSync(MOD,'utf8');const cam=(a,b)=>{if(!s.includes(a))throw Error('cambió el motor de Isoflux: '+a);s=s.replace(a,()=>b);};
/* giros libres, rótulos curvos y las pantallas de las extensiones */
cam("Array.isArray(eje)?base(eje)","Array.isArray(eje)?(Array.isArray(eje[0])?eje:base(eje))");
cam(" /* rótulos de los equipos de consumo */"," i=20;globalThis.EXT3D_CALCOS(c,R);i=60;");
cam("  /* carátula redonda, normal +z */","  franja(reg,n,g,y0,y1){const q=CALCO[reg],m=MAT.calco,A=[];for(let i=0;i<=n;i++){const[p,w]=g(i),u=q[0]+(q[2]-q[0])*i/n;A.push([vert([p[0],y0,p[1]],[w[0],0,w[1]],m,[u,q[3]]),vert([p[0],y1,p[1]],[w[0],0,w[1]],m,[u,q[1]])]);}for(let i=0;i<n;i++)idx.push(A[i][0],A[i+1][0],A[i+1][1],A[i][0],A[i+1][1],A[i][1]);return B;},");
const tramo=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('cambió el motor de Isoflux: '+a);return s.slice(i,j);};
const motor=tramo('const MAT=','/* ───────── 3 · Modelos')+tramo('const VS=','const K=[')+'\nexport{Malla,hornear,calcos,CALCO,VS,FS,V3};export const hoja=()=>hojaC;';
const modelos=fs.readFileSync(__dirname+'/modelos.js','utf8').replace('})(window);','})(globalThis);');
const dar={name:'dar',setup(b){b.onResolve({filter:/^(motor|modelos)$/},a=>({path:a.path,namespace:'dar'}));b.onLoad({filter:/.*/,namespace:'dar'},a=>({contents:a.path=='motor'?motor:modelos,loader:'js'}));}};
esbuild.build({entryPoints:[__dirname+'/visor.mjs'],bundle:true,minify:true,format:'iife',target:'es2019',charset:'utf8',outfile:SAL,plugins:[dar],banner:{js:'/* Generado por herramientas/equipos3d_extensiones/construir_visor.js: no editar aquí */'}}).then(()=>console.log(SAL,fs.statSync(SAL).size));
