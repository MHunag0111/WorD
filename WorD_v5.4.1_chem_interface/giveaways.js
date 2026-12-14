'use strict';
const crypto=require('node:crypto'),fortune=require('./fortune');
const STORAGE_KEY='__word_giveaways_v1';
const fresh=()=>({next:1,campaigns:{}});
const catalog=[{kind:"currency",id:"lc1000",name:"1,000 LexiCoins"},...Object.keys(fortune.ordinary).map(id=>({kind:'box',id,name:cap(id)+' Surprise Box'})),...Object.keys(fortune.arenas).map(id=>({kind:'champion',id,name:cap(id)+' Champion Box'})),...Object.values(fortune.cards).map(c=>({kind:'card',id:c.id,name:c.name})),...[...fortune.cosmetics,...fortune.eventCosmetics].map(c=>({kind:'cosmetic',id:c.id,name:c.name}))];
function cap(s){return s[0].toUpperCase()+s.slice(1)}
function text(v,min,max,label){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw Error('Enter '+label+' ('+min+'–'+max+' characters).');return v.trim()}
function code(v){if(typeof v!=='string')throw Error('Enter a gift code.');v=v.trim().toUpperCase();if(!/^[A-Z0-9_-]{4,40}$/.test(v))throw Error('Code must contain 4–40 letters, numbers, hyphens or underscores.');return v}
function bundle(items){if(!Array.isArray(items)||!items.length||items.length>50)throw Error('Choose reward items.');const merged=new Map();for(const x of items){const c=catalog.find(c=>c.kind===x?.kind&&c.id===x?.id);if(!c||!Number.isSafeInteger(x.qty)||x.qty<1||x.qty>100)throw Error('Invalid reward or quantity.');const key=c.kind+':'+c.id;const q=(merged.get(key)?.qty||0)+x.qty;if(c.kind==='cosmetic'&&q!==1)throw Error('Cosmetics can only be granted once per bundle.');merged.set(key,{...c,qty:q})}const result=[...merged.values()];if(result.reduce((n,x)=>n+x.qty,0)>100)throw Error('Maximum 100 items per recipient per giveaway.');return result}
function get(j,id){if(typeof id!=='string'||!Object.hasOwn(j.campaigns,id))throw Error('Giveaway not found.');return j.campaigns[id]}
function status(c,at=Date.now()){if(c.state==='draft'||c.state==='terminated')return c.state;if(c.expiresAt!==null&&at>=c.expiresAt)return 'expired';if((c.limit!==null&&Object.keys(c.claims).length>=c.limit)||(c.eligible!==null&&c.eligible.every(k=>Object.hasOwn(c.claims,k))))return 'exhausted';if(c.state==='paused')return 'paused';if(at<c.startsAt)return 'scheduled';return 'active'}
function audit(c,actor,action,at){c.audit.push({actor,action,at})}
function validTime(v,label){if(v===null||v===undefined||v==='')return null;if(!Number.isSafeInteger(v)||v<0||v>8640000000000000)throw Error('Invalid '+label+'.');return v}
function recipients(profiles,actor,input){if(!Array.isArray(input)||!input.length||input.length>100||new Set(input).size!==input.length||input.some(k=>typeof k!=='string'||!profiles[k]?.google||k===actor))throw Error('Select 1–100 distinct registered recipients, excluding your own account.');return [...input]}
function create(j,profiles,actor,b,at=Date.now()){
 const method=b.method;if(!['global','personal','code'].includes(method))throw Error('Invalid distribution method.');
 const name=text(b.name,1,80,'giveaway name'),message=text(b.message??'',0,500,'message'),items=bundle(b.items);
 let selected=null;if(method==='personal'||(method==='code'&&b.recipients?.length))selected=recipients(profiles,actor,b.recipients);
 let giftCode=null,limit=null;if(method==='code'){giftCode=b.code?code(b.code):'WORD-'+crypto.randomBytes(8).toString('hex').toUpperCase();if(Object.values(j.campaigns).some(c=>c.code===giftCode))throw Error('Gift code already used. Choose a different one.');if(b.limit!==null&&b.limit!==undefined){if(!Number.isSafeInteger(b.limit)||b.limit<1||b.limit>20000)throw Error('Redemption limit must be 1–20,000 or unlimited.');limit=b.limit}}
 const startsAt=validTime(b.startsAt,'activation date'),expiresAt=validTime(b.expiresAt,'expiration date');if(expiresAt!==null&&expiresAt<=Math.max(at,startsAt??at))throw Error('Expiration must be after activation and the current time.');
 const id='GW-'+String(j.next++).padStart(8,'0');const c={id,name,message,method,code:giftCode,items,selected,eligible:null,limit,startsAt,expiresAt,state:'draft',createdAt:at,creator:actor,claims:{},audit:[]};audit(c,actor,'created',at);j.campaigns[id]=c;return c;
}
function manage(j,profiles,actor,b,at=Date.now()){
 if(b.operation==='create')return create(j,profiles,actor,b,at);
 const c=get(j,b.id);const op=b.operation;
 if(op==='duplicate')return create(j,profiles,actor,{name:(c.name+' copy').slice(0,80),message:c.message,method:c.method,items:c.items,recipients:c.selected,limit:c.limit,code:null},at);
 if(op==='publish'){if(c.state!=='draft')throw Error('Only drafts can be published.');if(c.expiresAt!==null&&c.expiresAt<=Math.max(at,c.startsAt??at))throw Error('Draft expired; duplicate it with a new deadline.');c.startsAt??=at;if(c.method==='global')c.eligible=Object.entries(profiles).filter(([,p])=>p.google).map(([k])=>k);else if(c.selected)c.eligible=recipients(profiles,actor,c.selected);c.state='published'}
 else if(op==='pause'){if(!['active','scheduled'].includes(status(c,at)))throw Error('Only active or scheduled giveaways can be paused.');c.state='paused'}
 else if(op==='resume'){if(status(c,at)!=='paused')throw Error('Giveaway cannot be resumed.');c.state='published'}
 else if(op==='terminate'){if(c.state==='terminated')throw Error('Already terminated.');c.state='terminated'}else throw Error('Unknown giveaway operation.');audit(c,actor,op,at);return c;
}
function eligible(c,key){return (c.eligible===null||c.eligible.includes(key))&&(c.method==='global'||key!==c.creator)}
function publicInfo(c){return {id:c.id,name:c.name,message:c.message,items:c.items,expiresAt:c.expiresAt}}
function inbox(j,key,at=Date.now()){return Object.values(j.campaigns).reverse().flatMap(c=>{const claim=c.claims[key];if(claim)return [{...publicInfo(c),claimedAt:claim.at,pending:claim.pending,complete:claim.pending.every(x=>x.qty===0)}];if(c.method!=='code'&&status(c,at)==='active'&&eligible(c,key))return [{...publicInfo(c),claimedAt:null,pending:null,complete:false}];return []})}
function collect(c,p,key,at){const claim=c.claims[key];if(!claim)throw Error('Claim this giveaway first.');const f=fortune.init(p);const received=[];for(const x of claim.pending){if(!x.qty)continue;let n=x.qty;if(x.kind==='box'){n=Math.min(n,Math.max(0,100-(f.boxes[x.id]||0)));if(n)f.boxes[x.id]=(f.boxes[x.id]||0)+n}else if(x.kind==='card'){f.cards[x.id]=(f.cards[x.id]||0)+n}else if(x.kind==='champion'){n=Math.min(n,Math.max(0,fortune.view(p,at).capacity-f.champions.length));for(let i=0;i<n;i++)f.champions.push({id:crypto.randomBytes(12).toString('hex'),type:x.id,earned:at,readyAt:null,giveaway:c.id})}else if(x.kind==='currency'){require('./economy').credit(p,n*1000,'Official giveaway · '+c.id,at)}else if(x.kind==='cosmetic'){if(!f.owned.includes(x.id))f.owned.push(x.id);else n=0; // already-owned cosmetic is fulfilled without XP compensation
 if(!n){x.qty=0;continue}}
 if(n){x.qty-=n;received.push({...x,qty:n});f.history.unshift({text:'Official gift '+c.id+': '+n+' × '+x.name,at})}}
 f.history=f.history.slice(0,50);if(received.length)claim.deliveries.push({at,items:received});return received;
}
function claim(j,p,key,b,at=Date.now()){
 let c;if(b.operation==='redeem'){const normalized=code(b.code);c=Object.values(j.campaigns).find(x=>x.method==='code'&&x.code===normalized);if(!c||!eligible(c,key))throw Error('Invalid or unavailable gift code.')}else{c=get(j,b.id);if(!eligible(c,key))throw Error('Giveaway unavailable.');if(b.operation==='collect'){if(!c.claims[key])throw Error('Claim this giveaway first.');return {campaign:publicInfo(c),received:collect(c,p,key,at),inbox:inbox(j,key,at)}}if(b.operation!=='claim'||c.method==='code')throw Error('Enter the gift code to claim this giveaway.');}
 if(c.claims[key])throw Error('You have already claimed this giveaway. Check your gift inbox.');if(status(c,at)!=='active')throw Error('Giveaway is not currently available.');c.claims[key]={at,pending:c.items.map(x=>({...x})),deliveries:[]};const received=collect(c,p,key,at);return {campaign:publicInfo(c),received,inbox:inbox(j,key,at)};
}
function summary(c,at){return {id:c.id,name:c.name,method:c.method,code:c.code,state:status(c,at),limit:c.limit,claimed:Object.keys(c.claims).length,eligibleCount:c.eligible?.length??null,createdAt:c.createdAt,startsAt:c.startsAt,expiresAt:c.expiresAt,items:c.items}}
function list(j,at=Date.now()){return Object.values(j.campaigns).reverse().map(c=>summary(c,at))}
function detail(j,profiles,id,at=Date.now()){const c=get(j,id);return {...summary(c,at),message:c.message,creator:c.creator,audit:c.audit,selected:c.selected,eligible:c.eligible,claims:Object.entries(c.claims).map(([key,x])=>({key,name:profiles[key]?.name||'Player',...x}))}}
module.exports={STORAGE_KEY,fresh,catalog,create,manage,status,inbox,claim,list,detail};
