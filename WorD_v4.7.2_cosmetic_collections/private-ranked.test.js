const {test}=require('node:test'), assert=require('node:assert/strict');
const {server,rooms}=require('./server');
const ranked=require('./ranked');
test('private ranked toggle, invitations, identity, fixed rules, RP and rematch',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const act=async(c,action,extra={})=>{const s=await api('state',c);return api(action,{...c,nonce:s.nonce,...extra})};
 try{
  const a=await api('create',{name:'Host',ranked:true,settings:{mode:'blitz',seconds:15,rounds:0,bonus:10}});
  assert.equal(a.ranked,true);assert.equal(a.privateRanked,true);assert.equal(a.phase,'lobby');assert.equal(a.settings.mode,'classic');assert.equal(a.settings.rounds,5);assert.equal(a.settings.seconds,30);assert.equal(a.settings.bonus,5);assert.ok(a.rankToken);
  assert.ok((await api('join',{name:'Duplicate',code:a.code,rankToken:a.rankToken})).error);
  assert.ok((await api('rankQueue',{rankToken:a.rankToken})).error);
  const b=await api('join',{name:'Friend',code:a.code});assert.ok(b.rankToken);assert.notEqual(b.rankToken,a.rankToken);assert.equal(b.privateRanked,true);assert.ok(!b.players.some(p=>p.rankToken));
  const c=await api('join',{name:'Visitor',code:a.code});assert.ok(c.rankToken);await api('leave',cred(c));assert.equal((await api('rankProfile',{rankToken:c.rankToken})).profile.matches,0);assert.equal((await api('state',cred(a))).players.length,2);
  const A=cred(a),B=cred(b);assert.ok((await act(A,'start')).error);assert.ok((await act(A,'settings',{settings:{rounds:0}})).error);await act(A,'ready');await act(B,'ready');assert.equal((await act(A,'start')).phase,'letters');assert.ok((await api('join',{name:'Late',code:a.code})).error);
  for(let i=0;i<5;i++){
   await act(A,'letter',{letter:'p'});await act(B,'letter',{letter:'g'});assert.equal((await act(A,'answer',{word:'plug'})).myAnswer,'plug');rooms.get(a.code).deadline=Date.now()-1;assert.equal((await api('state',A)).phase,'results');rooms.get(a.code).autoNext=Date.now()-1;await api('state',A);
  }
  const done=await api('state',A);assert.equal(done.phase,'final');assert.equal(done.rankResult.delta,35);assert.equal((await api('rankProfile',{rankToken:a.rankToken})).profile.rp,35);assert.equal((await api('state',A)).rankResult.rp,35);
  const rematch=await act(A,'rematch');assert.equal(rematch.phase,'lobby');assert.equal(rematch.rankResult,null);assert.equal(rematch.players[0].score,0);await act(A,'ready');await act(B,'ready');assert.equal((await act(A,'start')).phase,'letters');await api('leave',A);assert.equal((await api('rankProfile',{rankToken:a.rankToken})).profile.rp,20);assert.equal((await api('state',B)).phase,'final');
  const casual=await api('create',{name:'Host',ranked:false,rankToken:a.rankToken,settings:{mode:'blitz',seconds:15}});assert.equal(casual.ranked,false);assert.equal(casual.settings.mode,'blitz');assert.equal((await api('rankProfile',{rankToken:a.rankToken})).profile.rp,20);
  const lobby=await api('create',{name:'Host',ranked:true,rankToken:a.rankToken});const guest=await api('join',{name:'Friend',code:lobby.code,rankToken:b.rankToken});rooms.get(lobby.code).players[0].seen=Date.now()-46000;const promoted=await api('state',cred(guest));assert.equal(promoted.host,true);assert.equal(promoted.players.length,1);assert.equal((await api('rankProfile',{rankToken:a.rankToken})).profile.rp,20);
 }finally{await new Promise(r=>server.close(r))}
});
