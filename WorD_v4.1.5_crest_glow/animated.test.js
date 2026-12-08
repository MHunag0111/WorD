'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean,defaults}=require('./cosmetics'),{names}=require('./ranked'),curve=require('./progression');
const html=fs.readFileSync('public/index.html','utf8');
test('tile and background expansion is level gated with matching preview and wallpaper rules',()=>{
 assert.equal(catalog.skin.length,17);assert.equal(catalog.bg.length,16);
 for(const key of ['skin','bg'])for(const [id,,lv] of catalog[key]){
  assert.equal(catalog[key].filter(e=>e[0]===id).length,1);
  assert.equal(clean({[key]:id},curve.xpThreshold(lv))[key],id);
  if(lv>1)assert.equal(clean({[key]:id},curve.xpThreshold(lv)-1)[key],defaults[key]);
  if(id!=='classic')assert.ok(html.includes(key==='skin'?'.tile.'+id:'[data-bg='+id+']'));
 }
 assert.match(html,/id="galleryTiles"/);assert.match(html,/id="galleryBackgrounds"/);
 assert.match(html,/data-cosmetic-motion=off/);assert.match(html,/prefers-reduced-motion:reduce/);
 assert.match(html,/kidsEdition\|\|skin==='classic'/);
});
test('animated cosmetics are high-level unlocks, recognized in rewards without changing XP',()=>{
 const map=vm.runInNewContext(html.match(/const animatedCosmetics=(\{[^\n]+\});/)[1]?'('+html.match(/const animatedCosmetics=(\{[^\n]+\});/)[1]+')':'{}');
 for(const [key,items] of Object.entries(map))for(const id of items){assert.ok(catalog[key].find(e=>e[0]===id&&e[2]>=45));}
 const events=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 const out=events({xp:curve.xpThreshold(100)-1},{xp:curve.xpThreshold(100)},catalog,names);
 const unlocks=out.find(e=>e.kind==='unlock').items;
 assert.ok(unlocks.some(i=>i.category==='skin'&&i.value==='genesis'));
 assert.ok(unlocks.some(i=>i.category==='bg'&&i.value==='genesis'));
});
