'use strict';
const seasonal=require('./seasonal');
const crypto=require('node:crypto'),curve=require('./progression');
const BOX_PRICES={common:2500,rare:7500,epic:20000,legendary:60000};
const BOX_RESALE={common:1000,rare:3000,epic:8000,legendary:24000};
const CARD_RESALE=[250,1000,4000,15000];
const BOX_RANGES={common:[100,500],rare:[500,1500],epic:[1500,5000],legendary:[5000,15000]};
const STREAK={3:500,5:1500,10:5000,15:10000,25:25000,50:100000};
const PROMOTIONS={3:1000,6:2500,12:5000,16:10000,17:20000,20:50000,25:100000};
const LEVELS={5:1000,10:2000,20:5000,30:7500,50:15000,75:20000,100:25000};
const day=at=>new Date(at).toISOString().slice(0,10);
const week=at=>require('./daily-week').weekDays(day(at))[0];
const number=x=>Math.max(0,Math.floor(Number(x)||0));
function init(p,at=Date.now(),mark=0){if(p.economy?.version===1)return p.economy;const n=number(p.stats?.xp)*10; p.economy={version:1,balance:0,earned:0,spent:0,history:[],purchased:{},peakMark:mark,peakLevel:curve.xpLevel(p.stats?.xp),streak:0,day:null,week:null,milestones:{...(p.lexicon?.earned||{})},orders:[]};if(n)credit(p,n,'Launch grant · existing XP',at);return p.economy}
function change(p,delta,reason,at=Date.now()){const e=init(p,at);if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(e.balance+delta)||e.balance+delta<0||!Number.isSafeInteger((delta>0?e.earned:e.spent)+Math.abs(delta)))throw Error('Invalid amount or insufficient LC.');if(!delta)return 0;e.balance+=delta;if(delta>0)e.earned+=delta;else e.spent-=delta;e.history.unshift({delta,reason,at,balance:e.balance});e.history=e.history.slice(0,100);return delta}
function credit(p,n,reason,at=Date.now()){return change(p,n,reason,at)}
function xp(p,n,reason,at=Date.now()){if(n>0)return credit(p,number(n)*10,reason,at);return 0}
function calendar(p,at){const e=init(p,at),d=day(at),w=week(at);if(e.day?.date!==d)e.day={date:d,wins:0,pairs:{},first:false,mission:false};if(e.week?.date!==w)e.week={date:w,solved:0,mission:false};return e}
function level(p,at=Date.now()){const e=init(p,at),l=curve.xpLevel(p.stats.xp);for(const [k,v] of Object.entries(LEVELS))if(+k>e.peakLevel&&+k<=l)credit(p,v,'Level '+k+' milestone',at);e.peakLevel=Math.max(e.peakLevel,l)}
function promotion(p,mark,at=Date.now()){const e=init(p,at);for(let i=e.peakMark+1;i<=mark;i++)credit(p,PROMOTIONS[i]||500,'First major rank promotion · '+i,at);e.peakMark=Math.max(e.peakMark,mark)}
function solved(p,at=Date.now()){seasonal.solved(require('./fortune').init(p),at);const e=calendar(p,at);e.week.solved++;if(e.week.solved>=20&&!e.week.mission){e.week.mission=true;credit(p,2500,'Weekly mission · 20 solved rounds',at)}}
function discoveries(p,list,at=Date.now()){for(const x of list||[]){const value={Legendary:300,Mythic:1000}[x.rarity];if(value)credit(p,value,'New '+x.rarity+' word · '+x.word,at)}}
function collection(p,at=Date.now()){const e=init(p,at);for(const k of Object.keys(p.lexicon?.earned||{}))if(!Object.hasOwn(e.milestones,k)){e.milestones[k]=true;credit(p,2500,'Collection milestone · '+k,at)}}
function victory(p,r,player,winners,at=Date.now()){const e=calendar(p,at);if(!r.naturalCompletion||r.moderationCancelled||r.moderationWinners||r.competitionCancelled||r.settings.kids||['solo','daily','coop'].includes(r.settings.mode)||r.players.length<2||!r.players.every(x=>x.accountKey)||new Set(r.players.map(x=>x.accountKey)).size!==r.players.length)return 0;
 if(!winners.includes(player.publicId)||winners.length===r.players.length||!(player.solved>0)){e.streak=0;return 0}const peers=r.players.filter(x=>x!==player).map(x=>x.accountKey);if(e.day.wins>=10||peers.some(k=>(e.day.pairs[k]||0)>=5))return 0;for(const k of peers)e.day.pairs[k]=(e.day.pairs[k]||0)+1;e.day.wins++;e.streak++;const base=!r.ranked?200:r.settings.mode==='team'?400:r.settings.mode==='boss'?(r.competition?.boss===player.publicId?800:500):500;const n=r.ranked?Math.round(base*require('./intensity').format(r.settings.rankFormat).multiplier):base;credit(p,n,'Match victory',at);if(!e.day.first){e.day.first=true;credit(p,1000,'First victory of the day',at)}if(e.day.wins>=3&&!e.day.mission){e.day.mission=true;credit(p,1500,'Daily mission · 3 victories',at)}if(STREAK[e.streak])credit(p,STREAK[e.streak],e.streak+'-win streak',at);return n}
