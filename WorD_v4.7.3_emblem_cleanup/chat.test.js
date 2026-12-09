'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const chat=require('./chat'),cloud=require('./cloud'),ranked=require('./ranked'),{server,rooms}=require('./server');
test('chat validation, rate limit, bounded and expiring history',()=>{
 const c={messages:[]},t=Date.now();for(const bad of [null,'',' '.repeat(20),'x'.repeat(241),'https://example.com','hello@sample.com','123 456 7890'])assert.throws(()=>chat.cleanText(bad));
 assert.equal(chat.cleanText('  Hello\n world! '),'Hello world!');
 const m=chat.post(c,'a','A','Hello',t)[0];assert.equal(m.sender,chat.senderId('a'));assert.notEqual(m.sender,'a');assert.throws(()=>chat.post(c,'a','A','Too quick',t+10),/Slow down/);assert.throws(()=>chat.post(c,'a','A','Hello',t+1100),/repeating/);
 chat.post(c,'a','A','Again',t+2000);chat.post(c,'a','A','Third',t+4000);assert.throws(()=>chat.post(c,'a','A','Fourth',t+6000),/Slow down/);
 for(let i=0;i<100;i++)chat.post(c,'unique'+i,'Guest','Test '+i,t+7000);assert.equal(chat.history(c,t+7000).length,80);assert.equal(chat.history(c,t+3608000).length,0);
});
test('chat API authenticates members, separates channels, disallows Kids, Ranked and active-round chat',async()=>{
 const oldSession=cloud.session;cloud.session=req=>req.headers['x-test-user']||null;ranked.googleAccount('chat-account-a','Actual account');ranked.googleAccount('chat-account-b','Second account');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const api=async(action,data={},user)=> (await fetch(origin+'/api',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...(user?{'x-test-user':user}:{})},body:JSON.stringify({action,...data})})).json();
 const creds=x=>({scope:'room',code:x.code,token:x.token});
 try{
  assert.match((await api('chatRead',{scope:'community'})).error,/Sign in/);
  let global=await api('chatSend',{scope:'community',text:'Hello world',name:'Forged name'},'chat-account-a');assert.equal(global.messages[0].name,'Actual account');assert.equal(global.messages[0].sender,global.self);assert.equal((await api('chatRead',{scope:'community'},'chat-account-b')).messages[0].text,'Hello world');assert.match((await api('chatRead',{scope:'community',edition:'kids'},'chat-account-a')).error,/Kids/);
  const a=await api('create',{name:'Host'}),b=await api('join',{code:a.code,name:'Friend'}),w=await api('join',{code:a.code,name:'Watcher',spectate:true}),other=await api('create',{name:'Other'});
  const sent=await api('chatSend',{...creds(a),text:'Room only',name:'Pretender'});assert.equal(sent.messages[0].name,'Host');assert.equal((await api('chatRead',creds(b))).messages[0].text,'Room only');assert.equal((await api('chatRead',creds(w))).messages[0].text,'Room only');assert.equal((await api('chatRead',creds(other))).messages.length,0);assert.match((await api('chatRead',{...creds(a),token:other.token})).error,/Join the room/);assert.equal((await api('chatRead',{scope:'community'},'chat-account-b')).messages.length,1);
  assert.match((await api('chatSend',{...creds(a),text:'spam'})).error,/Slow down/);assert.match((await api('chatSend',{...creds(b),text:'https://example.com'})).error,/links/);
  for(const x of [a,b])await api('ready',creds(x));await api('start',creds(a));assert.match((await api('chatRead',creds(w))).error,/pauses/);assert.match((await api('chatSend',{...creds(b),text:'secret'})).error,/pauses/);
  const kid=await api('create',{name:'Kid',edition:'kids'});assert.match((await api('chatRead',creds(kid))).error,/Original Casual/);
  const rank=await api('create',{name:'Rank',ranked:true});assert.match((await api('chatRead',creds(rank))).error,/Original Casual/);
  const solo=await api('solo',{name:'Solo'});assert.match((await api('chatRead',creds(solo))).error,/Original Casual/);
  const signedRoom=await api('create',{name:'Signed'},'chat-account-a');assert.match((await api('chatRead',creds(signedRoom))).error,/Join the room/);assert.ok(!(await api('chatRead',creds(signedRoom),'chat-account-a')).error);
  await api('leave',creds(w));assert.match((await api('chatRead',creds(w))).error,/Join the room/);
 }finally{cloud.session=oldSession;await new Promise(r=>server.close(r))}
});
