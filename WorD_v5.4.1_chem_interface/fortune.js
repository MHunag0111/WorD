'use strict';
const crypto=require('node:crypto');
const MIN=60000,DAY=86400000;
const rarity=['Common','Rare','Epic','Legendary'];
const ordinary={common:[75,22,3,0],rare:[35,50,14,1],epic:[10,35,45,10],legendary:[0,0,50,50]};
const arenas={relaxed:[30,80,18,2,0],tactical:[60,60,34,6,0],standard:[120,40,45,14,1],rapid:[240,20,45,30,5],blitz:[480,5,35,45,15],hyper:[720,0,20,50,30]};
// No Common gameplay cards exist: transfer that probability to XP.
const weights=[[80,0,20,0],[40,30,20,10],[25,30,25,20],[15,30,25,30]];
const cards=Object.fromEntries([
 ['accelerator','XP Accelerator',1,'×1.5 gameplay XP for 30 minutes'],['double','Double Experience',2,'×2 gameplay XP for 15 minutes'],['triple','Triple Ascension',3,'×3 gameplay XP for your next completed match'],['protector','Rank Protector',2,'25% less RP loss, up to 10 RP'],['guardian',"Guardian’s Blessing",3,'50% less RP loss, up to 15 RP'],['scholar','Vocabulary Scholar',1,'+5 XP per solved round next match'],['precision','Perfect Precision',2,'+10 XP per first answer next match'],['victory','Victory Blessing',1,'+50 XP for a multiplayer victory next match'],['traveler','Time Traveler',1,'+15 seconds per round next Solo Practice'],['oracle',"Oracle’s Vision",2,'3 private hints next Solo Practice'],['pass','Cosmetic Pass',3,'24-hour trial of a level-based cosmetic'],['shard','Time Shard',0,'Remove 30 minutes'],['crystal','Time Crystal',1,'Remove 2 hours'],['breaker','Chrono Breaker',2,'Remove 6 hours'],['annihilator','Time Annihilator',3,'Instantly unlock a Champion Box'],['acceleration','Temporal Acceleration',2,'Halve the remaining unlock time of one box'],['parallel','Parallel Universe',3,'Unlock two boxes at once for 24 hours'],['vault',"Fortune’s Vault",3,'One extra storage slot for seven days']
].map(([id,name,r,description])=>[id,{id,name,r,description,unlock:['shard','crystal','breaker','annihilator','acceleration','parallel','vault'].includes(id)}]));
const cosmetics=[
 ['fortunechosen',"Fortune’s Chosen",'title',1],['wildcardtitle','The Wildcard','title',2],['fatebreaker','Fatebreaker','title',3],['emeraldfortune','Emerald Fortune','skin',3],['goldobsidian','Golden Obsidian','skin',2],['arcanefortune','Arcane Fortune','symbol',2],['wingdestiny','Wings of Destiny','frame',3],['celestialfortune','Celestial Fortune','banner',3],['fractureduniverse','Fractured Universe','bg',3],['genesisfate','The Genesis of Fate','symbol',3],['forestwanderer','The Forest Wanderer','title',1,'relaxed'],['ancientoak','Ancient Oak','frame',2,'relaxed'],['archivist','The Archivist','title',1,'tactical'],['manuscript','Sacred Manuscript','symbol',2,'tactical'],['gladiator','The Gladiator','title',1,'standard'],['royaltile','Royal Regalia','skin',2,'standard'],['crystalphantom','The Crystal Phantom','title',2,'rapid'],['prismwings','Prismatic Wings','frame',3,'rapid'],['hellfireking','The Hellfire King','title',2,'blitz'],['infernalbanner','Infernal Banner','banner',3,'blitz'],['abysssovereign','The Abyssal Sovereign','title',3,'hyper'],['celestialrift','Celestial Rift','bg',3,'hyper']
].map(([id,name,key,r,arena])=>({id,name,key,r,arena,value:key==='title'?name:id}));
// Event-only collectibles never enter random box drop pools.
const eventCosmetics=[['foundingplayer','Founding Player','title',3],['eventgenesis','Genesis','symbol',3],['anniversaryradiance','Anniversary Radiance','frame',3],['fortunefestival','Fortune Festival','banner',2],['developertribute','Developer’s Tribute','skin',2],['eternallegacy','Eternal Legacy','bg',3]].map(([id,name,key,r])=>({id,name,key,r,event:true,value:key==='title'?name:id}));
// Shop-only permanent cosmetics; excluded from random drops and giveaways.
const shopCosmetics=[
 ['shopauroratile','Aurora Mosaic','skin',2],
 ['shopstarbanner','Starlight Archive','banner',3],
 ['shopmoonbg','Moonlit Atlas','bg',3],
 ['shopsabletile','Gilded Eclipse','skin',3],
 ['shopopalbanner','Opaline Horizon','banner',2],
 ['shopdawnbg','Crystalline Dawn','bg',3]
].map(([id,name,key,r])=>({id,name,key,r,value:id,shopExclusive:true}));
const arcadeCosmetics=[
 ['arcadeclover','Lucky Clover','symbol',1,'Rare'],
 ['arcadeillusion','Fortune’s Illusion','skin',2,'Epic'],
 ['arcadeincarnate','Fortune Incarnate','frame',3,'Legendary'],
 ['arcadearchitect','Architect of Destiny','title',3,'Mythic']
].map(([id,name,key,r,arcadeTier])=>({id,name,key,r,arcadeTier,arcadeExclusive:true,value:key==='title'?name:id}));
const seasonalCosmetics=require('./seasonal').cosmetics;
const allCosmetics=[...seasonalCosmetics,...cosmetics,...eventCosmetics,...shopCosmetics,...arcadeCosmetics];
function init(p){return p.fortune??={boxes:{},champions:[],cards:{},owned:[],effects:{},history:[],events:{},daily:{},trial:null};}
const day=t=>new Date(t).toISOString().slice(0,10);
const week=t=>{const d=new Date(t);return day(t-((d.getUTCDay()+6)%7)*DAY)};
function log(f,text,at=Date.now()){f.history.unshift({text,at});f.history=f.history.slice(0,50)}
function grant(p,type,at=Date.now()){const f=init(p);if((f.boxes[type]||0)>=100)return false;f.boxes[type]=(f.boxes[type]||0)+1;log(f,'Earned '+type+' Surprise Box',at);return true}
function once(p,key,type,at=Date.now()){const f=init(p);if(f.events[key])return false;f.events[key]=true;return grant(p,type,at)}
function achievement(p,ids,at=Date.now()){const catalog=require('./achievements').catalog;for(const id of ids){const a=catalog.find(x=>x.id===id);if(a?.rarity==='Mythic'||a?.rarity==='Divine')once(p,'ach:'+id,a.rarity==='Divine'?'legendary':'epic',at)}}
function capacity(f,at){return 4+(f.effects.vault>at?1:0)}
function completed(p,r,player,winners,wasDaily,weekly,at=Date.now()){if(!r.naturalCompletion||r.moderationCancelled||r.settings.kids)return;const f=init(p);if(r.settings.mode==='daily'&&r.dailyCompleted&&!wasDaily){once(p,'daily:'+r.day,'common',at);if(weekly)once(p,'week:'+require('./daily-week').weekDays(r.day)[0],'epic',at)}if(r.players.length>=2&&r.players.every(x=>x.accountKey)&&new Set(r.players.map(x=>x.accountKey)).size===r.players.length&&player.solved>0){if(f.daily.date!==day(at))f.daily={date:day(at),matches:0,champions:0,pairs:{}};f.daily.matches=(f.daily.matches||0)+1;if(f.daily.matches===5)once(p,'multiplayer:'+day(at),'common',at)}if(player.fortune?.victory&&winners.includes(player.publicId)&&r.players.length>=2&&player.solved>0)p.stats.xp+=50;if(player.fortune?.triple)p.stats.xp+=2*(player.fortuneBase||0)}
function ranked(p,r,player,won,eligible,oldMark,newMark,at=Date.now()){if(!eligible)return;const f=init(p);if(newMark>oldMark)for(let i=oldMark+1;i<=newMark;i++)once(p,'rank:'+i,'rare',at);if(!won)return;if(f.daily.date!==day(at))f.daily={date:day(at),matches:0,champions:0,pairs:{}};f.daily.pairs??={};const opponents=r.players.filter(x=>x!==player).map(x=>x.rankKey);if(f.daily.champions>=5||opponents.some(k=>(f.daily.pairs[k]||0)>=3)||f.champions.length>=capacity(f,at))return;for(const k of opponents)f.daily.pairs[k]=(f.daily.pairs[k]||0)+1;f.daily.champions=(f.daily.champions||0)+1;const type=r.settings.rankFormat||'standard';const box={id:crypto.randomBytes(12).toString('hex'),type,earned:at,readyAt:null};f.champions.push(box);r.championBoxes??={};r.championBoxes[player.publicId]=box;log(f,'Earned '+type+' Champion Box',at)}
function draw(weights,rng){let n=rng(100);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i}throw Error('Invalid reward weights')}
function pick(pool,rng){return pool[rng(pool.length)]}
function roll(p,distribution,arena,at,rng=crypto.randomInt){const f=init(p),r=draw(distribution,rng),t=draw(weights[r],rng);let result;if(t===0){const xp=[25,75,150,250][r];p.stats.xp+=xp;result={type:'xp',name:'+'+xp+' XP',description:'Instant experience',r,xp}}else if(t===1||t===2){const c=pick(Object.values(cards).filter(c=>c.r===r&&c.unlock===(t===2)),rng);f.cards[c.id]=(f.cards[c.id]||0)+1;result={...c,type:'card'}}else{const c=pick(cosmetics.filter(c=>c.r===r&&(!c.arena||c.arena===arena)),rng);if(f.owned.includes(c.id)){const xp=[0,25,50,100][r];p.stats.xp+=xp;result={...c,type:'duplicate',description:'Already owned · +'+xp+' XP',xp}}else{f.owned.push(c.id);result={...c,type:'cosmetic',description:'Permanent cosmetic · '+c.key}}}log(f,result.name+(result.type==='duplicate'?' (duplicate)':''),at);return result}
function allowed(p,key,value,at=Date.now()){const f=p.fortune;if(!f)return false;return allCosmetics.some(c=>c.key===key&&c.value===value&&f.owned.includes(c.id))||!!(f.trial&&f.trial.until>at&&f.trial.key===key&&f.trial.value===value)}
function cleanTrial(p,at=Date.now()){const f=p.fortune;if(f?.trial&&f.trial.until<=at){const t=f.trial;f.trial=null;if(p.look?.[t.key]===t.value&&require('./progression').xpLevel(p.stats.xp)<t.min&&p.legacyCosmetics?.[t.key]!==t.value)p.look[t.key]=require('./cosmetics').defaults[t.key];return true}return false}
function view(p,at=Date.now()){const f=init(p);return {boxes:f.boxes,champions:f.champions,cards:f.cards,owned:f.owned,effects:f.effects,history:f.history,trial:f.trial,capacity:capacity(f,at),catalog:{cards,cosmetics:allCosmetics,ordinary,arenas,weights,rarity}}}
function use(p,b,at=Date.now(),rng=crypto.randomInt){const f=init(p),op=b.operation;let rewards=[];const box=f.champions.find(x=>x.id===b.box);const spend=id=>{if(!Object.hasOwn(cards,id)||!(f.cards[id]>0))throw Error('Card not owned');require('./economy').consumeCardLots(p,id,1);f.cards[id]--;};if(op==='open'){if(!Object.hasOwn(ordinary,b.type)||!(f.boxes[b.type]>0))throw Error('Box not owned');f.boxes[b.type]--;rewards=[roll(p,ordinary[b.type],null,at,rng)]}else if(op==='start'){if(!box||box.readyAt!==null)throw Error('Choose a sealed box');if(f.champions.filter(x=>x.readyAt>at).length>=(f.effects.parallel>at?2:1))throw Error('Another box is unlocking');box.readyAt=at+arenas[box.type][0]*MIN}else if(op==='openChampion'){if(!box||box.readyAt===null||box.readyAt>at)throw Error('Box is not ready');f.champions=f.champions.filter(x=>x!==box);rewards=Array.from({length:3},()=>roll(p,arenas[box.type].slice(1),box.type,at,rng))}else if(op==='activate'){const id=b.card,c=Object.hasOwn(cards,id)?cards[id]:null;if(!c||!(f.cards[id]>0))throw Error('Card not owned');if(['shard','crystal','breaker','annihilator','acceleration'].includes(id)){if(!box||box.readyAt===null||box.readyAt<=at)throw Error('Choose a box currently unlocking');spend(id);const reduction={shard:30*MIN,crystal:120*MIN,breaker:360*MIN,annihilator:Infinity,acceleration:Math.ceil((box.readyAt-at)/2)}[id];box.readyAt=Math.max(at,box.readyAt-reduction)}else if(id==='parallel'||id==='vault'){if(f.effects[id]>at)throw Error('Effect already active');spend(id);f.effects[id]=at+(id==='parallel'?DAY:7*DAY)}else if(id==='pass'){if(f.trial?.until>at)throw Error('A cosmetic trial is already active');const item=require('./cosmetics').catalog[b.key]?.find(x=>x[0]===b.value);if(!item||!['title','skin','bg','frame','banner','symbol'].includes(b.key)||item[2]<=require('./progression').xpLevel(p.stats.xp))throw Error('Choose a locked level cosmetic');spend(id);f.trial={key:b.key,value:b.value,min:item[2],until:at+DAY}}else if(id==='accelerator'||id==='double'){if(f.effects.xpUntil>at||f.effects.triple)throw Error('XP multiplier already active');spend(id);f.effects.xpUntil=at+(id==='accelerator'?30:15)*MIN;f.effects.xpMultiplier=id==='accelerator'?1.5:2}else{if(f.effects[id]||(['protector','guardian'].includes(id)&&(f.effects.protector||f.effects.guardian))||(id==='triple'&&f.effects.xpUntil>at))throw Error('Effect already active');spend(id);f.effects[id]=true}log(f,'Activated '+c.name,at)}else throw Error('Unknown reward action');return {rewards,fortune:view(p,at)}}
// Batch opening is one atomic inventory transaction. Individual rolls and LC accounting
// remain identical to opening each box separately, including purchased-box protections.
function batchOpen(p,b,at=Date.now(),rng=crypto.randomInt){
 const f=init(p),op=b.operation;
 if(typeof b.order!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(b.order))throw Error('Invalid batch reference.');
 let actions,key;
 if(op==='openBatch'){
  if(typeof b.type!=='string'||!Object.hasOwn(ordinary,b.type)||!Number.isSafeInteger(b.quantity)||b.quantity<1||b.quantity>100)throw Error('Invalid batch quantity or box type.');
  key=JSON.stringify([op,b.type,b.quantity]);actions=Array.from({length:b.quantity},()=>({operation:'open',type:b.type}));
 }else if(op==='openChampionBatch'){
  if(!Array.isArray(b.boxes)||b.boxes.length<1||b.boxes.length>5||b.boxes.some(id=>typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id))||new Set(b.boxes).size!==b.boxes.length)throw Error('Invalid batch selection.');
  key=JSON.stringify([op,...b.boxes]);actions=b.boxes.map(box=>({operation:'openChampion',box}));
 }else throw Error('Unknown batch action.');
 const past=f.batchReceipts?.find(x=>x.order===b.order);
 if(past){if(past.key!==key)throw Error('Batch reference already used.');return {...past.result,fortune:view(p,at)}}
 if(op==='openBatch'&&(f.boxes[b.type]||0)<b.quantity)throw Error('Not enough boxes for this batch.');
 if(op==='openChampionBatch'&&actions.some(a=>!f.champions.some(x=>x.id===a.box&&Object.hasOwn(arenas,x.type)&&typeof x.readyAt==='number'&&x.readyAt<=at)))throw Error('A selected Champion Box is not ready or is no longer owned.');
 const e=require('./economy'),work={...p,...structuredClone({stats:p.stats,fortune:f,economy:p.economy})};e.init(work,at);
 const result={rewards:[],lc:0,boxesOpened:actions.length};
 for(const action of actions){
  const before=work.stats.xp,purchased=action.operation==='open'&&(work.economy.purchased[action.type]||0)>0;
  const opened=use(work,action,at,rng);result.lc+=e.boxReward(work,action,opened,before,purchased,at,rng);result.rewards.push(...opened.rewards);
 }
 // Commit only when every roll succeeds. Retain a bounded replay receipt for safe retries.
 work.fortune.batchReceipts=[{order:b.order,key,result},...(work.fortune.batchReceipts||[])].slice(0,10);
 p.stats=work.stats;p.economy=work.economy;p.fortune=work.fortune;
 return {...result,fortune:view(p,at)};
}
function startMatch(p,r,player,at=Date.now()){if(!p?.google||r.settings.kids||player.fortuneMatch===r.matchId)return;const f=init(p);player.fortuneMatch=r.matchId;player.fortune={};player.fortuneBase=0;for(const id of ['triple','scholar','precision','victory','traveler','oracle','protector','guardian']){if(!f.effects[id])continue;if(['traveler','oracle'].includes(id)&&r.settings.mode!=='solo')continue;if(id==='victory'&&r.players.length<2)continue;if(['protector','guardian'].includes(id)&&!r.ranked)continue;player.fortune[id]=true;if(!['protector','guardian'].includes(id))delete f.effects[id]}if(player.fortune.oracle)player.fortune.hints=3;if(player.fortune.traveler)r.settings.seconds+=15}
function roundXP(p,player,base,first,at=Date.now(),solved=true){const f=init(p),fx=player.fortune||{};let extra=0;if(fx.triple)player.fortuneBase=(player.fortuneBase||0)+base;else if(f.effects.xpUntil>at)extra=Math.round(base*(f.effects.xpMultiplier-1));return base+extra+(fx.scholar&&solved?5:0)+(fx.precision&&first?10:0)}
function protect(p,player,delta,eligible,at=Date.now()){if(!eligible||delta>=0)return delta;const f=init(p),id=player.fortune?.guardian?'guardian':player.fortune?.protector?'protector':null;if(!id||!f.effects[id])return delta;const w=week(at);if(f.protectionWeek!==w){f.protectionWeek=w;f.protectionUsed=0}if(f.protectionUsed>=2)return delta;const saved=Math.min(id==='guardian'?15:10,Math.round(-delta*(id==='guardian'?.5:.25)));if(!saved)return delta;f.protectionUsed++;delete f.effects[id];log(f,'RP protection saved '+saved+' RP',at);return delta+saved}
module.exports={init,grant,achievement,completed,ranked,view,use,batchOpen,allowed,cleanTrial,startMatch,roundXP,protect,cards,cosmetics,eventCosmetics,seasonalCosmetics,shopCosmetics,arcadeCosmetics,ordinary,arenas,weights};
