'use strict';
// Entitlement is derived exclusively from the verified server owner role.
const catalog=[['devcreator','The Creator','title'],['devorigin','Origin of WorD','symbol'],['devcrown','Genesis Crown','frame'],['devrealm','The Architect’s Realm','bg'],['devsignature','Creator’s Signature','skin'],['devbeginning','The Beginning of Everything','banner']].map(([id,name,key])=>({id,name,key,r:3,developer:true,value:key==='title'?name:id}));
function allowed(owner,key,value){return owner===true&&catalog.some(c=>c.key===key&&c.value===value)}
function decorate(view,owner){return owner===true?{...view,owned:[...new Set([...view.owned,...catalog.map(c=>c.id)])],catalog:{...view.catalog,cosmetics:[...view.catalog.cosmetics,...catalog]}}:view}
function sanitize(look,owner,defaults){const next={...look};if(!owner)for(const c of catalog)if(next[c.key]===c.value)next[c.key]=defaults[c.key];return next}
module.exports={catalog,allowed,decorate,sanitize};
