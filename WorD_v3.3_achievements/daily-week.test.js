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
 try{await api('accountLogin',{credential:'verified'});let s=await begin('original');rooms.get(s.code).deadline=Date.now()-1;s=await act(s,'state');s=await act(s,'end');assert.equal(s.dailyCompleted,false);assert.equal(s.accountProfile.stats.dailyCompleted[day],undefined);assert.equal(s.accountProfile.stats.xp,50);await act(s,'leave');
 s=await complete(await begin('original'));assert.equal(s.dailyWeeklyBonus,500);assert.equal(s.accountProfile.stats.dailyCompleted[day],true);assert.equal(s.accountProfile.stats.xp,750);assert.equal(s.accountProfile.stats.dailyWeeklyRewards[week[0]],500);s=await act(s,'next');assert.equal(s.accountProfile.stats.xp,750);assert.equal((await act(s,'state')).accountProfile.stats.xp,750);assert.equal(db.profiles.dailytester.stats.xp,750);await ranked.init();assert.equal((await api('accountConfig')).profile.stats.xp,750);
 s=await act(s,'rematch');assert.equal(s.dailyCompleted,false);assert.equal(s.dailyWeeklyBonus,0);s=await complete(s);assert.equal(s.dailyWeeklyBonus,0);assert.equal(s.accountProfile.stats.xp,750);await act(s,'leave');
 s=await complete(await begin('kids'));assert.equal(s.dailyWeeklyBonus,0);assert.equal((await api('accountConfig')).profile.stats.xp,750);await act(s,'leave');
 assert.equal(ranked.publicProfile('dailytester').stats.dailyCompleted,undefined);assert.equal(ranked.publicProfile('dailytester').stats.dailyWeeklyRewards,undefined);
 }finally{await new Promise(r=>server.close(r));global.fetch=realFetch}
});
test('weekly calendar client and completion notice are present',()=>{const html=fs.readFileSync('public/index.html','utf8');for(const id of ['dailyWeek','weekDate','weekGrid','weekFill','weekReward','dailyFinalReward'])assert.ok(html.includes('id="'+id+'"'));assert.ok(html.includes('aria-current'));assert.ok(html.includes('s.dailyCompleted'));assert.ok(html.includes('500 XP weekly reward'))});
