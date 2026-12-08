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
module.exports={utcDay,weekDays,eligibleDay,credit,WEEKLY_XP};
