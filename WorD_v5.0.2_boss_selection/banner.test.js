'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean,defaults}=require('./cosmetics'),{names}=require('./ranked'),curve=require('./progression');
const html=fs.readFileSync('public/index.html','utf8');
test('animated banners unlock at intended levels, with legacy IDs preserved',()=>{
 assert.deepEqual(catalog.banner.slice(0,5).map(x=>[x[0],x[2]]),[['plain',1],['circuit',4],['royal',8],['waves',12],['stellar',20]]);
 assert.deepEqual(catalog.banner.slice(5).map(x=>x[2]),[45,55,65,80,100]);
 for(const [id,,lv] of catalog.banner){assert.equal(clean({banner:id},curve.xpThreshold(lv)).banner,id);if(lv>1)assert.equal(clean({banner:id},curve.xpThreshold(lv)-1).banner,defaults.banner);}
 const map=vm.runInNewContext('('+html.match(/const animatedCosmetics=(\{[^\n]+\});/)[1]+')');
 assert.deepEqual(Array.from(map.banner),catalog.banner.slice(5).map(x=>x[0]));
 for(const id of map.banner)assert.ok(html.includes('.profile-banner[data-banner='+id+']'));
 assert.match(html,/id="gallery-banner"/);assert.match(html,/collectionKeys=\[[^\]]*'banner'/);assert.match(html,/case 'banner':art.append\(accessoryArt/);
 assert.match(html,/body\[data-cosmetic-motion=off\] \.profile-banner::before/);assert.match(html,/prefers-reduced-motion:reduce\)\{\.profile-banner::before\{animation:none/);
 const events=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 for(const [id,,lv] of catalog.banner.slice(5))assert.ok(events({xp:curve.xpThreshold(lv)-1},{xp:curve.xpThreshold(lv)},catalog,names).find(e=>e.kind==='unlock').items.some(i=>i.category==='banner'&&i.value===id));
});
