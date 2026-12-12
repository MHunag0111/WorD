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

test('new Ranked modes settle team and boss outcomes into the same account RP with mode-specific stakes',()=>{
 const competition=require('./modes');const accounts=Array.from({length:4},(_,i)=>ranked.account(null,'mode'+i));accounts.forEach(a=>a.p.rp=500);
 const players=accounts.map((a,i)=>({rankKey:a.key,publicId:'p'+i,score:[10,20,29,0][i]}));
 const team={settings:rankedSettings('hyper','team'),players,naturalCompletion:true,competition:{mode:'team',teams:[['p0','p1'],['p2','p3']],totals:[30,29]}};
 ranked.settle(team);assert.deepEqual(Object.values(team.rankResults).map(x=>x.delta),[60,80,-30,-30]);assert.equal(ranked.rank(accounts[0].key).rp,560);assert.equal(ranked.rank(accounts[1].key).competitiveStats.team.wins,1);ranked.settle(team);assert.equal(accounts[0].p.rp,560);
 const boss={settings:rankedSettings('hyper','boss'),players:players.slice(0,3),naturalCompletion:true,competition:{mode:'boss',boss:'p0',challengers:['p1','p2'],outcome:'boss',bossHP:20,teamHP:0,maxHP:60}};
 ranked.settle(boss);assert.equal(boss.rankResults.p0.delta,120);assert.equal(boss.rankResults.p1.delta,-40);assert.equal(accounts[0].p.rp,680);assert.equal(ranked.rank(accounts[0].key).competitiveStats.boss.wins,1);
 const draw={...boss,rankSettled:false,matchSerial:undefined,competition:{...boss.competition,outcome:'draw'}};ranked.settle(draw);assert.ok(Object.values(draw.rankResults).every(x=>x.delta===0));
 const quit={...boss,rankSettled:false,matchSerial:undefined,naturalCompletion:false};ranked.settle(quit,[accounts[0].key]);assert.deepEqual(Object.values(quit.rankResults).map(x=>x.delta),[-80,0,0]);
 const c={...boss,competition:{...boss.competition,outcome:'challengers',bossHP:0,teamHP:60}};const prior=new Map(players.map(p=>[p.rankKey,500]));prior.set(players[0].rankKey,1000);assert.equal(competition.rankAward(c,players[2],prior,3).delta,130);
 const b={...boss,competition:{...boss.competition,bossHP:60}};prior.set(players[0].rankKey,100);assert.equal(competition.rankAward(b,players[0],prior,3).delta,180);
});

