'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {utcDay,weekDays,credit,WEEKLY_XP}=require('./daily-week');
test('UTC Monday–Sunday calendar handles year boundaries and one-time weekly XP',()=>{
 assert.deepEqual(weekDays('2027-01-01'),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
 assert.equal(utcDay(Date.parse('2026-12-07T00:30:00+08:00')),'2026-12-06');
 const s={xp:100,daily:{'2026-12-07':99}};const days=weekDays('2026-12-07');
 for(const day of days.slice(0,6))assert.equal(credit(s,day,0,Date.parse(day+'T23:59:00Z')),0);
 assert.equal(s.xp,100);assert.equal(s.daily['2026-12-07'],99);
 assert.equal(credit(s,days[6],10,Date.parse('2026-12-14T00:01:00Z')),WEEKLY_XP);assert.equal(s.xp,600);assert.equal(s.dailyWeeklyRewards[days[0]],500);
 assert.equal(credit(s,days[6],20,Date.parse('2026-12-14T00:02:00Z')),0);assert.equal(s.xp,600);assert.equal(s.daily[days[6]],20);
 assert.equal(credit(s,'2026-12-01',100,Date.parse('2026-12-14T00:00:00Z')),0);assert.equal(s.dailyCompleted['2026-12-01'],undefined);
 const next=weekDays('2026-12-14');for(const d of next)credit(s,d,1,Date.parse(d+'T12:00:00Z'));assert.equal(s.xp,1100);assert.equal(Object.keys(s.dailyWeeklyRewards).length,2);
 const legacy={xp:150,dailyCompleted:Object.fromEntries(days.map(d=>[d,true])),dailyWeeklyRewards:{[days[0]]:150}};assert.equal(credit(legacy,days[6],20,Date.parse('2026-12-13T12:00:00Z')),0);assert.equal(legacy.xp,150);assert.equal(legacy.dailyWeeklyRewards[days[0]],150);
});
process.env.SUPABASE_URL='https://example.supabase.co';process.env.SUPABASE_SECRET_KEY='sb_secret_test_only';process.env.GOOGLE_CLIENT_ID='test-client';process.env.SESSION_SECRET='a-test-secret-with-at-least-thirty-two-characters';
const realFetch=global.fetch, day=utcDay(), week=weekDays(day), cos=require('./cosmetics');
const starting={name:'Daily Tester',google:true,rp:0,rpCurve:3,matches:0,wins:0,streak:0,stats:cos.blank(),look:cos.defaults};
// Seed the other six dates to exercise the final weekly credit on today's date regardless of test date.
for(const d of week.filter(d=>d!==day))starting.stats.dailyCompleted[d]=true;
let db={id:1,revision:0,profiles:{dailytester:starting}};
global.fetch=async(url,opts={})=>{if(String(url).startsWith(process.env.SUPABASE_URL)){if(opts.method==='GET')return new Response(JSON.stringify([db]));if(opts.method==='PATCH'){assert.equal(Number(new URL(url).searchParams.get('revision').slice(3)),db.revision);db={id:1,...JSON.parse(opts.body)};return new Response(JSON.stringify([db]))}throw Error('Unexpected database request')}return realFetch(url,opts)};
const cloud=require('./cloud'),ranked=require('./ranked'),{server,rooms}=require('./server');
cloud.verify=async()=>({key:'dailytester',name:'Daily Tester'});
test('five-round completion awards weekly XP on server once, persists and excludes early endings and Kids',async()=>{
 await ranked.init();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let cookie='';
 const api=async(action,data={})=>{const res=await realFetch(origin+'/api',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...(cookie?{Cookie:cookie}:{})},body:JSON.stringify({action,...data})});if(action==='accountLogin')cookie=res.headers.getSetCookie().find(x=>x.startsWith('word_account=')).split(';')[0];const out=await res.json();assert.ok(!out.error,out.error);return out};
 const act=(s,action,extra={})=>api(action,{code:s.code,token:s.token,nonce:s.nonce,...extra});
 const begin=edition=>api('solo',{name:'Daily Tester',edition,settings:{mode:'daily'}});
 const complete=async(s)=>{for(let i=1;i<=5;i++){assert.equal(s.round,i);rooms.get(s.code).deadline=Date.now()-1;s=await act(s,'state');assert.equal(s.dailyCompleted,i===5);if(i<5)s=await act(s,'next')}return s};
 try{await api('accountLogin',{credential:'verified'});let s=await begin('original');rooms.get(s.code).deadline=Date.now()-1;s=await act(s,'state');s=await act(s,'end');assert.equal(s.dailyCompleted,false);assert.equal(s.accountProfile.stats.dailyCompleted[day],undefined);assert.equal(s.accountProfile.stats.xp,10);await act(s,'leave');
 s=await complete(await begin('original'));assert.equal(s.dailyWeeklyBonus,500);assert.equal(s.accountProfile.stats.dailyCompleted[day],true);assert.equal(s.accountProfile.stats.xp,550);assert.equal(s.accountProfile.stats.dailyWeeklyRewards[week[0]],500);s=await act(s,'next');assert.equal(s.accountProfile.stats.xp,550);assert.equal((await act(s,'state')).accountProfile.stats.xp,550);assert.equal(db.profiles.dailytester.stats.xp,550);await ranked.init();assert.equal((await api('accountConfig')).profile.stats.xp,550);
 s=await act(s,'rematch');assert.equal(s.dailyCompleted,false);assert.equal(s.dailyWeeklyBonus,0);s=await complete(s);assert.equal(s.dailyWeeklyBonus,0);assert.equal(s.accountProfile.stats.xp,550);await act(s,'leave');
 s=await complete(await begin('kids'));assert.equal(s.dailyWeeklyBonus,0);assert.equal((await api('accountConfig')).profile.stats.xp,550);await act(s,'leave');
 assert.equal(ranked.publicProfile('dailytester').stats.dailyCompleted,undefined);assert.equal(ranked.publicProfile('dailytester').stats.dailyWeeklyRewards,undefined);
 // A login claim does not require a match, and server state—not a supplied client date or prize—determines the payout.
 const before=(await api('accountConfig')).profile, request=async(action,data={},signed=true)=>{const res=await realFetch(origin+'/api',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...(signed?{Cookie:cookie}:{})},body:JSON.stringify({action,...data})});return res.json()};
 assert.equal((await api('loginRewardStatus',{edition:'original'})).loginRewards.count,0);
 assert.ok((await request('loginRewardClaim',{edition:'kids'})).error);
 assert.ok((await request('loginRewardClaim',{edition:'original'},false)).error);
 const results=await Promise.all([request('loginRewardClaim',{edition:'original',xp:999999,day:'1900-01-01'}),request('loginRewardClaim',{edition:'original'})]);
 assert.equal(results.filter(x=>!x.error).length,1);assert.equal(results.filter(x=>x.error).length,1);
 const success=results.find(x=>!x.error);assert.equal(success.reward.xp,before.loginRewards.prizes[0].xp);assert.equal(success.profile.stats.xp,before.stats.xp+success.reward.xp);assert.equal(success.profile.rank.rp,before.rank.rp);assert.equal(db.profiles.dailytester.loginRewards.count,1);assert.equal(db.profiles.dailytester.stats.xp,success.profile.stats.xp);
 await ranked.init();const restored=(await api('accountConfig')).profile;assert.equal(restored.loginRewards.count,1);assert.equal(restored.loginRewards.claimable,false);assert.equal(restored.stats.xp,success.profile.stats.xp);assert.ok((await request('loginRewardClaim',{edition:'original'})).error);assert.equal(ranked.publicProfile('dailytester').loginRewards,undefined);

 }finally{await new Promise(r=>server.close(r));global.fetch=realFetch}
});
test('weekly calendar client and completion notice are present',()=>{const html=fs.readFileSync('public/index.html','utf8');for(const id of ['dailyWeek','weekDate','weekGrid','weekFill','weekReward','dailyFinalReward'])assert.ok(html.includes('id="'+id+'"'));assert.ok(html.includes('aria-current'));assert.ok(html.includes('s.dailyCompleted'));assert.ok(html.includes('500 XP weekly reward'))});

