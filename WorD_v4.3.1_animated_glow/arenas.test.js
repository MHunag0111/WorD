'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {formats}=require('./intensity'),{server}=require('./server');
test('all six ranked arena scenes are valid static assets with matching client entries',async()=>{
 const html=fs.readFileSync('public/index.html','utf8');const themes=JSON.parse(html.match(/const arenaThemes=(\{[^\n]+\});/)[1]);assert.deepEqual(Object.keys(themes),Object.keys(formats));assert.equal(new Set(Object.values(themes).map(t=>t.name)).size,6);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{for(const id of Object.keys(formats)){const res=await fetch(`${base}/arenas/${id}.svg?v=310`);assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/svg+xml');assert.match(await res.text(),/^<svg[^>]+viewBox="0 0 1200 600"[\s\S]*<\/svg>$/);assert.ok(html.includes(`/arenas/${id}.svg?v=310`));assert.ok(html.includes(`'arena-${id}'`));assert.ok(html.includes(`'warning-${id}'`));}assert.equal((await fetch(base+'/arenas/unknown.svg')).status,404);assert.equal((await fetch(base+'/arenas/relaxed.svg',{method:'HEAD'})).status,200)}finally{await new Promise(r=>server.close(r))}
 assert.ok(html.includes('function render(){paintArena(s);'));assert.ok(html.includes('function clearSession(){resetArena();'));assert.ok(html.includes('body[data-cosmetic-motion=off] .arena-banner'));assert.ok(html.includes('@media(prefers-reduced-motion:reduce)'));
});
