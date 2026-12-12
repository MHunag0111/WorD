'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),curve=require('./progression'),ranked=require('./ranked');
const {server}=require('./server');
test('all 94 individual crest files exist and are served; invalid divisions return 404',async()=>{
 const keys=[...ranked.ladder.map(r=>r.mark+'-'+r.division),'25'];assert.equal(new Set(keys).size,94);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{for(const key of keys){const file='public/ranks/'+key+'.webp',bytes=fs.readFileSync(file);assert.equal(bytes.toString('ascii',8,12),'WEBP');const res=await fetch(base+'/ranks/'+key+'.webp?v=250');assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes)}assert.equal((await fetch(base+'/ranks/0-V.webp')).status,404)}finally{await new Promise(r=>server.close(r))}
});
test('endgame expansion preserves family, peak, lower balances and relative order; migration runs once',()=>{
 let previous=-1;for(let rp=0;rp<=28000;rp++){const converted=curve.expandRP(rp);assert.ok(converted>previous);previous=converted;if(rp<24300)assert.equal(converted,rp);else if(rp<26350){let old=81;while(old<84&&rp>=curve.rpThreshold(old+1))old++;const index=81+3*(old-81);assert.ok(converted>=curve.rpThreshold(index)&&converted<curve.rpThreshold(index+1));}else assert.ok(converted>=curve.OMEGA_RP)}
 const p={rp:24880,peakRp:25890,rpCurve:2,stats:{xp:10028},look:{crest:24}};assert.ok(curve.migrateRank(p));assert.equal(p.rpCurve,3);assert.ok(p.rp>=25830&&p.rp<26350);assert.ok(p.peakRp>=29025&&p.peakRp<29575);assert.equal(p.stats.xp,10028);assert.equal(p.look.crest,24);const snapshot=JSON.stringify(p);assert.equal(curve.migrateRank(p),false);assert.equal(JSON.stringify(p),snapshot);
});
