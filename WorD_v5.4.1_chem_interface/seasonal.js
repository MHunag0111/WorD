'use strict';
// Seasonal rewards use the existing permanent Fortune ownership list; no schema migration.
const EVENTS = [
 {id:'christmas2026',name:'Christmas 2026',start:Date.parse('2026-12-28T00:00:00+08:00'),end:Date.parse('2027-01-06T00:00:00+08:00'),names:["Frostbound", "Silent Night", "Winter Lexicon", "The Giftbringer"]},
 {id:'newyear2027',name:'New Year 2027',start:Date.parse('2026-12-31T00:00:00+08:00'),end:Date.parse('2027-01-11T00:00:00+08:00'),names:["Midnight Lexicon", "Golden Chapter", "New Dawn", "The First Word · 2027"]}
];
const keys=["frame", "banner", "skin", "title"], channels=['gift','shop','challenge','completion'], goal=10, price=5000;
const cosmetics=EVENTS.flatMap(e=>e.names.map((name,i)=>{const id=e.id+'-'+channels[i];return {id,name,key:keys[i],value:keys[i]==='title'?name:id,r:3,event:true,seasonal:e.id,channel:channels[i]}}));
const active=(e,at)=>at>=e.start&&at<e.end;
const items=e=>cosmetics.filter(c=>c.seasonal===e.id);
function grant(f,id){if(!f.owned.includes(id))f.owned.push(id)}
function complete(f,e){const c=items(e);if(c.slice(0,3).every(x=>f.owned.includes(x.id)))grant(f,c[3].id)}
function login(f,at){for(const e of EVENTS)if(active(e,at)){grant(f,items(e)[0].id);complete(f,e)}}
function solved(f,at){for(const e of EVENTS)if(active(e,at)){f.seasonal??={};let n=f.seasonal[e.id]||0;if(n<goal)f.seasonal[e.id]=++n;if(n>=goal)grant(f,items(e)[2].id);complete(f,e)}}
function purchased(f,id,at){for(const e of EVENTS)if(active(e,at)&&items(e)[1].id===id)complete(f,e)}
function offers(f,at){return EVENTS.filter(e=>active(e,at)).map(e=>{const c=items(e)[1];return {id:'cosmetic:'+c.id,name:c.name,kind:'cosmetic',key:c.key,value:c.value,price,owned:f.owned.includes(c.id),rarity:'legendary',section:'seasonal',seasonal:e.id,exclusive:true,expiresAt:e.end}})}
function view(f,at){return EVENTS.map(e=>({id:e.id,name:e.name,start:e.start,end:e.end,active:active(e,at),progress:f.seasonal?.[e.id]||0,goal,items:items(e).map(c=>({...c,owned:f.owned.includes(c.id)}))}))}
module.exports={EVENTS,cosmetics,login,solved,purchased,offers,view};
