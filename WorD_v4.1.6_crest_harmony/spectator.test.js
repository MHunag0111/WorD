'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {server,rooms}=require('./server');
const ranked=require('./ranked');
test('spectators watch without affecting rounds, switch roles, and join a full or running private room',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const act=async(p,action,extra={})=>{const st=await api('state',p);assert.ok(!st.error,st.error);return api(action,{...p,nonce:st.nonce,...extra})};
 try{
  const a=await api('create',{name:'A',settings:{mode:'duel'}}),A=cred(a);
  assert.match((await act(A,'spectate')).error,/last player/);
  const b=await api('join',{name:'B',code:a.code}),B=cred(b);
  const c=await api('join',{name:'Watcher',code:a.code,spectate:true}),C=cred(c);
  assert.equal(c.spectating,true);assert.equal(c.players.length,2);assert.equal(c.spectators.length,1);
  assert.match((await act(C,'ready')).error,/full/);assert.match((await act(C,'start')).error,/Spectators/);
  assert.equal((await act(A,'spectate')).spectating,true);assert.equal((await api('state',B)).host,true);
  const rejoin=await act(A,'ready');assert.equal(rejoin.spectating,false);assert.equal(rejoin.players.find(p=>p.id===a.me).ready,true);
  await act(B,'ready');assert.equal((await act(B,'start')).phase,'letters');
  const hidden=await act(A,'letter',{letter:'p'});assert.deepEqual(hidden.letters,[]);
  const watching=await api('state',C);assert.deepEqual(watching.letters,[]);assert.equal(watching.myLetter,'');assert.equal(watching.myAnswer,'');assert.match((await act(C,'letter',{letter:'l'})).error,/Spectators/);
  await act(B,'letter',{letter:'g'});const race=await api('state',C);assert.equal(race.phase,'race');assert.equal(race.letters.length,2);assert.equal(race.threshold,2);
  assert.match((await act(C,'answer',{word:'plug'})).error,/Spectators/);assert.match((await act(C,'skip')).error,/Spectators/);assert.match((await act(C,'ready')).error,/phase/);
  const late=await api('join',{name:'Late watcher',code:a.code,spectate:true});assert.equal(late.spectating,true);assert.equal(late.phase,'race');assert.match((await api('join',{name:'Late player',code:a.code})).error,/started/);
  const counts=await api('overview');assert.equal(counts.onlinePlayers,2);assert.equal(counts.onlineSpectators,2);
  await act(A,'answer',{word:'plug'});rooms.get(a.code).deadline=Date.now()-1;const result=await api('state',C);assert.equal(result.result.rows.length,2);assert.ok(!result.result.rows.some(p=>p.id===c.me));assert.equal(result.result.rows.find(p=>p.id===a.me).word,'plug');
  await act(B,'end');const final=await api('state',C);assert.equal(final.phase,'final');assert.ok(!final.winners.includes(c.me));await act(B,'rematch');await act(A,'spectate');assert.equal((await act(C,'ready')).spectating,false);
  await api('leave',cred(late));assert.equal((await api('state',B)).spectators.length,1);
  const solo=await api('solo',{name:'Solo'});assert.ok((await api('join',{name:'Watcher',code:solo.code,spectate:true})).error);
 }finally{await new Promise(r=>server.close(r))}
});
test('private ranked spectators never receive RP or ranked assignments; they can join as players only in lobby',async()=>{
 rooms.clear();
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const act=async(p,action,extra={})=>{const st=await api('state',p);assert.ok(!st.error,st.error);return api(action,{...p,nonce:st.nonce,...extra})};
 try{
  const a=await api('create',{name:'Host',ranked:true}),A=cred(a),b=await api('join',{name:'Player',code:a.code}),B=cred(b),c=await api('join',{name:'Observer',code:a.code}),C=cred(c);
  const key=ranked.guestKey(c.rankToken);assert.ok(ranked.assigned.has(key));assert.equal((await act(C,'spectate')).spectating,true);assert.ok(!ranked.assigned.has(key));
  const joined=await act(C,'ready',{rankToken:c.rankToken});assert.equal(joined.spectating,false);assert.ok(ranked.assigned.has(key));await act(C,'spectate');assert.ok(!ranked.assigned.has(key));
  await act(A,'ready');await act(B,'ready');await act(A,'start');
  for(let i=0;i<5;i++){await act(A,'letter',{letter:'p'});await act(B,'letter',{letter:'g'});await act(A,'answer',{word:'plug'});rooms.get(a.code).deadline=Date.now()-1;const st=await api('state',C);assert.equal(st.phase,'results');assert.equal(st.rankResult,null);assert.equal(st.result.rows.length,2);rooms.get(a.code).autoNext=Date.now()-1;await api('state',C)}
  const done=await api('state',C);assert.equal(done.phase,'final');assert.equal(done.rankResult,null);assert.equal((await api('rankProfile',{rankToken:c.rankToken})).profile.rp,0);assert.equal((await api('rankProfile',{rankToken:c.rankToken})).profile.matches,0);assert.equal((await api('rankProfile',{rankToken:a.rankToken})).profile.rp,35);
  await act(A,'rematch');assert.equal((await act(C,'ready',{rankToken:c.rankToken})).spectating,false);
 }finally{await new Promise(r=>server.close(r))}
});
