'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),e=require('./economy'),f=require('./fortune'),g=require('./giveaways');
const t=Date.UTC(2026,11,14,8),p=(xp=1000)=>({google:true,stats:{xp},rp:0});
const a={publicId:'a',accountKey:'a',solved:3},b={publicId:'b',accountKey:'b',solved:3};
const room={settings:{mode:'classic',rankFormat:'hyper'},ranked:true,naturalCompletion:true,players:[a,b]};
test('retroactive grant once, XP reward, reload, no XP/RP deductions',()=>{let x=p();assert.equal(e.init(x,t).balance,10000);e.xp(x,80,'XP',t);x=JSON.parse(JSON.stringify(x));assert.equal(e.init(x,t).balance,10800);assert.equal(x.stats.xp,1000);assert.equal(x.rp,0);assert.equal(e.view(x,t).history.length,2)});
test('verified win intensity, first victory, missions, streak, daily caps, no self farming',()=>{const x=p(0);e.init(x,t);assert.equal(e.victory(x,room,a,['a'],t),1500);assert.equal(x.economy.balance,2500);for(let i=0;i<2;i++)e.victory(x,room,a,['a'],t);assert.equal(x.economy.balance,7500);assert.equal(e.view(x,t).missions.daily.complete,true);for(let i=0;i<2;i++)e.victory(x,room,a,['a'],t);const n=x.economy.balance;assert.equal(e.victory(x,room,a,['a'],t),0);assert.equal(x.economy.balance,n);assert.equal(e.victory(x,{...room,players:[a,{...b,accountKey:'a'}]},a,['a'],t),0);assert.equal(e.victory(x,{...room,naturalCompletion:false},a,['a'],t),0);assert.equal(e.victory(x,room,a,['a','b'],t),0);e.victory(x,room,a,['a'],t+86400000);assert.equal(x.economy.balance,n+2500)});
test('promotion, level, lexicon and weekly rewards are not repeated',()=>{const x=p(0);e.init(x,t,16);e.promotion(x,17,t);e.promotion(x,16,t);e.promotion(x,17,t);assert.equal(x.economy.balance,20000);x.stats.xp=500;e.level(x,t);const n=x.economy.balance;e.level(x,t);assert.equal(x.economy.balance,n);for(let i=0;i<22;i++)e.solved(x,t);assert.equal(x.economy.balance,n+2500);x.lexicon={earned:{first:true}};e.collection(x,t);e.collection(x,t);assert.equal(x.economy.balance,n+5000)});
test('purchase atomicity, duplicate order, capacity, insufficient funds and exclusive cosmetic restrictions',()=>{const x=p();e.init(x,t);const id='order-00000000001',price=e.shop(x,t).find(i=>i.id==='box:common').price,balance=10000-price;e.purchase(x,'box:common',id,t);e.purchase(x,'box:common',id,t);assert.equal(x.economy.balance,balance);assert.equal(x.fortune.boxes.common,1);assert.equal(x.economy.purchased.common,1);assert.throws(()=>e.purchase(x,'box:legendary','order-00000000002',t),/insufficient/);assert.throws(()=>e.purchase(x,'cosmetic:foundingplayer','order-00000000003',t),/unavailable/);const off=f.shopCosmetics.find(c=>!e.shop(x,t).some(i=>i.id==='cosmetic:'+c.id));assert.throws(()=>e.purchase(x,'cosmetic:'+off.id,'order-00000000004',t),/unavailable/);assert.throws(()=>e.purchase(x,'box:rare',id,t),/already used/);x.fortune.boxes.common=100;assert.throws(()=>e.purchase(x,'box:common','order-00000000005',t),/full/);assert.equal(x.economy.balance,balance)});
test('earned box XP and LC bonus; purchased boxes cannot directly generate LC',()=>{const x=p();e.init(x,t);const old=x.stats.xp;x.stats.xp+=25;const r={rewards:[{r:0,type:'xp',description:'XP'}]};assert.equal(e.boxReward(x,{operation:'open',type:'common'},r,old,false,t,(lo,hi)=>hi?lo:0),350);assert.match(r.rewards[0].description,/100 LC/);e.purchase(x,'box:common','order-00000000001',t);const bal=x.economy.balance;x.stats.xp+=25;assert.equal(e.boxReward(x,{operation:'open',type:'common'},r,old,true,t,()=>0),0);assert.equal(x.economy.balance,bal);assert.equal(x.economy.purchased.common,0)});
test('LC giveaway and gift code grants exactly once',()=>{const x=p(0),j=g.fresh(),ps={owner:p(0),player:x};const c=g.create(j,ps,'owner',{name:'LC gift',message:'',method:'code',code:'LEXICOIN',items:[{kind:'currency',id:'lc1000',qty:50}]},t);g.manage(j,ps,'owner',{operation:'publish',id:c.id},t);g.claim(j,x,'player',{operation:'redeem',code:'LEXICOIN'},t);assert.equal(x.economy.balance,50000);assert.throws(()=>g.claim(j,x,'player',{operation:'redeem',code:'LEXICOIN'},t),/already claimed/);assert.equal(x.economy.balance,50000);assert.equal(x.stats.xp,0)});
test('daily login conversion and direct reward',()=>{const x=p(0);e.init(x,t);const r=require('./daily-week').claimLogin(x,t);e.login(x,r,t);assert.equal(x.economy.balance,r.xp*10+200);assert.throws(()=>require('./daily-week').claimLogin(x,t),/already/)});

