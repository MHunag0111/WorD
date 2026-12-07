'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {server,rooms,settings,solutions}=require('./server');
test('eight-player casual rooms rotate secret pickers, clamp tiles, and allow all players to score',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const act=async(p,action,extra={})=>{const st=await api('state',p);assert.ok(!st.error,st.error);return api(action,{...p,nonce:st.nonce,...extra})};
 try{
  const a=await api('create',{name:'P0',settings:{mode:'classic',rounds:5}}),ps=[a];
  for(let i=1;i<8;i++){const p=await api('join',{name:'P'+i,code:a.code});assert.ok(!p.error,p.error);ps.push(p)}
  assert.match((await api('join',{name:'P8',code:a.code})).error,/full/);
  const spectator=await api('join',{name:'Watcher',code:a.code,spectate:true});assert.equal(spectator.spectating,true);
  const P=ps.map(cred);assert.equal((await api('state',P[0])).baseTileCount,4);
  for(const p of P)await act(p,'ready');let st=await act(P[0],'start');assert.equal(st.phase,'letters');assert.equal(st.pickerCount,4);
  assert.deepEqual(st.players.filter(p=>p.picking).map(p=>p.name),['P0','P1','P2','P3']);
  assert.match((await act(P[7],'letter',{letter:'a'})).error,/Other players/);
  for(let i=0;i<4;i++)st=await act(P[i],'letter',{letter:'plan'[i]});
  assert.equal(st.phase,'race');assert.equal(st.letters.length,4);assert.equal((await act(P[7],'answer',{word:'plan'})).myAnswer,'plan');
  rooms.get(a.code).deadline=Date.now()-1;st=await api('state',P[0]);assert.equal(st.result.rows.length,8);assert.ok(st.result.rows.find(p=>p.name==='P7').points>0);
  st=await act(P[0],'next');assert.deepEqual(st.players.filter(p=>p.picking).map(p=>p.name),['P4','P5','P6','P7']);
  rooms.get(a.code).pickDeadline=Date.now()-1;st=await api('state',P[0]);assert.equal(st.phase,'race');assert.equal(st.letters.length,4);
  await act(P[0],'leave');const r=rooms.get(a.code);assert.equal(r.players.length,7);assert.equal(r.pickers.length,4);
  const b=await api('create',{name:'Host',settings:{partyTiles:5}}),B=cred(b);assert.equal(b.baseTileCount,1);const c=await api('join',{name:'Second',code:b.code});assert.equal(c.baseTileCount,2);
  assert.match((await act(B,'settings',{settings:{partyTiles:6}})).error,/Invalid partyTiles/);
  let updated=await act(B,'settings',{settings:{partyTiles:2,duplicates:false}});assert.equal(updated.baseTileCount,2);assert.equal(updated.settings.partyTiles,2);
  const rank=await api('create',{name:'Ranked',ranked:true,settings:{partyTiles:2}});assert.equal(rank.playerCap,4);assert.equal(rank.settings.partyTiles,0);
  const kid=await api('create',{name:'Kid',edition:'kids',settings:{soloLetters:3}});assert.equal(kid.playerCap,8);assert.equal(kid.baseTileCount,3);
 }finally{await new Promise(r=>server.close(r))}
});
