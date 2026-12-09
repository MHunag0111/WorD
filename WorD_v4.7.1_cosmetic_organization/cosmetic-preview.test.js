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

// v4.7.1 cosmetic rarity UI regression tests.
{
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fortune=require('./fortune'),developer=require('./developer-cosmetics');
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf('function renderFortuneCosmetics('),html.indexOf('function fortuneRender('));
function render({owner=false,owned=[],appearance={}}={}){
 const f=developer.decorate({...fortune.view({}),owned},owner),calls=[];
 const el=(tag,cls='',text='')=>({tag,cls,text,children:[],dataset:{},style:{setProperty(k,v){this[k]=v}},append(...nodes){this.children.push(...nodes)}});
 const item=(g,color)=>{const a=el('div','fortune-item');a.style.setProperty('--fc',color);g.append(a);return a};
 const fortuneColors=['#b5bfcc','#79c4ff','#cf9dff','#ffda85'];
 const root=el('div');
 const fn=vm.runInNewContext(source+'\nrenderFortuneCosmetics',{el,fortuneColors,appearance,accessoryArt:(key,value)=>({key,value}),fortuneName:x=>x[0].toUpperCase()+x.slice(1),fortuneButton:(label,fn,disabled)=>({label,fn,disabled}),chooseLook:(...args)=>calls.push(args)});
 fn(root,f,f.catalog,item);return {root,f,calls,fortuneColors};
}
const cardsIn=section=>section.children[1].children.filter(x=>x.cls==='fortune-item');
test('box and event cosmetics are grouped once in four ascending rarity sections, including empty Common',()=>{
 const {root,f,fortuneColors}=render({owned:['fortunechosen','foundingplayer']});
 assert.equal(root.children.length,1);const [heading,...sections]=root.children[0].children;
 assert.equal(heading.text,'Box & official event cosmetics · 2 / 28');
 assert.deepEqual(sections.map(s=>s.children[0].text),['Common · 0 / 0 owned','Rare · 1 / 5 owned','Epic · 0 / 10 owned','Legendary · 1 / 13 owned']);
 assert.deepEqual(sections.map(s=>cardsIn(s).length),[0,5,10,13]);
 assert.equal(sections[0].children[1].children[0].text,'No Common cosmetics currently available.');
 sections.forEach((s,r)=>{assert.equal(s.dataset.rarity,String(r));assert.equal(s.style['--fc'],fortuneColors[r]);assert.deepEqual(cardsIn(s).map(c=>c.children[1].text),f.catalog.cosmetics.filter(c=>c.r===r).map(c=>c.name));});
 assert.match(html,/renderFortuneCosmetics\(root,f,cat,item\);/);
});
test('rarity grouping preserves source labels, artwork and equip behavior; developer collection remains separate',()=>{
 const {root,calls}=render({owner:true,owned:['fortunechosen','emeraldfortune','foundingplayer'],appearance:{title:'Fortune’s Chosen'}});
 assert.equal(root.children.length,2);const [collection,dev]=root.children;
 assert.equal(dev.children[0].text,'Developer Exclusive Collection · 6 / 6 owned');
 assert.equal(cardsIn(dev).length,6);assert(cardsIn(dev).every(c=>c.children[2].text.includes('Developer exclusive')));
 const cards=collection.children.slice(1).flatMap(cardsIn),find=name=>cards.find(c=>c.children[1].text===name);
 assert.equal(cards.length,28);
 assert.equal(find('Fortune’s Chosen').children[3].label,'Equipped');assert.equal(find('Fortune’s Chosen').children[3].disabled,true);
 const emerald=find('Emerald Fortune');assert.equal(emerald.children[3].disabled,false);assert.deepEqual(emerald.children[0].children[0],{key:'skin',value:'emeraldfortune'});emerald.children[3].fn();assert.deepEqual(calls,[['skin','emeraldfortune']]);
 assert.match(find('Founding Player').children[2].text,/Official giveaway only · Owned/);assert.match(find('The Forest Wanderer').children[2].text,/Relaxed Champion Box · Locked/);assert.equal(find('The Forest Wanderer').children[3].disabled,true);
});

}
