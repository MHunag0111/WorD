'use strict';
const DAY=86400000, WEEKLY_XP=500;
function utcDay(at=Date.now()){return new Date(at).toISOString().slice(0,10)}
function weekDays(day){const date=new Date(day+'T00:00:00Z');if(!Number.isFinite(+date)||utcDay(+date)!==day)throw Error('Invalid challenge date');const monday=+date-((date.getUTCDay()+6)%7)*DAY;return Array.from({length:7},(_,i)=>utcDay(monday+i*DAY))}
function eligibleDay(day,at=Date.now()){return day===utcDay(at)||day===utcDay(at-DAY)}
function credit(stats,day,score,at=Date.now()){
 // A game started before midnight may finish the following day. No historical replay claims.
 if(!eligibleDay(day,at))return 0;
 stats.daily??={};stats.dailyCompleted??={};stats.dailyWeeklyRewards??={};
 stats.daily[day]=Math.max(stats.daily[day]||0,score);
 stats.dailyCompleted[day]=true;
 const days=weekDays(day),week=days[0];let gained=0;
 if(days.every(d=>stats.dailyCompleted[d]===true)&&!Object.hasOwn(stats.dailyWeeklyRewards,week)){
  stats.dailyWeeklyRewards[week]=WEEKLY_XP;stats.xp+=WEEKLY_XP;gained=WEEKLY_XP;
 }
 for(const [map,max] of [[stats.daily,365],[stats.dailyCompleted,400],[stats.dailyWeeklyRewards,60]])for(const d of Object.keys(map).sort().slice(0,-max))delete map[d];
 return gained;
}
// Login attendance is independent of the seven consecutive Daily Challenge dates.
const loginRanges=[[10,20],[25,35],[40,50],[55,70],[80,95],[105,125],[140,175]];
const loginCards=['accelerator','scholar','victory','crystal','traveler'];
function loginSchedule(week){
 const crypto=require('node:crypto');
 const draw=(slot,n)=>crypto.createHash('sha256').update('WorD-login-v1:'+week+':'+slot).digest().readUInt32BE(0)%n;
 return loginRanges.map(([lo,hi],i)=>({xp:lo+draw(i,hi-lo+1),box:i===3||i===4?'common':i===5?'rare':i===6?'epic':null,card:i===4?loginCards[draw('card',loginCards.length)]:null}));
}
function loginView(p,at=Date.now()){
 const day=utcDay(at),week=weekDays(day)[0],saved=p.loginRewards;
 const rollover=!saved||(saved.count===7&&saved.lastDay<day);
 const board=rollover?{week,count:0,lastDay:saved?.lastDay||null,prizes:loginSchedule(week)}:saved;
 return {week:board.week,currentWeek:week,count:board.count,lastDay:board.lastDay,day,prizes:board.prizes,claimable:board.count<7&&(!board.lastDay||board.lastDay<day),nextReset:Date.parse(day+'T00:00:00Z')+DAY};
}
function claimLogin(p,at=Date.now()){
 if(!p?.google||!p.stats)throw Error('Sign in first.');
 const board=loginView(p,at);if(!board.claimable)throw Error('Today’s login reward has already been claimed.');
 const reward=board.prizes[board.count],fortune=require('./fortune');
 const boxGranted=reward.box?fortune.grant(p,reward.box,at):false;
 const fallbackXP=reward.box&&!boxGranted?({common:25,rare:75,epic:150})[reward.box]:0;
 if(reward.card){const f=fortune.init(p);f.cards[reward.card]=(f.cards[reward.card]||0)+1;}
 p.stats.xp+=reward.xp+fallbackXP;
 p.loginRewards={week:board.week,count:board.count+1,lastDay:board.day,prizes:board.prizes};
 return {day:board.count+1,xp:reward.xp+fallbackXP,box:boxGranted?reward.box:null,card:reward.card,fallbackXP};
}
module.exports={utcDay,weekDays,eligibleDay,credit,WEEKLY_XP,loginSchedule,loginView,claimLogin};
