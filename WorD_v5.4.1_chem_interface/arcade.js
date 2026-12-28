'use strict';
// Daily Arcade: free plays, server-owned outcomes, no use of LC as stakes.
const crypto=require('node:crypto'),fortune=require('./fortune'),economy=require('./economy');
const DAY=86400000,OFFSET=8*3600000;
const prizes={
 wheel:[
  {id:'w200',name:'200 LC',weight:34,color:'#1b7771',kind:'lc',amount:200},
  {id:'w350',name:'350 LC',weight:25,color:'#315e9b',kind:'lc',amount:350},
  {id:'w500',name:'500 LC',weight:18,color:'#7153a1',kind:'lc',amount:500},
  {id:'w750',name:'750 LC',weight:12,color:'#876b28',kind:'lc',amount:750},
  {id:'wbox',name:'Common Box',weight:7,color:'#a8b4bf',kind:'box',value:'common'},
  {id:'wrare',name:'Rare Box',weight:2,color:'#72c3f5',kind:'box',value:'rare'},
  {id:'wcard',name:'Time Crystal',weight:1,color:'#c78af8',kind:'card',value:'crystal'},
  {id:'wclover',name:'Lucky Clover',weight:1,color:'#67e0a0',kind:'cosmetic',value:'arcadeclover'}
 ],
 scratch:[
  {id:'s200',name:'200 LC',weight:40,symbol:'●',kind:'lc',amount:200},
  {id:'s400',name:'400 LC',weight:30,symbol:'◆',kind:'lc',amount:400},
  {id:'scard',name:'Time Shard',weight:20,symbol:'ϟ',kind:'card',value:'shard'},
  {id:'sbox',name:'Common Box',weight:8,symbol:'▣',kind:'box',value:'common'},
  {id:'sillusion',name:'Fortune’s Illusion',weight:2,symbol:'✦',kind:'cosmetic',value:'arcadeillusion'}
 ]
};
const symbols=['✦','◆','♣','☾','♛','☀'];
const clock=at=>{const i=Math.floor((at+OFFSET)/DAY);return {date:new Date(i*DAY).toISOString().slice(0,10),reset:(i+1)*DAY-OFFSET}};
function state(p,at){const date=clock(at).date;return p.arcade??={clears:0,daily:{date}}}
function current(p,at){const a=state(p,at),date=clock(at).date;if(a.daily?.date!==date)a.daily={date};return a}
function memoryView(m){if(!m)return null;const visible=new Set([...m.matched,...(m.first===null?[]:[m.first]),...(m.last||[])]);return {id:m.id,moves:m.moves,matched:m.matched.slice(),first:m.first,last:m.last?.slice()||[],tiles:m.tiles.map((v,i)=>visible.has(i)?v:null),complete:!!m.reward,reward:m.reward||null}}
function view(p,at=Date.now()){const c=clock(at),a=p.arcade,d=a?.daily?.date===c.date?a.daily:{};return {...c,clears:a?.clears||0,wheel:d.wheel||null,scratch:d.scratch||null,memory:memoryView(d.memory),prizes,cosmetics:fortune.arcadeCosmetics.map(x=>({...x,owned:!!p.fortune?.owned?.includes(x.id)}))}}
function draw(pool,rng){let x=rng(100);for(const item of pool){x-=item.weight;if(x<0)return item}throw Error('Invalid Arcade draw')}
function grantCosmetic(p,id,at){const c=fortune.arcadeCosmetics.find(x=>x.id===id),f=fortune.init(p);if(!c)throw Error('Unknown Arcade cosmetic');if(f.owned.includes(id)){economy.credit(p,1000,'Arcade cosmetic duplicate',at);return {name:c.name+' · already owned',lc:1000,kind:'lc'}}f.owned.push(id);return {name:c.name,kind:'cosmetic',key:c.key,value:c.value,rarity:c.arcadeTier}}
function grant(p,item,reason,at){
 if(item.kind==='lc'){economy.credit(p,item.amount,reason,at);return {kind:'lc',name:item.name,lc:item.amount}}
 if(item.kind==='box'){if(fortune.grant(p,item.value,at))return {kind:'box',name:item.name,value:item.value};economy.credit(p,500,reason+' · inventory full',at);return {kind:'lc',name:'500 LC · box inventory full',lc:500}}
 if(item.kind==='card'){const f=fortune.init(p);f.cards[item.value]=(f.cards[item.value]||0)+1;return {kind:'card',name:item.name,value:item.value}}
 if(item.kind==='cosmetic')return grantCosmetic(p,item.value,at);
 throw Error('Invalid Arcade reward')
}
function finishMemory(p,a,m,at){a.clears=(a.clears||0)+1;const lc=m.moves<=12?500:250;economy.credit(p,lc,'Arcade · Memory Match',at);const cosmetics=[];for(const [n,id] of [[7,'arcadeincarnate'],[30,'arcadearchitect']])if(a.clears>=n&&!fortune.init(p).owned.includes(id))cosmetics.push(grantCosmetic(p,id,at));m.reward={name:lc+' LC',kind:'lc',lc,cosmetics};}
function play(p,b,at=Date.now(),rng=crypto.randomInt){
 if(b.operation==='status')return view(p,at);
 if(b.date!==clock(at).date)throw Error('Arcade day has changed. Refresh the panel.');
 // Clone the inventory and wallet before applying any payout. Only commit successful actions.
 const work={...p,...structuredClone({arcade:p.arcade,fortune:p.fortune,economy:p.economy})};
 economy.init(work,at);const a=current(work,at),d=a.daily,op=b.operation;
 if(op==='wheel'||op==='scratch'){
  if(!d[op]){const item=draw(prizes[op],rng);d[op]={prize:item.id,reward:grant(work,item,'Arcade · '+(op==='wheel'?'Fortune Wheel':'Scratch Card'),at),...(op==='scratch'?{symbols:Array(3).fill(item.symbol)}:{})}}
 }else if(op==='memoryStart'){
  if(!d.memory){const tiles=symbols.flatMap(x=>[x,x]);for(let i=tiles.length-1;i>0;i--){const j=rng(i+1);[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}d.memory={id:crypto.randomUUID(),tiles,matched:[],first:null,last:[],moves:0,reward:null}}
 }else if(op==='memoryFlip'){
  const m=d.memory;if(!m||b.board!==m.id)throw Error('Start your daily Memory Match first.');
  if(typeof b.request!=='string'||!/^[a-f0-9-]{36}$/.test(b.request))throw Error('Invalid memory move.');
  if(m.lastRequest===b.request)return view(p,at);
  const i=b.index;if(!Number.isInteger(i)||i<0||i>=12||m.matched.includes(i)||m.first===i||m.reward)throw Error('Choose an unrevealed tile.');
  m.lastRequest=b.request;m.last=[];
  if(m.first===null)m.first=i;
  else{const first=m.first;m.first=null;m.moves++;if(m.tiles[first]===m.tiles[i]){m.matched.push(first,i);if(m.matched.length===12)finishMemory(work,a,m,at)}else m.last=[first,i]}
 }else throw Error('Unknown Arcade action.');
 p.arcade=work.arcade;p.fortune=work.fortune;p.economy=work.economy;
 return view(p,at);
}
module.exports={view,play,prizes,clock};
