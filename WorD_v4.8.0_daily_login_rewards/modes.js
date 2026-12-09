'use strict';
// Private-room competition formats. Player IDs in the bracket are public IDs, never session tokens.
const special=m=>['royale','team','tournament'].includes(m);
const countOK=(m,n)=>m==='royale'?n>=3&&n<=8:m==='team'||m==='tournament'?[4,8].includes(n):n>=2;
const countHint=m=>m==='royale'?'Word Royale needs 3–8 players.':m==='team'?'Team Battle needs 4 or 8 players (2v2 or 4v4).':m==='tournament'?'Tournament needs 4 or 8 players.':'At least two players are needed.';
function pairs(ids){return Array.from({length:ids.length/2},(_,i)=>({players:ids.slice(i*2,i*2+2),winner:null,attempts:0}));}
function init(r,shuffle){const mode=r.settings.mode;delete r.competition;if(!special(mode))return;const ids=r.players.map(p=>p.publicId);if(mode==='royale')r.competition={mode,remaining:ids,eliminated:[],last:[]};if(mode==='team'){const order=shuffle(ids.slice());r.competition={mode,teams:[order.slice(0,order.length/2),order.slice(order.length/2)],totals:[0,0]};}if(mode==='tournament'){r.competition={mode,stages:[pairs(shuffle(ids.slice()))],stage:0,champion:null,eliminated:[]};}}
function eligible(r,p){const c=r.competition;if(!c)return true;if(c.mode==='royale')return c.remaining.includes(p.publicId);if(c.mode==='tournament')return !c.champion&&c.stages[c.stage].some(pair=>!pair.winner&&pair.players.includes(p.publicId));return true;}
function prepare(r){const c=r.competition;if(c?.mode==='tournament'&&!c.champion){const stage=c.stages[c.stage];if(stage.every(p=>p.winner)){c.stages.push(pairs(stage.map(p=>p.winner)));c.stage++;}}}
// Compare best word length first; equal positive lengths use the time at which the best word was accepted.
function compare(a,b){return a.word.length-b.word.length||(a.word.length?(b.bestElapsed??Infinity)-(a.bestElapsed??Infinity):0);}
function finish(r,rows){const c=r.competition;if(!c)return false;const by=new Map(rows.map(x=>[x.id,x]));if(c.mode==='team'){c.totals=c.teams.map(team=>team.reduce((sum,id)=>sum+(r.players.find(p=>p.publicId===id)?.score||0),0));return r.round>=r.settings.rounds;}
if(c.mode==='royale'){c.last=[];if(rows.some(x=>x.word)){const ordered=rows.slice().sort(compare);const worst=ordered.filter(x=>compare(x,ordered[0])===0);if(worst.length<rows.length){c.last=worst.map(x=>x.id);c.eliminated.push(...c.last);c.remaining=c.remaining.filter(id=>!c.last.includes(id));}}return c.remaining.length===1;}
const stage=c.stages[c.stage];for(const pair of stage){if(pair.winner)continue;pair.attempts++;const a=by.get(pair.players[0]),b=by.get(pair.players[1]);const diff=compare(a,b);if(diff!==0){pair.winner=diff>0?a.id:b.id;c.eliminated.push(diff>0?b.id:a.id);}}if(stage.length===1&&stage[0].winner)c.champion=stage[0].winner;return !!c.champion;}
function winners(r){const c=r.competition;if(!c||!r.naturalCompletion)return [];if(c.mode==='royale')return c.remaining.length===1?c.remaining:[];if(c.mode==='tournament')return c.champion?[c.champion]:[];if(!c.totals.some(Boolean))return [];return c.totals[0]===c.totals[1]?c.teams.flat():c.teams[c.totals[0]>c.totals[1]?0:1];}
module.exports={special,countOK,countHint,init,eligible,prepare,finish,winners};
