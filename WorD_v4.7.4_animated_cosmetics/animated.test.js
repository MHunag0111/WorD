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
 assert.match(html,/id="gallery-skin"/);assert.match(html,/id="gallery-bg"/);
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

test('every decorative frame and drawn emblem receives independent, correctly labeled motion layers',()=>{
 const make=(tag,cls='')=>({tag,cls,children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v}},classList:{add(c){this[c]=true}},setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)}});
 const source=html.slice(html.indexOf('const ornateFrames='),html.indexOf('function lookUI('));
 const labels=html.split('const animatedCosmetics=')[1].split('function victoryPalette(')[0];
 const ctx=vm.createContext({el:make,document:{createElementNS:(ns,tag)=>make(tag)},crestArt:()=>make('img','crest-img')});
 vm.runInContext(source+'\nconst animatedCosmetics='+labels,ctx);
 const render=(frame,symbol,crest)=>vm.runInContext(`emblem('W',${JSON.stringify({frame,symbol,crest})})`,ctx);
 const frameIDs=[...catalog.frame.map(e=>e[0]),'temporalrift','wingdestiny','ancientoak','prismwings','anniversaryradiance','devcrown'];
 const symbolIDs=[...catalog.symbol.map(e=>e[0]),'omniscience','arcanefortune','genesisfate','manuscript','eventgenesis','devorigin'];
 for(const id of frameIDs){const d=render(id,'initial');const layer=d.children.find(c=>c.classList['frame-motion']);assert.equal(!!layer,id!=='plain',id);assert.equal(!!vm.runInContext(`isAnimated('frame',${JSON.stringify(id)})`,ctx),id!=='plain');if(layer){assert.equal(layer.attrs['aria-hidden'],'true');assert.equal(layer.children[0].attrs.pathLength,100);}}
 for(const id of symbolIDs){const d=render('plain',id);const active=!['initial','emoji'].includes(id);assert.equal(!!d.dataset.symbolMotion,active,id);assert.equal(!!vm.runInContext(`isAnimated('symbol',${JSON.stringify(id)})`,ctx),active);assert.equal(d.children.some(c=>c.classList['emblem-symbol']),active);}
 const premium=render('wingdestiny','devorigin');assert.equal(premium.dataset.frameMotion,'grand');assert.equal(premium.dataset.symbolMotion,'grand');assert.equal(premium.children.find(c=>c.classList['frame-motion']).children.length,6);
 const crest=render('wingdestiny','devorigin',0);assert.equal(crest.dataset.symbolMotion,undefined);assert.equal(crest.children[0].cls,'crest-img');assert.equal(crest.dataset.frameMotion,'grand');
});
