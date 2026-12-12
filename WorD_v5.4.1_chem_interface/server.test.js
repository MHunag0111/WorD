const {test}=require('node:test'),assert=require('node:assert/strict');const {matches,solutions,settings,server,rooms}=require('./server');
test('rules, duplicates, answer examples and impossible combinations',()=>{for(const w of ['plug','gulp','gallop','lapdog'])assert.ok(matches(w,['p','l','g']));assert.ok(matches('lull',['l','l','l']));assert.ok(!matches('plug',['p','p','l']));assert.ok(matches('plugs',['p','l','g','s']));assert.ok(!matches('a',['a','a']));const x=solutions(['l','l','l']);assert.ok(x.examples.includes('lull'));assert.ok(x.examples.every(w=>matches(w,['l','l','l'])));assert.equal(solutions(['q','q','q','q']).count,0);assert.throws(()=>settings({seconds:2}));});
test('multiplayer modes, ready, privacy, reconnect, host transfer, kicks and final results',async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;const api=async(action,body={})=>(await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})})).json();const create=async(mode='classic',opts={})=>{const a=await api('create',{name:'<img src=x onerror=alert(1)>',settings:{mode,...opts}});const b=await api('join',{name:'B',code:a.code});const c=await api('join',{name:'C',code:a.code});assert.notEqual(a.me,a.token);const creds=x=>({code:x.code,token:x.token});return [a,b,c].map(creds)};const act=async(p,action,extra={})=>{const s=await api('state',p);return api(action,{...p,nonce:s.nonce,...extra})};const start=async(ps)=>{for(const p of ps)await act(p,'ready');assert.equal((await act(ps[0],'start')).phase,'letters')};const letters=async(ps,ls)=>{for(let i=0;i<ps.length;i++){const s=await act(ps[i],'letter',{letter:ls[i]});assert.equal(s.phase,i===ps.length-1?'race':'letters');if(i!==ps.length-1)assert.deepEqual(s.letters,[])} };const expire=async(p)=>{rooms.get(p.code).deadline=Date.now()-1;return api('state',p)};try{
let ps=await create('classic',{bonus:10,seconds:15,duplicates:false});assert.ok((await act(ps[0],'start')).error);await start(ps);await act(ps[0],'letter',{letter:'p'});assert.match((await act(ps[1],'letter',{letter:'p'})).error,/already locked/);await act(ps[1],'letter',{letter:'l'});const race=await act(ps[2],'letter',{letter:'g'});assert.equal(race.phase,'race');assert.ok(race.deadline-race.now<=15000);assert.equal(race.result,null);assert.match((await act(ps[0],'answer',{word:'cat'})).error,/Missing/);assert.match((await act(ps[0],'answer',{word:'appleg'})).error,/first and last|dictionary/);assert.equal((await act(ps[0],'answer',{word:'plug'})).myAnswer,'plug');assert.equal((await act(ps[1],'answer',{word:'gallop'})).myAnswer,'gallop');await act(ps[0],'answer',{word:'lapdog'});const result=await expire(ps[0]);assert.deepEqual(result.players.map(p=>p.score),[16,6,0]);assert.ok(result.result.solutions.count>0);assert.ok(result.result.rows[0].awards.includes('Speed Demon'));assert.equal((await api('state',ps[0])).players[0].score,16);assert.equal((await act(ps[0],'end')).phase,'final');assert.equal((await act(ps[0],'rematch')).phase,'lobby');
ps=await create('classic');await start(ps);await letters(ps,['l','l','l']);assert.equal((await act(ps[0],'skip')).phase,'race');let skipped=await act(ps[1],'skip');assert.equal(skipped.phase,'results');assert.ok(skipped.result.solutions.examples.includes('lull'));
ps=await create('blitz');await start(ps);await letters(ps,['p','l','g']);let blitz=await act(ps[1],'answer',{word:'plug'});assert.equal(blitz.phase,'results');assert.equal(blitz.players[1].score,1);
ps=await create('vocab');await start(ps);await letters(ps,['p','l','g']);await act(ps[0],'answer',{word:'plug'});await act(ps[1],'answer',{word:'gallop'});await act(ps[2],'answer',{word:'lapdog'});assert.deepEqual((await expire(ps[0])).players.map(p=>p.score),[0,6,6]);
ps=await create('survival');await start(ps);await letters(ps,['q','q','q']);let impossible=await expire(ps[0]);assert.equal(impossible.result.solutions.count,0);assert.deepEqual(impossible.players.map(p=>p.lives),[3,3,3]);for(let i=0;i<3;i++){await act(ps[0],'next');await letters(ps,['p','l','g']);await act(ps[0],'answer',{word:'plug'});await expire(ps[0])}const surv=await api('state',ps[0]);assert.equal(surv.matchEnded,true);assert.deepEqual(surv.players.map(p=>p.lives),[3,0,0]);assert.deepEqual(surv.winners,[surv.players[0].id]);assert.equal((await act(ps[0],'next')).phase,'final');
ps=await create();const oldHost=rooms.get(ps[0].code).players[0];oldHost.seen=Date.now()-46000;let transfer=await api('state',ps[1]);assert.equal(transfer.host,true);assert.equal(transfer.players[0].kickable,true);assert.equal((await act(ps[1],'kick',{player:transfer.players[0].id})).players.length,2);assert.match((await api('state',ps[0])).error,/invalid session/);
let solo=await api('solo',{name:'S',settings:{rounds:5,soloLetters:4,duplicates:false}});let sp={code:solo.code,token:solo.token};for(let i=0;i<5;i++){assert.equal(solo.letters.length,4);assert.equal(new Set(solo.letters).size,4);assert.ok(solutions(solo.letters).count);solo=await act(sp,'answer',{word:solutions(solo.letters).shortest});solo=await expire(sp);solo=await act(sp,'next')}assert.equal(solo.phase,'final');assert.equal(solo.players[0].solved,5);assert.equal((await act(sp,'rematch')).phase,'race');
}finally{await new Promise(r=>server.close(r))}});

