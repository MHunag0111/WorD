'use strict';
// Build a static frontend only. No backend credentials are needed or published.
const fs=require('node:fs'); const path=require('node:path');
const game=process.argv[2]; if(!['word','chem'].includes(game))throw Error('Use word or chem');
const backend='https://word-p3p5.onrender.com';
function origin(value,fallback){if(!value)return fallback;const u=new URL(value);if(u.protocol!=='https:'||u.origin!==value.replace(/\/$/,''))throw Error('Use HTTPS origin only');return u.origin;}
const word=origin(process.env.WORD_SITE_ORIGIN,backend), chem=origin(process.env.CHEM_SITE_ORIGIN,backend+'/chem');
const src=path.join(__dirname,'public'), dst=path.join(__dirname,'frontend-dist');fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst,{recursive:true});
const copy=(name)=>fs.cpSync(path.join(src,name),path.join(dst,name),{recursive:true});
const write=(s)=>fs.writeFileSync(path.join(dst,'index.html'),s.replaceAll('href="/privacy"','href="/privacy.html"'));
copy('privacy.html');
if(game==='word'){
 for(const name of fs.readdirSync(src))if(!['index.html','chem','privacy.html'].includes(name))copy(name);
 write(fs.readFileSync(path.join(src,'index.html'),'utf8').replaceAll(backend+'/',word+'/').replaceAll('href="/chem"',`href="${chem}"`));
}else{
 copy('chem');
 for(const name of ['favicon.ico','favicon.png'])fs.copyFileSync(path.join(src,'chem',name),path.join(dst,name));
 // Avoid a second static copy of the CheM entry page. Keep its JS/CSS paths.
 fs.rmSync(path.join(dst,'chem','index.html'));
 write(fs.readFileSync(path.join(src,'chem','index.html'),'utf8').replaceAll('href="/"',`href="${word}/"`).replaceAll('href="/chem"','href="/"'));
}
console.log(`Built ${game} frontend into frontend-dist`);