test('public team and boss queues isolate modes, lock roles and settings, settle completed games and penalize quitting',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const queue=(name,rankMode,rankToken)=>api('rankQueue',{name,rankMode,rankToken,rankFormat:'hyper',size:rankMode==='boss'?3:4});
 try{
  assert.ok((await queue('Bad','invalid')).error);
  const original=await queue('Solo','classic');const team=[];for(let i=0;i<4;i++)team.push(await queue('Team'+i,'team'));assert.ok(team[0].queued&&!team[0].match);const t=team[3].match;assert.ok(t);assert.equal(t.settings.mode,'team');assert.equal(t.phase,'race');assert.equal(t.settings.bonus,0);assert.equal(t.competition.teams.length,2);assert.ok(t.competition.teams.every(x=>x.length===2));
  const tm=await queue('Team0','team',team[0].rankToken);assert.equal(tm.match.code,t.code);assert.ok((await api('settings',{...cred(t),nonce:t.nonce,settings:{mode:'classic'}})).error);
  const room=rooms.get(t.code);for(let i=0;i<5;i++){const st=await api('state',cred(t));const x=room.players.find(p=>p.publicId===room.competition.teams[0][0]);const y=room.players.find(p=>p.publicId===room.competition.teams[0][1]);
   room.reveal=['p','l','g'];for(const player of [x,y]){const a=await api('answer',{code:t.code,token:player.id,nonce:st.nonce,word:'plug'});assert.ok(!a.error,a.error)}room.deadline=Date.now()-1;const result=await api('state',cred(t));assert.equal(result.result.rows.filter(x=>x.word==='plug').reduce((sum,x)=>sum+x.points,0),4);room.autoNext=Date.now()-1;await api('state',cred(t));}
  const fin=await api('state',cred(t));assert.equal(fin.phase,'final');assert.equal(fin.winners.length,2);assert.ok(fin.rankResult);assert.ok((await api('rankProfile',{rankToken:team[0].rankToken})).profile.competitiveStats.team);
  const boss=[];for(let i=0;i<3;i++)boss.push(await queue('Boss'+i,'boss'));const b=boss[2].match;assert.equal(b.settings.mode,'boss');assert.equal(b.competition.challengers.length,2);assert.equal(b.competition.multiplier,1.5);const br=rooms.get(b.code);const bp=br.players.find(p=>p.publicId===br.competition.boss);const token=boss.find((_,i)=>br.players[i].id===bp.id).rankToken;const profile=ranked.account(token);profile.p.rp=200;assert.equal(b.settings.rounds,0);for(let i=0;i<10;i++){let st=await api('state',cred(b));assert.equal(st.phase,'letters');for(const [j,k] of br.pickers.entries()){const locked=await api('letter',{code:b.code,token:k,nonce:st.nonce,letter:'plg'[j]});assert.ok(!locked.error,locked.error)}st=await api('state',cred(b));assert.equal(st.phase,'race');assert.ok(!(await api('answer',{code:b.code,token:bp.id,nonce:st.nonce,word:'plug'})).error);br.deadline=Date.now()-1;await api('state',cred(b));br.autoNext=Date.now()-1;await api('state',cred(b));}const bf=await api('state',{code:b.code,token:bp.id});assert.equal(bf.phase,'final');assert.equal(bf.competition.outcome,'boss');assert.equal(bf.round,10);assert.equal(bf.competition.teamHP,0);assert.equal(bf.rankResult.delta,140);assert.equal((await api('rankProfile',{rankToken:token})).profile.rp,340);
  const again=[];for(let i=0;i<3;i++)again.push(await queue('Boss'+i,'boss',boss[i].rankToken));const newMatch=again[2].match,newRoom=rooms.get(newMatch.code),newBoss=newRoom.players.find(p=>p.publicId===newRoom.competition.boss);const newToken=boss[newRoom.players.indexOf(newBoss)].rankToken;ranked.account(newToken).p.rp=200;await api('leave',{code:newMatch.code,token:newBoss.id});assert.equal((await api('rankProfile',{rankToken:newToken})).profile.rp,120);const remaining=newRoom.players.find(p=>p!==newBoss);assert.equal((await api('state',{code:newMatch.code,token:remaining.id})).rankResult.delta,0);
  await api('rankCancel',{rankToken:original.rankToken});
 }finally{await new Promise(r=>server.close(r))}
});

test('expanded public Ranked queues validate and isolate all supported match sizes',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 try{
  for(const [mode,sizes] of [['team',[4,6,8]],['boss',[3,4,5,6,7,8]]]){
   assert.ok((await api('rankQueue',{name:'Invalid size',rankMode:mode,size:9})).error);
   const waiting=await api('rankQueue',{name:'Other size',rankMode:mode,size:sizes[0]});
   for(const size of sizes.slice(1)){
    const requests=[];for(let i=0;i<size;i++)requests.push(await api('rankQueue',{name:`${mode}-${size}-${i}`,rankMode:mode,size,rankFormat:'standard'}));
    assert.ok(requests.slice(0,-1).every(x=>x.queued&&!x.match));const m=requests.at(-1).match;assert.ok(m);assert.equal(m.settings.rankSize,size);assert.equal(m.playerCap,size);assert.equal(m.players.length,size);
    if(mode==='team')assert.deepEqual(m.competition.teams.map(t=>t.length),[size/2,size/2]);else{assert.equal(m.competition.challengers.length,size-1);assert.equal(m.competition.multiplier,(size-1)*.75);assert.equal(m.competition.maxHP,30*(size-1))}
    await api('leave',{code:m.code,token:m.token});
   }
   assert.ok((await api('rankQueue',{name:'Other size',rankToken:waiting.rankToken,rankMode:mode,size:sizes[0]})).queued);await api('rankCancel',{rankToken:waiting.rankToken});
  }
 }finally{await new Promise(r=>server.close(r))}
});