test('v1.4 modifiers, new modes, daily consistency and scoring',async()=>{const {dailyLetters}=require('./server');assert.ok(matches('plug',['p','g','*']));assert.ok(!matches('plug',['p','p','*']));assert.ok(matches('lull',['l','l','*']));assert.equal(solutions(['p','l','g'],{forbidden:'u'}).examples.some(w=>w.includes('u')),false);assert.ok(solutions(['p','l','g'],{minimum:6}).examples.every(w=>w.length>=6));assert.deepEqual(dailyLetters('2026-12-05',4),dailyLetters('2026-12-05',4));for(let i=1;i<=5;i++)assert.ok(solutions(dailyLetters('2026-12-05',i)).count);await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;const api=async(action,b={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...b})})).json();const act=async(p,action,b={})=>{const s=await api('state',p);return api(action,{...p,nonce:s.nonce,...b})};const creds=x=>({code:x.code,token:x.token});const create=async(mode,modifier='none',n=3)=>{const a=await api('create',{name:'A',settings:{mode,modifier}}),ps=[creds(a)];for(let i=1;i<n;i++)ps.push(creds(await api('join',{name:'P'+i,code:a.code})));for(const p of ps)await act(p,'ready');assert.ok(!(await act(ps[0],'start')).error);return ps};const pick=async(ps,letters)=>{let st;for(let i=0;i<ps.length;i++)st=await act(ps[i],'letter',{letter:letters[i]});assert.equal(st.phase,'race');return st};const expire=async(p)=>{rooms.get(p.code).deadline=Date.now()-1;return api('state',p)};try{
for(const mode of ['bomb','duel','coop','escalation'])assert.match((await api('create',{name:'Retired',settings:{mode}})).error,/valid game mode/);
let ps,e,end;
ps=await create('classic','wildcard');e=await pick(ps,['p','l','g']);assert.ok(e.letters.includes('*'));assert.ok(!(await act(ps[0],'answer',{word:'plug'})).error);await expire(ps[0]);
ps=await create('classic','mystery');e=await pick(ps,['p','l','g']);assert.equal(e.rules.pending,true);assert.match((await act(ps[0],'answer',{word:'plug'})).error,/mystery/);rooms.get(ps[0].code).mysteryAt=Date.now()-1;e=await api('state',ps[0]);assert.equal(e.letters.length,4);assert.equal(e.rules.pending,false);assert.equal(e.rules.mystery,true);
ps=await create('classic','minimum');e=await pick(ps,['p','l','g']);assert.match((await act(ps[0],'answer',{word:'plug'})).error,/Minimum/);assert.ok(!(await act(ps[0],'answer',{word:'gallop'})).error);
ps=await create('classic','forbidden');e=await pick(ps,['p','l','g']);assert.ok(!e.letters.includes(e.rules.forbidden));let r=rooms.get(ps[0].code);r.rules.forbidden='u';assert.match((await act(ps[0],'answer',{word:'plug'})).error,/Forbidden/);
ps=await create('classic','combo');for(let i=0;i<2;i++){await pick(ps,['p','l','g']);await act(ps[0],'answer',{word:'plug'});end=await expire(ps[0]);assert.equal(end.result.rows[0].points,9+i);if(i===0)await act(ps[0],'next')}
ps=await create('classic','underdog');await pick(ps,['p','l','g']);r=rooms.get(ps[0].code);r.players[0].score=20;await act(ps[1],'answer',{word:'plug'});end=await expire(ps[0]);assert.equal(end.result.rows[1].points,11);
ps=await create('classic','double');rooms.get(ps[0].code).round=5;await pick(ps,['p','l','g']);await act(ps[0],'answer',{word:'plug'});end=await expire(ps[0]);assert.equal(end.result.rows[0].points,18);
const d1=await api('solo',{name:'daily1',settings:{mode:'daily'}}),d2=await api('solo',{name:'daily2',settings:{mode:'daily'}});assert.deepEqual(d1.letters,d2.letters);assert.equal(d1.settings.rounds,5);assert.equal(d1.settings.bonus,0);assert.equal(d1.settings.seconds,30);
}finally{await new Promise(r=>server.close(r))}});

