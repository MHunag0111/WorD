'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
process.env.WORD_ADMIN_ACCOUNT_ID='a'.repeat(64);
const owner=process.env.WORD_ADMIN_ACCOUNT_ID,other='b'.repeat(64),r=require('./ranked'),d=require('./developer-cosmetics'),f=require('./fortune'),g=require('./giveaways'),cos=require('./cosmetics');
test('developer collection is role-derived, equipable only by verified owner and excluded from gifts and boxes',()=>{
 r.googleAccount(owner,'Owner');r.googleAccount(other,'Other');
 const a=r.getProfile(owner),b=r.getProfile(other),look=Object.fromEntries(d.catalog.map(c=>[c.key,c.value]));
 assert.equal(d.catalog.length,6);const publicCount=f.cosmetics.length+f.eventCosmetics.length+f.seasonalCosmetics.length+f.shopCosmetics.length+f.arcadeCosmetics.length;assert.equal(a.fortune.catalog.cosmetics.length,publicCount+d.catalog.length);assert.equal(b.fortune.catalog.cosmetics.length,publicCount);
 for(const c of d.catalog){assert(a.fortune.owned.includes(c.id));assert(!b.fortune.owned.includes(c.id));assert(!g.catalog.some(x=>x.id===c.id));assert(!f.cosmetics.some(x=>x.id===c.id));assert(!f.eventCosmetics.some(x=>x.id===c.id));}
 const equipped=r.customize(owner,look),denied=r.customize(other,look);
 for(const c of d.catalog){assert.equal(equipped.look[c.key],c.value);assert.equal(denied.look[c.key],cos.defaults[c.key]);assert.equal(r.publicProfile(owner).look[c.key],c.value);assert.equal(d.sanitize(look,false,cos.defaults)[c.key],cos.defaults[c.key]);}
 assert.equal(equipped.stats.xp,a.stats.xp);assert.equal(equipped.rank.rp,a.rank.rp);assert.equal(denied.stats.xp,b.stats.xp);assert.equal(denied.rank.rp,b.rank.rp);
 assert.equal(r.getProfile(owner).fortune.owned.filter(id=>d.catalog.some(c=>c.id===id)).length,6);
 assert.equal(r.getProfile(other).fortune.owned.length,0);
});