const {loginSchedule,loginView,claimLogin}=require('./daily-week');
test('login prize lineup is deterministic per week, rotates and has strictly rising base XP',()=>{
 const w=loginSchedule('2026-12-07');assert.deepEqual(w,loginSchedule('2026-12-07'));assert.notDeepEqual(w,loginSchedule('2026-12-14'));
 assert.equal(w.length,7);assert.deepEqual(w.map(x=>x.box),[null,null,null,'common','common','rare','epic']);assert.ok(require('./fortune').cards[w[4].card]);
 for(let i=1;i<w.length;i++)assert.ok(w[i].xp>w[i-1].xp);
});
test('seven nonconsecutive login claims survive week changes, then roll over on the following day',()=>{
 const p={google:true,stats:cos.blank(),rp:1234},date=d=>Date.parse(d+'T08:00:00Z');
 const dates=['2026-12-07','2026-12-09','2026-12-12','2026-12-14','2026-12-19','2026-12-28','2027-01-02'];const original=loginSchedule('2026-12-07');let xp=0;
 for(const [i,d] of dates.entries()){const at=date(d),view=loginView(p,at);assert.equal(view.count,i);assert.deepEqual(view.prizes,original);assert.equal(view.claimable,true);const out=claimLogin(p,at);xp+=original[i].xp;assert.equal(out.day,i+1);assert.equal(out.xp,original[i].xp);assert.equal(p.stats.xp,xp);assert.equal(p.rp,1234);assert.equal(loginView(p,at+1).claimable,false);assert.throws(()=>claimLogin(p,at+1),/already been claimed/);}
 assert.equal(p.fortune.boxes.common,2);assert.equal(p.fortune.boxes.rare,1);assert.equal(p.fortune.boxes.epic,1);assert.equal(p.fortune.cards[original[4].card],1);assert.equal(loginView(p,date(dates[6])).count,7);assert.equal(loginView(p,date('2027-01-03')).count,0);assert.deepEqual(loginView(p,date('2027-01-03')).prizes,loginSchedule('2026-12-28'));assert.equal(claimLogin(p,date('2027-01-03')).day,1);
});
test('box capacity converts the prize to XP, and UTC boundary allows the next claim',()=>{
 const p={google:true,stats:cos.blank()},at=Date.parse('2026-12-07T00:00:00Z');for(let i=0;i<3;i++)claimLogin(p,at+i*86400000);require('./fortune').init(p).boxes.common=100;const r=claimLogin(p,at+3*86400000);assert.equal(r.box,null);assert.equal(r.fallbackXP,25);assert.equal(p.fortune.boxes.common,100);assert.throws(()=>claimLogin(p,at+3*86400000+86399999),/already been claimed/);assert.equal(claimLogin(p,at+4*86400000).day,5);assert.throws(()=>claimLogin({stats:cos.blank()},at),/Sign in/);
});
test('login reward UI uses separate panel, server claim, hub and rewards pages',()=>{const html=fs.readFileSync('public/index.html','utf8');for(const id of ['loginRewardPanel','loginRewardGrid','loginRewardClaim','loginRewardCount','loginRewardMessage'])assert.ok(html.includes('id="'+id+'"'));assert.ok(html.includes("loginRewardPanel:'hub rewards'"));assert.ok(html.includes("accountApi('loginRewardClaim'"));assert.ok(html.includes('Missed days never reset your progress'));});