test('stacked modifiers, compatibility and combined scoring',async()=>{
 const mods=['wildcard','mystery','forbidden','minimum','combo','underdog','double'];
 assert.deepEqual(settings({modifiers:mods}).modifiers,mods);
 assert.deepEqual(settings({mode:'survival',modifiers:mods}).modifiers,mods.slice(0,4));
 assert.deepEqual(settings({mode:'team',modifiers:mods}).modifiers,[]);
 assert.deepEqual(settings({mode:'daily',modifiers:mods},true).modifiers,[]);
 assert.deepEqual(settings({modifier:'combo'}).modifiers,['combo']);
 assert.throws(()=>settings({modifiers:['fake']}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,b={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...b})})).json();
 const act=async(p,action,b={})=>{const s=await api('state',p);return api(action,{...p,nonce:s.nonce,...b})};
 const create=async(modifiers)=>{const a=await api('create',{name:'A',settings:{modifiers}}),b=await api('join',{name:'B',code:a.code}),c=await api('join',{name:'C',code:a.code});const ps=[a,b,c].map(x=>({code:x.code,token:x.token}));for(const p of ps)await act(p,'ready');assert.equal((await act(ps[0],'start')).phase,'letters');let st;for(let i=0;i<3;i++)st=await act(ps[i],'letter',{letter:['p','l','g'][i]});return [ps,st,rooms.get(a.code)]};
 try{
  let [ps,st,r]=await create(mods);assert.equal(st.letters.length,4);assert.ok(st.letters.includes('*'));assert.equal(st.rules.minimum,6);assert.ok(st.rules.pending);assert.ok(!st.letters.includes(st.rules.forbidden));r.mysteryAt=Date.now()-1;st=await api('state',ps[0]);assert.equal(st.letters.length,5);assert.ok(!st.letters.includes(st.rules.forbidden));assert.equal(st.rules.pending,false);assert.ok(st.rules.mystery);
  [ps,st,r]=await create(['combo','underdog','double']);r.round=5;r.players[0].score=20;r.players[1].streak=3;assert.equal((await act(ps[1],'answer',{word:'plug'})).myAnswer,'plug');r.deadline=Date.now()-1;st=await api('state',ps[0]);assert.equal(st.result.rows[1].points,(4+5+3+2)*2);
 }finally{await new Promise(r=>server.close(r))}
});


