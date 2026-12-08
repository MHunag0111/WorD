const curve=require('./progression');
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean,defaults}=require('./cosmetics'),{ladder,names}=require('./ranked');
const html=fs.readFileSync('public/index.html','utf8');
test('expanded cosmetics: catalog matches browser fallback, unique IDs, level gating, vector art, legacy equipment',()=>{
 const client=JSON.parse(html.match(/catalog=(\{[^\n]+?\});\nconst guestLook/)[1]);assert.deepEqual(client,catalog);
 assert.equal(catalog.frame.length,21);assert.equal(catalog.symbol.length,26);
 for(const key of ['frame','symbol'])for(const [id,,level] of catalog[key]){
  assert.equal(catalog[key].filter(x=>x[0]===id).length,1);
  assert.equal(clean({[key]:id},curve.xpThreshold(level))[key],id);
  if(level>1)assert.equal(clean({[key]:id},curve.xpThreshold(level)-1)[key],defaults[key]);
 }
 const frames=JSON.parse(html.match(/const ornateFrames=(\{[^\n]+\});/)[1]),symbols=JSON.parse(html.match(/const legendaryPaths=(\{[^\n]+\});/)[1]);
 assert.equal(Object.keys(frames).length,17);assert.equal(frames.flame[3],"phoenix");assert.equal(Object.keys(symbols).length,19);
 for(const id of Object.keys(frames))assert.ok(id==='temporalrift'||catalog.frame.some(x=>x[0]===id));for(const id of Object.keys(symbols))assert.ok(id==='omniscience'||catalog.symbol.some(x=>x[0]===id));
 assert.equal(clean({frame:'crystal',symbol:'crown'},curve.xpThreshold(12)).frame,'crystal');
 const fn=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 const events=fn({xp:curve.xpThreshold(5)-1},{xp:curve.xpThreshold(5)},catalog,names);const items=events.find(x=>x.kind==='unlock').items;assert.ok(items.some(i=>i.value==='verdant'));assert.ok(items.some(i=>i.value==='sword'));
});
test('rank preview is populated independently of matchmaking and matches authoritative ladder',()=>{
 assert.deepEqual(JSON.parse(html.match(/const previewLadder=(\[[^\n]+\]);/)[1]),ladder);assert.equal(ladder.length,93);assert.equal(names.length,25);assert.match(html,/id="cosmeticDialog"/);assert.match(html,/function previewRank/);assert.match(html,/30,690 RP/);for(let i=0;i<25;i++)assert.ok(fs.existsSync('public/ranks/'+i+'.webp'));
});
