'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),e=require('./economy'),f=require('./fortune');
const at=Date.UTC(2026,11,17),make=()=>({google:true,stats:{xp:10000},rp:42});
const item=(p,id)=>e.exchange(p).find(x=>x.id===id);
const order=n=>'exchange-order-'+String(n).padStart(6,'0');
test('exchange sells only catalogued unused cards and ordinary unopened boxes; cosmetics and effects remain intact',()=>{
 const p=make(),inv=f.init(p);e.init(p,at);
 Object.assign(inv.cards,{shard:3,accelerator:2,precision:2,pass:1,unknown:99});inv.owned=['emeraldfortune','fortunechosen'];inv.effects.triple=true;inv.trial={key:'skin',value:'gold',until:at+100};
 f.grant(p,'epic',at);inv.champions=[{id:'champion1',type:'hyper',readyAt:null}];
 assert.deepEqual(e.exchange(p).map(x=>x.id).sort(),['box:epic','card:accelerator','card:pass','card:precision','card:shard'].sort());
 const balance=p.economy.balance;
 for(const id of ['cosmetic:emeraldfortune','card:triple','card:unknown','champion:champion1','box:hyper','__proto__','box:epic:extra'])assert.throws(()=>e.sell(p,id,1,1,order(1),at),/unavailable/);
 const r=e.sell(p,'card:precision',2,8000,order(2),at);assert.equal(r.price,8000);assert.equal(inv.cards.precision,0);assert.equal(item(p,'card:precision'),undefined);
 e.sell(p,'card:pass',1,15000,order(3),at);e.sell(p,'box:epic',1,8000,order(4),at);
 assert.equal(p.economy.balance,balance+31000);assert.equal(p.stats.xp,10000);assert.equal(p.rp,42);
 assert.deepEqual(inv.owned,['emeraldfortune','fortunechosen']);assert.equal(inv.effects.triple,true);assert.equal(inv.trial.value,'gold');assert.equal(inv.champions.length,1);
 assert.ok(p.economy.history[0].reason.includes('Exchange · Sold'));
});
test('quantity validation, stale price, inventory underflow, shared purchase/sale references and persistence',()=>{
 let p=make();e.init(p,at);f.init(p).cards.shard=3;const balance=p.economy.balance;
 for(const n of [0,-1,1.5,'1',null,Infinity,NaN,Number.MAX_SAFE_INTEGER])assert.throws(()=>e.sell(p,'card:shard',n,250,order(1),at),/Invalid|insufficient/);
 assert.throws(()=>e.sell(p,'card:shard',2,1,order(1),at),/quote changed/);assert.equal(p.fortune.cards.shard,3);assert.equal(p.economy.balance,balance);
 const r=e.sell(p,'card:shard',2,500,order(1),at);
 p=JSON.parse(JSON.stringify(p));
 assert.deepEqual(e.sell(p,'card:shard',2,500,order(1),at),r);assert.equal(p.fortune.cards.shard,1);assert.equal(p.economy.balance,balance+500);
 assert.throws(()=>e.sell(p,'card:shard',1,250,order(1),at),/already used/);
 assert.throws(()=>e.purchase(p,'box:common',order(1),at),/already used/);
 e.purchase(p,'box:common',order(2),at);assert.throws(()=>e.sell(p,'box:common',1,1000,order(2),at),/already used/);
});
test('selling ordinary boxes consumes purchased stock first, preserving earned box LC eligibility',()=>{
 const p=make();e.init(p,at);f.grant(p,'common',at);e.purchase(p,'box:common',order(1),at);
 e.sell(p,'box:common',1,1000,order(2),at);
 assert.equal(p.fortune.boxes.common,1);assert.equal(p.economy.purchased.common,0);
 const old=p.stats.xp,roll=f.use(p,{operation:'open',type:'common'},at,()=>0);
 assert.ok(e.boxReward(p,{operation:'open',type:'common'},roll,old,false,at,()=>0)>0);
});
test('purchased box high-rarity drops carry capped resale; mixed copies and activations consume discounted stock first',()=>{
 let p=make();e.init(p,at);f.init(p).cards.precision=2;
 // A purchased common box rolls Epic and then the Precision gameplay card.
 e.purchase(p,'box:common',order(1),at);
 const previous=p.stats.xp,draw=[99,25,2];
 const r=f.use(p,{operation:'open',type:'common'},at,()=>draw.shift());
 assert.equal(r.rewards[0].id,'precision');e.boxReward(p,{operation:'open',type:'common'},r,previous,true,at,()=>0);
 assert.deepEqual(item(p,'card:precision').lots,[{price:1000,count:1},{price:4000,count:2}]);
 p=JSON.parse(JSON.stringify(p));
 e.sell(p,'card:precision',2,5000,order(2),at);assert.deepEqual(item(p,'card:precision').lots,[{price:4000,count:1}]);
 e.purchase(p,'box:common',order(3),at);const rolls=[99,25,2];const r2=f.use(p,{operation:'open',type:'common'},at,()=>rolls.shift());e.boxReward(p,{operation:'open',type:'common'},r2,p.stats.xp,true,at,()=>0);
 f.use(p,{operation:'activate',card:'precision'},at);assert.equal(p.fortune.effects.precision,true);assert.deepEqual(item(p,'card:precision').lots,[{price:4000,count:1}]);
});
test('all possible purchased-box card drops sell for less than source box cost; no direct buy-open-sale loop',()=>{
 for(const type of Object.keys(f.ordinary))for(const c of Object.values(f.cards)){
  if(!f.ordinary[type][c.r])continue;
  const p=make();e.init(p,at);const initial=p.economy.balance;e.purchase(p,'box:'+type,order(1),at);
  f.init(p).boxes[type]--;p.fortune.cards[c.id]=1;
  e.boxReward(p,{operation:'open',type},{rewards:[{...c,type:'card'}]},p.stats.xp,true,at,()=>0);
  const value=item(p,'card:'+c.id).lots[0].price;e.sell(p,'card:'+c.id,1,value,order(2),at);
  assert.ok(p.economy.balance<initial,type+' '+c.id);
 }
});
test('wallet overflow rejection leaves inventory intact',()=>{
 const p=make();e.init(p,at);f.init(p).cards.shard=1;p.economy.balance=Number.MAX_SAFE_INTEGER;
 assert.throws(()=>e.sell(p,'card:shard',1,250,order(1),at),/Invalid amount/);assert.equal(p.fortune.cards.shard,1);
});
