'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ranked=require('./ranked'),ach=require('./achievements'),cos=require('./cosmetics'),{rankedSettings,formats,scaleRP}=require('./intensity');
function create(key,rp){const p=ranked.googleAccount(key,key);Object.assign(p,{rp,peakRp:rp,matches:1,wins:0,streak:0});return p}
function play(a,b,{format='hyper',flawless=true,natural=true,privateRanked=false,forfeit=false,tie=false}={}){const room={settings:rankedSettings(format),naturalCompletion:natural,privateRanked,players:[{rankKey:a,publicId:'a',score:40,achievementRoundWins:flawless?5:4},{rankKey:b,publicId:'b',score:tie?40:10,achievementRoundWins:0}]};ranked.settle(room,forfeit?[a]:[]);return room.rankResults.a;}
test('Dominance stacks with streak and underdog in every format; ties, incomplete matches and forfeits do not qualify',()=>{
 for(const f of Object.values(formats)){const a='stack-'+f.id,b='opponent-'+f.id;const p=create(a,100),q=create(b,1000);p.streak=2;const result=play(a,b,{format:f.id});assert.equal(result.delta,scaleRP(45,f.id));assert.deepEqual(result.bonuses,['Win streak','Underdog','Dominance']);p.streak=0;p.rp=100;q.rp=1000;assert.equal(play(a,b,{format:f.id,flawless:false}).delta,scaleRP(35,f.id));assert.ok(!play(a,b,{format:f.id,natural:false}).bonuses.includes('Dominance'));assert.equal(play(a,b,{format:f.id,forfeit:true}).delta,scaleRP(-15,f.id));assert.ok(!play(a,b,{format:f.id,tie:true}).bonuses.includes('Dominance'));}
});
test('Giant Slayer alternative, Untouchable, Ultimate Risk and secret cosmetic entitlements are server-authorized and one-time',()=>{
 const a='leader',b='challenger';const p=create(a,15000),q=create(b,100);p.streak=2;
 const first=play(a,b,{privateRanked:true});assert.equal(first.delta,120);assert.deepEqual(first.bonuses,['Win streak','Dominance']);assert.ok(p.achievements.unlocked['ultimate-risk']);assert.equal(p.achievements.topWins,1);assert.equal(p.achievements.topFlawless,1);
 for(let i=0;i<5;i++)play(a,b,{privateRanked:true});assert.equal(p.achievements.topWins,5);assert.equal(p.achievements.topFlawless,5);
 // A tied lead is not the unique global #1. The following win breaks the tie but cannot count retroactively.
 q.rp=p.rp;play(a,b);assert.equal(p.achievements.topWins,5);assert.equal(p.achievements.topFlawless,5);
 for(let i=0;i<19;i++)play(a,b);assert.equal(p.achievements.topFlawless,24);assert.ok(!p.achievements.unlocked['giant-slayer']);
 const progress=ranked.getProfile(a).achievements.items.find(x=>x.id==='giant-slayer');assert.equal(progress.alternativeProgress,24);assert.equal(progress.alternativeTarget,25);
 play(a,b);assert.ok(p.achievements.unlocked['giant-slayer']);assert.equal(p.achievements.unlocked['giant-slayer'].xp,200);
 for(let i=0;i<25;i++)play(a,b,{flawless:false});assert.equal(p.achievements.topWins,50);assert.equal(p.achievements.topFlawless,25);assert.equal(p.achievements.unlocked.untouchable.xp,750);assert.equal(ranked.customize(a,{title:'The Apex'}).look.title,'The Apex');assert.equal(ranked.customize(b,{title:'The Apex'}).look.title,'Rookie');
 const secrets=ach.catalog.filter(x=>x.category==='Secret');assert.equal(secrets.length,10);assert.ok(secrets.every(x=>x.cosmetic?.key==='title'));
 const item=secrets.find(x=>x.id==='lone-genius');const xp=p.stats.xp; // Simulate a previous, legitimate unlock already paid in v3.3.1.
 p.achievements.unlocked[item.id]={at:123,xp:item.xp};assert.equal(ranked.getProfile(a).stats.xp,xp);assert.equal(ranked.customize(a,{title:item.cosmetic.value}).look.title,item.cosmetic.value);assert.equal(ranked.customize(b,{title:item.cosmetic.value}).look.title,'Rookie');
 ranked.customize(a,{title:'Rookie'});assert.equal(ranked.customize(a,{title:item.cosmetic.value}).look.title,item.cosmetic.value);assert.equal(ranked.getProfile(a).stats.xp,xp);assert.equal(ach.rebalance(p),false);
 const locked=ranked.getProfile(b).achievements.items.filter(x=>x.hidden);assert.ok(locked.every(x=>!x.cosmetic&&!x.xp&&x.name==='???'));assert.ok(!JSON.stringify(ranked.getProfile(b).achievements).includes(item.cosmetic.value));
 const client=fs.readFileSync('public/index.html','utf8');assert.ok(!client.includes(item.cosmetic.value));const fn=client.match(/function rewardTitles\(\)\{[^\n]+\}/)[0];const data=ranked.getProfile(a).achievements;assert.ok(vm.runInNewContext(fn+'\nrewardTitles()', {accountActive:true,achievementData:data}).some(x=>x.cosmetic.value===item.cosmetic.value));assert.equal(vm.runInNewContext(fn+'\nrewardTitles()', {accountActive:false,achievementData:data}).length,0);assert.match(client,/el\('strong','tier-heading','Achievement titles'\)/);assert.match(client,/\$\('titleGallery'\)\.append\(section\)/);
});
