/* node render.js carpeta_salida [clave…]  → la imagen fija (WebP transparente) de cada equipo, hecha con el mismo visor que lo gira.
   Antes: node construir_visor.js. Con LAMINA=archivo.png guarda además una hoja de revisión. */
const fs=require('fs'),path=require('path'),{chromium}=require('/opt/node22/lib/node_modules/playwright');
const out=process.argv[2],keys=process.argv.slice(3);
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));await p.setContent('<body></body>');
await p.addScriptTag({content:fs.readFileSync(path.resolve(__dirname,'../../Modales Plataforma/vendor/extensiones3d.js'),'utf8')});
const K=keys.length?keys:await p.evaluate(()=>EXT3.claves().filter(k=>k!='chat'&&k!='ats'));
for(const k of K){const t=Date.now(),r=await p.evaluate(k=>EXT3.foto(k),k);fs.writeFileSync(path.join(out,k+'.webp'),Buffer.from(r.split(',')[1],'base64'));console.log(k,Date.now()-t,'ms');}
if(process.env.LAMINA){const im=K.map(k=>`<figure><img src="data:image/webp;base64,${fs.readFileSync(path.join(out,k+'.webp')).toString('base64')}"><figcaption>${k}</figcaption></figure>`).join('');const h=await b.newPage({viewport:{width:1500,height:400}});await h.setContent(`<style>body{margin:0;background:#33496a;color:#cde;font:14px Arial;display:grid;grid-template-columns:repeat(5,1fr)}figure{margin:4px;text-align:center}img{width:100%}</style>${im}`);await h.waitForTimeout(400);await h.screenshot({path:process.env.LAMINA,fullPage:true});}await b.close();})().catch(e=>{console.log(e);process.exit(1)});
