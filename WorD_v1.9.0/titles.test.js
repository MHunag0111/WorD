const curve=require('./progression');
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean}=require('./cosmetics');const {names}=require('./ranked');
const html=fs.readFileSync('public/index.html','utf8');
test('26 titles through level 100, existing titles retained, each gated at the right XP threshold',()=>{
 assert.equal(catalog.title.length,26);assert.equal(new Set(catalog.title.map(t=>t[0])).size,26);
 assert.equal(catalog.title.at(-1)[2],100);
 for(const [name,lv] of [['Rookie',1],['Letter Hunter',3],['Word Master',6],['Lexicon Legend',12],['The Architect',18],['Word Sovereign',25]])assert.deepEqual(catalog.title.find(t=>t[0]===name),[name,name,lv]);
 for(const [name,,level] of catalog.title){assert.equal(clean({title:name},curve.xpThreshold(level)).title,name);if(level>1)assert.equal(clean({title:name},curve.xpThreshold(level)-1).title,'Rookie');}
 assert.deepEqual(JSON.parse(html.match(/catalog=(\{[^\n]+?\});\nconst guestLook/)[1]).title,catalog.title);
});
test('new titles trigger level-up rewards once, including level 100',()=>{
 const progression=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 const reward=vm.runInNewContext(html.split('// REWARD_QUEUE_START')[1].split('// REWARD_QUEUE_END')[0]+'\nrewardBatch');
 const events=progression({xp:curve.xpThreshold(100)-1},{xp:curve.xpThreshold(100)},catalog,names);const unlock=events.find(e=>e.kind==='unlock');assert.ok(unlock.items.some(i=>i.category==='title'&&i.value==='The First Word'&&i.level===100));assert.ok(reward(events).includes(unlock));assert.match(unlock.detail,/Title: The First Word/);assert.equal(progression({xp:curve.xpThreshold(100)},{xp:curve.xpThreshold(100)},catalog,names).length,0);
 const multi=progression({xp:curve.xpThreshold(28)-1},{xp:curve.xpThreshold(35)},catalog,names).find(e=>e.kind==='unlock');for(const name of ['Runeweaver','Master of Meaning','The Oracle'])assert.ok(multi.items.some(i=>i.value===name));
});