function login(p,reward,at=Date.now()){seasonal.login(require('./fortune').init(p),at);xp(p,reward.xp,'Daily login XP',at);credit(p,[200,400,700,1000,1800,3000,5000][reward.day-1],'Daily login bonus',at);level(p,at)}
// Shop rotation uses Taiwan time only; existing XP, missions and login calendars are unchanged.
const SHOP_DAY=86400000,SHOP_OFFSET=8*3600000;
function shopClock(at){
 const local=at+SHOP_OFFSET,dayIndex=Math.floor(local/SHOP_DAY),weekday=new Date(local).getUTCDay(),weekIndex=Math.floor((dayIndex+3)/7);
 return {date:day(local),week:week(local),weekIndex,dailyReset:(dayIndex+1)*SHOP_DAY-SHOP_OFFSET,weeklyReset:(dayIndex+7-((weekday+6)%7))*SHOP_DAY-SHOP_OFFSET};
}
function shop(p,at=Date.now()){
 const f=require('./fortune'),owned=f.init(p).owned,clock=shopClock(at),d=clock.date,w=clock.week;
 const cosmetic=c=>({id:'cosmetic:'+c.id,name:c.name,kind:'cosmetic',key:c.key,value:c.value,price:[5000,15000,50000,150000][c.r],owned:owned.includes(c.id),rarity:['common','rare','epic','legendary'][c.r]});
 const items=[...Object.entries(BOX_PRICES).map(([id,price])=>({id:'box:'+id,name:id[0].toUpperCase()+id.slice(1)+' Surprise Box',kind:'box',price,owned:false,rarity:id})),...f.cosmetics.filter(c=>!c.arena).map(cosmetic)];
 const hash=s=>crypto.createHash('sha256').update('word-shop-v3:'+s).digest().readUInt32BE(0);
 const ranked=(pool,seed)=>[...pool].sort((a,b)=>hash(seed+':'+a.id)-hash(seed+':'+b.id)||a.id.localeCompare(b.id));
 const discount=(item,seed,section='daily')=>{if(!item)return;item.regularPrice=item.price;item.discount=10+hash(seed+':'+item.id)%31;item.price=Math.floor(item.price*(100-item.discount)/100);item.deal=true;item.section=section;};
 // Prefer unowned items, including Champion cosmetics, instead of showing an empty wall of owned items.
 // Keep today's purchases in the selection so purchasing an offer does not instantly refill it.
 discount(ranked(items.filter(x=>x.kind==='box'),d+':box')[0],d);
 const arena=f.cosmetics.filter(c=>c.arena).map(cosmetic),featured=ranked(arena,w+':weekly')[0];
 if(featured){discount(featured,w,'weekly');items.push(featured)}
 const todayBought=new Set((p.economy?.orders||[]).filter(o=>o.operation!=='sell'&&shopClock(o.at).date===d).map(o=>o.id));
 const eligible=c=>!c.owned||todayBought.has(c.id);
 const normal=[...items.filter(x=>x.kind==='cosmetic'&&x!==featured),...arena.filter(c=>c!==featured)].filter(eligible);
 const daily=ranked(normal,d+':cosmetics').slice(0,3);
 for(const item of daily){discount(item,d);if(!items.includes(item))items.push(item)}
 if(hash(d+':special')%100<15){
  const special=ranked(arena.filter(c=>c!==featured&&!daily.includes(c)&&eligible(c)),d+':special-item')[0];if(special){discount(special,d);special.limited=true;items.push(special)}
 }
 // Two alternating sets of three exclusive cosmetics. Ownership lasts permanently.
 const offset=((clock.weekIndex%2)+2)%2*3;
 for(const c of f.shopCosmetics.slice(offset,offset+3)){const item=cosmetic(c);item.section='exclusive';item.exclusive=true;item.deal=true;items.push(item)}
 return [...items,...seasonal.offers(f.init(p),at)];
}
function purchase(p,id,order,at=Date.now(),quote){const e=init(p,at);if(typeof order!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(order))throw Error('Invalid purchase reference.');const previous=e.orders.find(x=>x.order===order);if(previous){if(previous.operation==='sell'||previous.id!==id)throw Error('Purchase reference already used.');return previous}const item=shop(p,at).find(x=>x.id===id);if(!item||item.owned)throw Error('Item unavailable or already owned.');if(quote!==undefined&&quote!==item.price)throw Error('Shop price changed. Refresh and try again.');const f=require('./fortune').init(p),key=id.split(':')[1];if(item.kind==='box'&&(f.boxes[key]||0)>=100)throw Error('Box inventory is full.');change(p,-item.price,'Shop · '+item.name,at);if(item.kind==='box'){f.boxes[key]=(f.boxes[key]||0)+1;e.purchased[key]=(e.purchased[key]||0)+1}else f.owned.push(key);seasonal.purchased(f,key,at);const receipt={id,order,price:item.price,at};e.orders=[receipt,...e.orders].slice(0,100);return receipt}
function boxReward(p,b,result,oldXP,purchased,at=Date.now(),rng=crypto.randomInt){if(!['open','openChampion'].includes(b.operation))return 0;const e=init(p,at);if(purchased){e.purchased[b.type]=Math.max(0,(e.purchased[b.type]||0)-1);for(const r of result.rewards||[])if(r.type==='card')trackPurchasedCard(p,r,b.type);return 0}let n=xp(p,p.stats.xp-oldXP,'Earned box XP',at);for(const r of result.rewards||[]){if(r.type==='duplicate')n+=credit(p,[50,150,350,750][r.r]||50,'Duplicate cosmetic',at);if(rng(100)<25){const [lo,hi]=BOX_RANGES[b.type]||Object.values(BOX_RANGES)[r.r]||BOX_RANGES.common;const amount=rng(lo,hi+1);n+=credit(p,amount,'Box LC bonus',at);r.description+=' · +'+amount.toLocaleString()+' LC'}}level(p,at);return n}
// Only unopened ordinary boxes and unused, catalogued cards enter the exchange.
function trackPurchasedCard(p,reward,type){
 const card=require('./fortune').cards[reward.id],cap=BOX_RESALE[type];
 if(!card||!cap||cap>=CARD_RESALE[card.r])return;
 const e=init(p),all=e.discountedCards??={},lots=all[card.id]??={};
 lots[cap]=(lots[cap]||0)+1;
}
function discountedLots(p,id,count,price){
 const raw=p.economy?.discountedCards?.[id]||{},lots=[];let left=count;
 for(const [rate,n] of Object.entries(raw).sort((a,b)=>Number(a[0])-Number(b[0]))){
  const unit=Number(rate),qty=Math.min(left,number(n));
  if(!Number.isSafeInteger(unit)||unit<=0||unit>=price||!qty)continue;
  lots.push({price:unit,count:qty});left-=qty;
 }
 return lots;
}
function consumeCardLots(p,id,qty){
 const tracked=p.economy?.discountedCards?.[id];if(!tracked)return;
 for(const rate of Object.keys(tracked).sort((a,b)=>Number(a)-Number(b))){
  const n=Math.min(qty,number(tracked[rate]));tracked[rate]-=n;qty-=n;
  if(!tracked[rate])delete tracked[rate];if(!qty)break;
 }
 if(!Object.keys(tracked).length)delete p.economy.discountedCards[id];
}
function exchange(p){
 const fortune=require('./fortune'),f=fortune.init(p),items=[];
 for(const [type,price] of Object.entries(BOX_RESALE)){
  const count=number(f.boxes[type]);if(count)items.push({id:'box:'+type,kind:'box',name:type[0].toUpperCase()+type.slice(1)+' Surprise Box',rarity:type,count,lots:[{price,count}]});
 }
 for(const c of Object.values(fortune.cards)){
  const count=number(f.cards[c.id]);if(!count)continue;
  const price=CARD_RESALE[c.r],lots=discountedLots(p,c.id,count,price),remaining=count-lots.reduce((n,x)=>n+x.count,0);
  if(remaining)lots.push({price,count:remaining});
  items.push({id:'card:'+c.id,kind:'card',name:c.name,rarity:['common','rare','epic','legendary'][c.r],count,lots});
 }
 return items;
}
function saleTotal(item,quantity){
 let remaining=quantity,total=0;
 for(const lot of item.lots){const n=Math.min(remaining,lot.count);total+=n*lot.price;remaining-=n}
 if(remaining||!Number.isSafeInteger(total)||total<=0)throw Error('Invalid sale amount.');
 return total;
}
function sell(p,id,quantity,quote,order,at=Date.now()){
 const e=init(p,at);
 if(typeof order!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(order))throw Error('Invalid sale reference.');
 if(!Number.isSafeInteger(quantity)||quantity<1||!Number.isSafeInteger(quote)||quote<1)throw Error('Invalid sale quantity or quote.');
 const previous=e.orders.find(x=>x.order===order);
 if(previous){if(previous.operation!=='sell'||previous.id!==id||previous.quantity!==quantity||previous.price!==quote)throw Error('Sale reference already used.');return previous}
 const item=exchange(p).find(x=>x.id===id);
 if(!item||quantity>item.count)throw Error('Item unavailable or insufficient inventory.');
 const price=saleTotal(item,quantity);
 if(price!==quote)throw Error('Sale quote changed. Refresh and try again.');
 const f=require('./fortune').init(p),key=id.slice(id.indexOf(':')+1);
 // Credit checks all wallet bounds before touching the inventory.
 credit(p,price,'Exchange · Sold '+quantity+' × '+item.name,at);
 if(item.kind==='box'){f.boxes[key]-=quantity;e.purchased[key]=Math.max(0,(e.purchased[key]||0)-quantity)}
 else {consumeCardLots(p,key,quantity);f.cards[key]-=quantity}
 const receipt={operation:'sell',id,order,quantity,price,at};e.orders=[receipt,...e.orders].slice(0,100);return receipt;
}
function view(p,at=Date.now()){const e=calendar(p,at);return {balance:e.balance,earned:e.earned,spent:e.spent,history:e.history,shop:shop(p,at),seasonal:seasonal.view(require('./fortune').init(p),at),shopClock:shopClock(at),exchange:exchange(p),missions:{daily:{count:e.day.wins,target:3,complete:e.day.mission,reward:1500},weekly:{count:e.week.solved,target:20,complete:e.week.mission,reward:2500}},streak:e.streak,day:e.day.date,week:e.week.date}}
module.exports={init,credit,xp,level,promotion,solved,discoveries,collection,victory,login,shop,purchase,boxReward,view,exchange,sell,consumeCardLots};