test('shop daily and weekly rotations use UTC+8, have unique items and stable offers',()=>{
 const x=p(1000000),before=Date.UTC(2026,11,27,15,59,59),after=before+1000;
 const a=e.view(x,before),b=e.view(x,after);
 assert.equal(a.shopClock.date,'2026-12-27');assert.equal(b.shopClock.date,'2026-12-28');assert.equal(a.shopClock.dailyReset,after);assert.equal(a.shopClock.weeklyReset,after);
 assert.equal(a.shop.filter(i=>i.section==='exclusive').length,3);assert.equal(b.shop.filter(i=>i.section==='exclusive').length,3);
 assert.notDeepEqual(a.shop.filter(i=>i.section==='exclusive').map(i=>i.id),b.shop.filter(i=>i.section==='exclusive').map(i=>i.id));
 assert.equal(new Set(a.shop.map(i=>i.id)).size,a.shop.length);
 assert.deepEqual(e.shop(x,after),e.shop(x,after+3600000));
 assert.deepEqual(e.shop(x,after).filter(i=>i.section==='exclusive'),e.shop(x,after+86400000).filter(i=>i.section==='exclusive'));
 for(const i of a.shop.filter(i=>i.discount)){assert.ok(i.discount>=10&&i.discount<=40);assert.equal(i.price,Math.floor(i.regularPrice*(100-i.discount)/100));}
});
test('weekly shop exclusives remain owned and equippable after rotation; old quotes rejected',()=>{
 const x=p(1000000);const now=Date.UTC(2026,11,27,17);
 const special=e.shop(x,now).find(i=>i.exclusive),key=special.id.split(':')[1],initial=e.init(x,now).balance;
 assert.ok(!f.cosmetics.some(c=>c.id===key)&&!f.eventCosmetics.some(c=>c.id===key));
 assert.throws(()=>e.purchase(x,special.id,'shop-price-check-01',now,1),/price changed/);assert.equal(x.economy.balance,initial);
 const receipt=e.purchase(x,special.id,'shop-price-check-02',now,special.price);assert.equal(receipt.price,special.price);assert.equal(x.economy.balance,initial-special.price);
 assert.ok(f.allowed(x,special.key,special.value,now+7*86400000));assert.ok(f.view(x,now).catalog.cosmetics.some(c=>c.id===key&&c.shopExclusive));
 assert.throws(()=>e.purchase(x,special.id,'shop-price-check-03',now),/already owned/);
 assert.throws(()=>e.purchase(p(1000000),special.id,'shop-price-check-04',now+7*86400000),/unavailable/);
 assert.deepEqual(e.purchase(x,special.id,'shop-price-check-02',now+7*86400000,special.price),receipt);
});
test('daily deals prioritize unowned Champion cosmetics for collectors and purchases do not replenish the deal',()=>{
 const x=p(1000000);f.init(x).owned.push(...f.cosmetics.filter(c=>!c.arena).map(c=>c.id));
 const before=e.shop(x,t),daily=before.filter(i=>i.section==='daily'&&i.kind==='cosmetic');assert.equal(daily.length,3);assert.ok(daily.every(i=>!i.owned));
 e.purchase(x,daily[0].id,'shop-deal-purchase-01',t,daily[0].price);
 const after=e.shop(x,t).filter(i=>i.section==='daily'&&i.kind==='cosmetic');
 assert.equal(after.length,3);assert.deepEqual(after.map(i=>i.id).sort(),daily.map(i=>i.id).sort());assert.equal(after.find(i=>i.id===daily[0].id).owned,true);
});
