'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {server,rooms,solutions,settings,checkAnswer}=require('./server'),ranked=require('./ranked');
const kids=new Set(fs.readFileSync('kids-words.txt','utf8').trim().split(/\s+/));
test('Kids dictionary is a curated subset and enforces the same letter rules',()=>{
 const original=new Set(fs.readFileSync('dictionary.txt','utf8').trim().split(/\s+/));
 assert.ok(kids.size>1000); assert.ok([...kids].every(w=>original.has(w))); assert.ok(kids.has('cat'));assert.ok(kids.has('apple'));
 assert.doesNotThrow(()=>checkAnswer('cat',['c','t'],{kids:true}));assert.throws(()=>checkAnswer('cat',['c','t','z'],{kids:true}));
 assert.doesNotThrow(()=>checkAnswer('electrophile',['e','e']));assert.throws(()=>checkAnswer('electrophile',['e','e'],{kids:true}),/familiar/);
 assert.ok(solutions(['c','t'],{kids:true}).examples.every(w=>kids.has(w)));
 assert.deepEqual(settings({kids:true,mode:'bomb',seconds:15,rounds:0,modifiers:['wildcard'],bonus:10}),{kids:true,mode:'classic',seconds:90,rounds:5,duplicates:false,bonus:0,soloLetters:2,modifiers:[]});
});
test('Kids private games, hints, spectating, guaranteed puzzles, daily, stars and edition isolation',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/api`;
 const api=async(action,b={})=>(await fetch(url,{method:'POST',body:JSON.stringify({action,...b})})).json();
 const session=x=>({code:x.code,token:x.token});const act=async(x,action,b={})=>{const state=await api('state',session(x));return api(action,{...session(x),nonce:state.nonce,...b})};
 try{
  assert.match((await api('create',{name:'Test',edition:'kids',ranked:true})).error,/Ranked/);
  assert.match((await api('rankQueue',{name:'Test',edition:'kids'})).error,/Ranked/);
  const a=await api('create',{name:'Fox',edition:'kids',settings:{soloLetters:3,seconds:120}});assert.equal(a.settings.kids,true);
  assert.match((await api('join',{name:'Wrong',edition:'original',code:a.code})).error,/Switch/);
  const b=await api('join',{name:'Owl',edition:'kids',code:a.code});const w=await api('join',{name:'Watch',edition:'kids',code:a.code,spectate:true});assert.ok(w.spectating);
  assert.equal((await act(a,'settings',{settings:{mode:'classic',kids:false,seconds:60,soloLetters:3}})).settings.kids,true);
  await act(a,'ready');await act(b,'ready');const race=await act(a,'start');assert.equal(race.phase,'race');assert.equal(race.letters.length,3);assert.equal(new Set(race.letters).size,3);assert.equal(race.kidHint,null);assert.equal(race.result,null);
  assert.match((await act(w,'hint')).error,/Spectators/);const hint=await act(a,'hint');assert.ok(hint.kidHint.pattern.includes('_'));assert.equal((await act(b,'state')).kidHint,null);assert.deepEqual((await act(a,'hint')).kidHint,hint.kidHint);
  const word=solutions(race.letters,race.rules).shortest;assert.ok(kids.has(word));assert.equal((await act(a,'answer',{word})).phase,'race');assert.match((await act(a,'answer',{word})).error,/already earned/);
  const result=await act(b,'answer',{word});assert.equal(result.phase,'results');assert.deepEqual(result.result.rows.map(x=>x.points),[1,1]);assert.equal(result.result.rows.length,2);assert.ok(result.result.rows.every(x=>!x.awards.includes('Speed Demon')));
  const d=await api('solo',{name:'A',edition:'kids',settings:{mode:'daily'}}),e=await api('solo',{name:'B',edition:'kids',settings:{mode:'daily'}});assert.deepEqual(d.letters,e.letters);assert.equal(d.settings.seconds,90);assert.equal(d.settings.rounds,5);
  let solo=await api('solo',{name:'Solo',edition:'kids',settings:{soloLetters:3}});for(let i=0;i<5;i++){const ans=solutions(solo.letters,solo.rules).shortest;assert.ok(kids.has(ans));solo=await act(solo,'answer',{word:ans});assert.equal(solo.phase,'results');assert.equal(solo.result.rows[0].points,1);solo=await act(solo,'next')}assert.equal(solo.phase,'final');assert.equal(solo.players[0].score,5);
  const orig=await api('solo',{name:'Original',settings:{mode:'solo'}});assert.ok(!orig.settings.kids);assert.match((await act(orig,'hint')).error,/Kids Mode only/);assert.match((await api('join',{name:'Kid',edition:'kids',code:orig.code})).error,/Switch/);
 }finally{rooms.clear();await new Promise(r=>server.close(r))}
});
test('Kids mode never modifies registered original XP, stats or RP',()=>{
 const key='kids-account-test';ranked.googleAccount(key,'Test');const before=JSON.stringify(ranked.getProfile(key));const p={accountKey:key,publicId:'x',streak:1};const r={settings:{kids:true,mode:'classic'},players:[p],result:{rows:[{id:'x',word:'cat',points:1,awards:['Great job!']}]},matchEnded:true,phase:'final',round:1};ranked.recordRound(r);ranked.recordMatch(r,['x']);assert.equal(JSON.stringify(ranked.getProfile(key)),before);
 const html=fs.readFileSync('public/index.html','utf8');assert.match(html,/function recordProgress\(\)\{if\(s.spectating\|\|s.settings.kids\)return/);assert.match(html,/id="kidsEdition"/);assert.match(html,/id="originalEdition"/);assert.match(html,/id="kidHintButton"/);
});
