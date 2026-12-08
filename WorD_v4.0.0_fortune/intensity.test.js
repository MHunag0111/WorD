'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {formats,format,scaleRP,rankedSettings}=require('./intensity');
const ranked=require('./ranked'),{server,rooms}=require('./server');
test('six formats match the agreed RP table, including symmetric penalties and fixed rules',()=>{
 const expected=[[15,8,3,-8],[23,11,4,-11],[30,15,5,-15],[45,23,8,-23],[60,30,10,-30],[90,45,15,-45]];
 const html=fs.readFileSync('public/index.html','utf8');const client=JSON.parse(html.match(/const intensityFormats=(\[[^\n]+\]);/)[1]);assert.deepEqual(client,Object.values(formats));
 Object.values(formats).forEach((f,i)=>{assert.deepEqual([30,15,5,-15].map(v=>scaleRP(v,f.id)),expected[i]);assert.equal(scaleRP(40,f.id),Math.round(40*f.multiplier));assert.deepEqual(rankedSettings(f.id),{mode:'classic',rounds:5,seconds:f.seconds,duplicates:true,bonus:5,soloLetters:3,partyTiles:0,modifiers:[],rankFormat:f.id});});assert.throws(()=>format('constructor'));assert.throws(()=>format(null));assert.equal(format().id,'standard');
});
test('ranked settlement scales placements, ties, bonuses, forfeits and preserves zero floor',()=>{
 for(const f of Object.values(formats)){
  const accounts=Array.from({length:4},(_,i)=>ranked.account(null,'test'+i));accounts.forEach(a=>a.p.rp=200);
  const r={settings:rankedSettings(f.id),players:accounts.map((a,i)=>({rankKey:a.key,publicId:'p'+i,score:40-i*10}))};ranked.settle(r);assert.deepEqual(Object.values(r.rankResults).map(v=>v.delta),[30,15,5,-15].map(v=>scaleRP(v,f.id)));
  const before=accounts[0].p.rp;ranked.settle(r);assert.equal(accounts[0].p.rp,before);
  const forfeit={settings:r.settings,players:r.players};ranked.settle(forfeit,[accounts[0].key]);assert.equal(forfeit.rankResults.p0.delta,scaleRP(-15,f.id));assert.equal(forfeit.rankResults.p1.delta,0);
  const noWords={settings:r.settings,players:r.players.map(p=>({...p,score:0}))};ranked.settle(noWords);assert.ok(Object.values(noWords.rankResults).every(v=>v.delta===0));
  accounts[0].p.streak=2;accounts[1].p.rp=1000;const bonus={settings:r.settings,players:r.players};ranked.settle(bonus);assert.equal(bonus.rankResults.p0.delta,scaleRP(40,f.id));
  accounts.forEach(a=>a.p.rp=200);const tied={settings:r.settings,players:r.players.map((p,i)=>({...p,score:i<2?20:10}))};ranked.settle(tied);assert.deepEqual(Object.values(tied.rankResults).map(v=>v.delta),[23,23,-5,-5].map(v=>scaleRP(v,f.id)));
  accounts[0].p.rp=0;const floor={settings:r.settings,players:r.players};ranked.settle(floor,[accounts[0].key]);assert.equal(floor.rankResults.p0.rp,0);
 }
});
test('public queues isolate format and size, private lobby requires fresh agreement, timer and RP locked in match',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});const act=async(c,action,extra={})=>{const s=await api('state',c);return api(action,{...c,nonce:s.nonce,...extra})};
 try{
  assert.ok((await api('rankQueue',{name:'Bad',rankFormat:'impossible'})).error);
  const a=await api('rankQueue',{name:'A',size:2,rankFormat:'hyper'}),b=await api('rankQueue',{name:'B',size:2,rankFormat:'standard'}),c=await api('rankQueue',{name:'C',size:3,rankFormat:'hyper'});assert.ok(a.queued&&b.queued&&c.queued);assert.ok(!b.match&&!c.match);
  const d=await api('rankQueue',{name:'D',size:2,rankFormat:'hyper'});assert.equal(d.match.settings.seconds,10);const aa=await api('rankQueue',{rankToken:a.rankToken,size:2,rankFormat:'relaxed'});assert.equal(aa.match.code,d.match.code);assert.equal(aa.match.settings.rankFormat,'hyper');assert.ok((await act(cred(aa.match),'rankFormat',{rankFormat:'relaxed'})).error);await api('leave',cred(aa.match));await api('rankCancel',{rankToken:b.rankToken});await api('rankCancel',{rankToken:c.rankToken});
  const x=await api('create',{name:'Host',ranked:true,rankFormat:'tactical',settings:{seconds:90,mode:'blitz',rounds:20}});assert.equal(x.settings.seconds,45);assert.equal(x.settings.mode,'classic');const y=await api('join',{name:'Friend',code:x.code,rankFormat:'hyper'});assert.equal(y.settings.rankFormat,'tactical');const X=cred(x),Y=cred(y);assert.ok((await api('ready',Y)).error);await act(X,'ready');await act(Y,'ready');assert.ok((await act(Y,'rankFormat',{rankFormat:'hyper'})).error);const stale=await api('state',Y);const changed=await act(X,'rankFormat',{rankFormat:'hyper'});assert.equal(changed.settings.seconds,10);assert.ok(changed.players.every(p=>!p.ready));assert.ok((await api('ready',{...Y,nonce:stale.nonce})).error);assert.ok((await act(X,'start')).error);assert.ok((await act(X,'rankFormat',{rankFormat:'invalid'})).error);await act(X,'ready');await act(Y,'ready');assert.equal((await act(X,'start')).phase,'letters');assert.ok((await act(X,'rankFormat',{rankFormat:'relaxed'})).error);
  for(let i=0;i<5;i++){await act(X,'letter',{letter:'p'});const race=await act(Y,'letter',{letter:'g'});assert.equal(race.phase,'race');assert.ok(race.deadline-race.now<=10000&&race.deadline-race.now>9000);await act(X,'answer',{word:'plug'});rooms.get(x.code).deadline=Date.now()-1;await api('state',X);rooms.get(x.code).autoNext=Date.now()-1;await api('state',X)}
  const final=await api('state',X);assert.equal(final.rankResult.delta,105);assert.equal(final.phase,'final');const again=await act(X,'rematch');assert.equal(again.settings.rankFormat,'hyper');await act(X,'ready');await act(Y,'ready');await act(X,'start');await api('leave',X);assert.equal((await api('rankProfile',{rankToken:x.rankToken})).profile.rp,60);
 }finally{await new Promise(r=>server.close(r))}
});