// v4.7.0 competition-mode integration and UI regression tests.
{
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {server,rooms,settings,solutions}=require('./server');
const competition=require('./modes');
test('new formats, removed modes and player counts',()=>{
 for(const m of ['bomb','duel','coop','escalation'])assert.throws(()=>settings({mode:m}),/valid game mode/);
 for(const m of ['royale','team','tournament']){const s=settings({mode:m,modifiers:['wildcard'],bonus:10,rounds:0});assert.equal(s.bonus,0);assert.deepEqual(s.modifiers,[]);assert.equal(s.rounds,m==='team'?10:0);assert.equal(competition.countOK(m,4),true);assert.equal(competition.countOK(m,2),false)}
 assert.equal(competition.countOK('royale',3),true);assert.equal(competition.countOK('team',6),true);assert.equal(competition.countOK('tournament',8),true);
});
test('Boss Fight damage, difficulty, simultaneous knockout and unlimited rounds',()=>{
 const make=(difficulty=75,rounds=5)=>{const r={settings:settings({mode:'boss',rounds,bossDifficulty:difficulty}),players:[{id:'host',publicId:'a'},{id:'b',publicId:'b'},{id:'c',publicId:'c'}],host:'host',round:1};competition.init(r,x=>x);return r};
 assert.equal(competition.countOK('boss',1),false);assert.equal(competition.countOK('boss',2),true);assert.equal(competition.countOK('boss',8),true);assert.equal(competition.countOK('boss',9),false);assert.throws(()=>settings({mode:'boss',bossDifficulty:200}),/Invalid bossDifficulty/);
 const rows=(a,b,c)=>[{id:'a',points:a},{id:'b',points:b},{id:'c',points:c}];
 for(const [difficulty,damage] of [[50,8],[75,12],[100,16]]){const r=make(difficulty);assert.equal(r.competition.maxHP,60);assert.equal(competition.finish(r,rows(8,5,6)),false);assert.deepEqual(r.competition.last,{teamDamage:11,bossDamage:damage});assert.equal(r.competition.bossHP,49);assert.equal(r.competition.teamHP,60-damage);assert.deepEqual(competition.winners(r),[])}
 let r=make();assert.equal(r.settings.rounds,0);r.round=5;assert.equal(competition.finish(r,rows(8,8,8)),false);assert.equal(r.competition.outcome,null);assert.deepEqual(competition.winners(r),[]);r.round=50;assert.equal(competition.finish(r,rows(0,40,0)),false);r.round=51;assert.equal(competition.finish(r,rows(0,4,0)),true);r.naturalCompletion=true;assert.deepEqual(competition.winners(r),['b','c']);
 r=make();r.competition.teamHP=2;assert.equal(competition.finish(r,rows(8,0,0)),true);r.naturalCompletion=true;assert.deepEqual(competition.winners(r),['a']);
 r=make();r.competition.teamHP=r.competition.bossHP=1;assert.equal(competition.finish(r,rows(5,5,5)),true);r.naturalCompletion=true;assert.equal(r.competition.outcome,'draw');assert.deepEqual(competition.winners(r),['a','b','c']);
 r=make();r.round=100;assert.equal(competition.finish(r,rows(0,0,0)),false);assert.equal(r.competition.outcome,null);assert.deepEqual(competition.winners(r),[]);assert.equal(make(75,20).competition.maxHP,240);assert.throws(()=>settings({mode:'boss',bossHPPerChallenger:31}),/Invalid bossHPPerChallenger/);
});
test('live HTTP new modes: elimination, team totals, bracket replay and champion, cancellation, rematch',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`,api=async(action,data={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...data})})).json();
 const act=async(p,action,data={})=>{const st=await api('state',p);assert.ok(!st.error,st.error);return api(action,{...p,nonce:st.nonce,...data})};
 const pickBoss=async(r,st)=>{assert.equal(st.phase,'letters');const pickers=r.pickers.slice();for(const [j,k] of pickers.entries()){st=await api('letter',{code:r.code,token:k,nonce:st.nonce,letter:'plg'[j]});assert.ok(!st.error,st.error)}assert.equal(st.phase,'race');return st};
 const create=async(mode,n)=>{const a=await api('create',{name:'P0',settings:{mode,rounds:5}});assert.ok(!a.error,a.error);const ps=[a];for(let i=1;i<n;i++)ps.push(await api('join',{name:'P'+i,code:a.code}));for(const p of ps)assert.ok(!p.error,p.error);const cs=ps.map(x=>({code:x.code,token:x.token}));for(const p of cs)assert.ok(!(await act(p,'ready')).error);let st=await act(cs[0],'start');if(mode==='boss')st=await pickBoss(rooms.get(a.code),st);assert.equal(st.phase,'race',st.error);assert.ok(solutions(st.letters).count);return {cs,r:rooms.get(a.code),ps,st};};
 const answer=async(g,i,w)=>{const a=await act(g.cs[i],'answer',{word:w||solutions(g.r.reveal).shortest});assert.ok(!a.error,a.error);return a;};
 const finish=async g=>{g.r.deadline=Date.now()-1;return api('state',g.cs[0])};
 const next=async g=>{const a=await act(g.cs[0],'next');assert.ok(!a.error,a.error);return a.phase==='letters'&&g.r.settings.mode==='boss'?pickBoss(g.r,a):a};
 const idx=(g,id)=>g.ps.findIndex(p=>p.me===id);
 try{
 let g=await create('royale',4);let st=await finish(g);assert.equal(st.competition.remaining.length,4);await next(g);assert.match((await act(g.cs[0],'skip')).error,/cannot be skipped/);const a=await answer(g,0);assert.equal(a.myAnswer,solutions(g.r.reveal).shortest);assert.equal((await api('state',g.cs[1])).myAnswer,'');st=await finish(g);assert.equal(st.matchEnded,true);assert.deepEqual(st.winners,[g.ps[0].me]);assert.equal(st.competition.eliminated.length,3);assert.equal((await next(g)).phase,'final');assert.equal((await act(g.cs[0],'rematch')).competition,null);
 g=await create('royale',4);await answer(g,0);await answer(g,1);st=await finish(g);assert.ok(st.competition.remaining.length>=1);if(!st.matchEnded){await next(g);assert.match((await act(g.cs[3],'answer',{word:solutions(g.r.reveal).shortest})).error,/eliminated/)}
 g=await create('team',4);const ids=g.st.competition.teams[0];assert.equal(ids.length,2);assert.equal(g.st.competition.teams[1].length,2);let sum=0;for(let i=0;i<5;i++){const w=solutions(g.r.reveal).shortest;for(const id of ids){await answer(g,idx(g,id),w);sum+=w.length}st=await finish(g);assert.deepEqual(st.competition.totals,[sum,0]);if(i<4)await next(g)}assert.deepEqual(st.winners,ids);assert.equal(st.rankResult,null);
 g=await create('tournament',4);let stage=g.st.competition.stages[0];assert.equal(stage.length,2);await answer(g,idx(g,stage[0].players[0]));st=await finish(g);assert.equal(st.competition.stages[0][0].winner,stage[0].players[0]);assert.equal(st.competition.stages[0][1].winner,null);await next(g);assert.match((await act(g.cs[idx(g,stage[0].players[0])],'answer',{word:solutions(g.r.reveal).shortest})).error,/eliminated/);await answer(g,idx(g,stage[1].players[0]));st=await finish(g);assert.equal(st.matchEnded,false);st=await next(g);assert.equal(st.competition.stage,1);const champion=st.competition.stages[1][0].players[0];await answer(g,idx(g,champion));st=await finish(g);assert.equal(st.competition.champion,champion);assert.deepEqual(st.winners,[champion]);assert.equal((await next(g)).phase,'final');
 g=await create('tournament',8);for(let i=0;i<3;i++){const stage=g.r.competition.stages[g.r.competition.stage];for(const pair of stage)await answer(g,idx(g,pair.players[0]));st=await finish(g);if(i<2)await next(g)}assert.equal(st.competition.stages.length,3);assert.ok(st.competition.champion);
 g=await create('boss',3);assert.equal(g.st.competition.boss,g.ps[0].me);assert.equal(g.st.competition.multiplier,1.5);assert.equal(g.st.letters.length,3);assert.match((await act(g.cs[0],'skip')).error,/cannot be skipped/);for(let i=0;i<3;i++)await answer(g,i);st=await finish(g);const len=solutions(g.r.reveal).shortest.length;assert.deepEqual(st.competition.last,{teamDamage:2*len,bossDamage:Math.round(1.5*len)});assert.equal(st.rankResult,null);while(!st.matchEnded){await next(g);await answer(g,1);await answer(g,2);st=await finish(g)}assert.deepEqual(st.winners,[g.ps[1].me,g.ps[2].me]);assert.equal((await next(g)).phase,'final');assert.equal((await act(g.cs[0],'rematch')).competition,null);
 const selected=await act(g.cs[0],'settings',{settings:{mode:'boss',rounds:5,bossDifficulty:50,bossPlayer:g.ps[2].me}});assert.equal(selected.settings.bossPlayer,g.ps[2].me);for(const p of g.cs)assert.ok(!(await act(p,'ready')).error);st=await act(g.cs[0],'start');assert.equal(st.competition.boss,g.ps[2].me);assert.equal(st.competition.multiplier,1);await api('leave',g.cs[1]);st=await api('state',g.cs[0]);assert.equal(st.phase,'final');assert.deepEqual(st.winners,[]);
 g=await create('team',4);await api('leave',g.cs[1]);st=await api('state',g.cs[0]);assert.equal(st.phase,'final');assert.deepEqual(st.winners,[]);assert.equal(g.r.naturalCompletion,false);
 }finally{await new Promise(r=>server.close(r));rooms.clear()}
});
test('accepted answer is above input; permissions preserve draft and reject spectators',()=>{
 const html=fs.readFileSync('public/index.html','utf8');assert.ok(html.indexOf('id="tiles"')<html.indexOf('id="best"'));assert.ok(html.indexOf('id="best"')<html.indexOf('id="wordform"'));assert.equal((html.match(/id="best"/g)||[]).length,1);
 const a=html.indexOf('function answerPermissions('),b=html.indexOf("\nlet optsKey='';function render()",a);const ctx={};vm.runInNewContext(html.slice(a,b)+';this.permissions=answerPermissions',ctx);const s={phase:'race',settings:{mode:'royale'},rules:{},me:'a',spectating:false,myAnswer:''};assert.equal(ctx.permissions(s,{active:true},false).canSubmit,true);assert.equal(ctx.permissions(s,{active:false},false).canSubmit,false);assert.equal(ctx.permissions({...s,spectating:true},{active:true},false).canType,false);assert.match(html,/root\.dataset\.key===key/);assert.match(html,/word\?word\.toUpperCase\(\)\+' ✓'/);
});

}


test('Boss letter selection preserves secrecy, validates picks, rotates and fills timeouts',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,body={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...body})})).json();
 const cred=s=>({code:s.code,token:s.token});
 const act=async(p,action,extra={})=>{const st=await api('state',p);assert.ok(!st.error,st.error);return api(action,{...p,nonce:st.nonce,...extra})};
 try{
  const a=await api('create',{name:'Boss',settings:{mode:'boss',rounds:5,partyTiles:2,duplicates:false}});
  const players=[a];for(let i=1;i<5;i++)players.push(await api('join',{name:'Challenger '+i,code:a.code}));
  assert.ok(players.every(p=>!p.error));const ps=players.map(cred),room=rooms.get(a.code);
  for(const p of ps)assert.ok(!(await act(p,'ready')).error);
  let st=await act(ps[0],'start');assert.equal(st.phase,'letters');assert.equal(st.pickerCount,2);assert.ok(st.pickDeadline>st.now);assert.deepEqual(st.letters,[]);
  const initial=room.pickers.slice(),p0=ps.find(p=>p.token===initial[0]),p1=ps.find(p=>p.token===initial[1]),other=ps.find(p=>!initial.includes(p.token));
  assert.match((await act(other,'letter',{letter:'a'})).error,/Other players/);
  st=await act(p0,'letter',{letter:'p'});assert.equal(st.myLetter,'p');assert.deepEqual(st.letters,[]);
  st=await api('state',p1);assert.equal(st.myLetter,'');assert.deepEqual(st.letters,[]);
  assert.match((await act(p0,'letter',{letter:'a'})).error,/already locked/);
  assert.match((await act(p1,'letter',{letter:'p'})).error,/already locked/);
  st=await act(p1,'letter',{letter:'g'});assert.equal(st.phase,'race');assert.deepEqual(st.letters.slice().sort(),['g','p']);
  assert.equal((await act(other,'answer',{word:'plug'})).myAnswer,'plug');
  room.deadline=Date.now()-1;st=await api('state',ps[0]);assert.equal(st.phase,'results');
  st=await act(ps[0],'next');assert.equal(st.phase,'letters');assert.equal(st.pickerCount,2);assert.ok(room.pickers.every(k=>!initial.includes(k)));assert.equal(st.competition.boss,a.me);
  const next=room.pickers.slice();await act(ps.find(p=>p.token===next[0]),'letter',{letter:'z'});
  room.pickDeadline=Date.now()-1;st=await api('state',ps[0]);assert.equal(st.phase,'race');assert.equal(st.letters.length,2);assert.ok(st.letters.includes('z'));assert.equal(new Set(st.letters).size,2);
 }finally{await new Promise(r=>server.close(r))}
});
