'use strict';
// PROGRESSION_CURVE_START
function xpThreshold(level){const n=Math.max(0,Math.floor(level)-1);return 100*n+5*n*(n-1)}
function xpLevel(xp){xp=Math.max(0,Number(xp)||0);const n=Math.floor((Math.sqrt(95*95+20*xp)-95)/10);return n+1}
function xpProgress(xp){const level=xpLevel(xp),min=xpThreshold(level),next=xpThreshold(level+1);return {level,min,next,earned:xp-min,cost:next-min,remaining:next-xp,percent:100*(xp-min)/(next-min)}}
function rpThreshold(index){return 100*index+5*index*(index-1)/2}
const OLD_OMEGA_RP=rpThreshold(85);
const OMEGA_RP=rpThreshold(93);
function convertLegacyXP(xp){xp=Math.max(0,Math.floor(Number(xp)||0));const n=Math.floor(xp/100);return xpThreshold(n+1)+Math.floor((xp%100)*(100+10*n)/100)}
function convertLegacyRP(rp){rp=Math.max(0,Math.floor(Number(rp)||0));if(rp>=8500)return OLD_OMEGA_RP+Math.floor((rp-8500)*520/100);const n=Math.floor(rp/100);return rpThreshold(n)+Math.floor((rp%100)*(100+5*n)/100)}
function migrateXP(stats){if(stats&&stats.xpCurve!==2){stats.xp=convertLegacyXP(stats.xp);stats.xpCurve=2;return true}return false}
function expandRP(rp){rp=Math.max(0,Math.floor(Number(rp)||0));if(rp>=OLD_OMEGA_RP)return OMEGA_RP+Math.floor((rp-OLD_OMEGA_RP)*565/520);for(let i=81;i<85;i++)if(rp<rpThreshold(i+1)){if(rp<rpThreshold(81))return rp;const j=81+3*(i-81),old=rpThreshold(i),next=rpThreshold(i+1);return rpThreshold(j)+Math.floor((rp-old)*(rpThreshold(j+1)-rpThreshold(j))/(next-old))}return rp}
function migrateRank(profile){if(profile.rpCurve===3)return false;const rp=profile.rp||0,peak=Math.max(rp,profile.peakRp||0),old=profile.rpCurve===2?x=>x:convertLegacyRP;profile.rp=expandRP(old(rp));profile.peakRp=expandRP(old(peak));profile.rpCurve=3;return true}
// PROGRESSION_CURVE_END
module.exports={xpThreshold,xpLevel,xpProgress,rpThreshold,OMEGA_RP,convertLegacyXP,convertLegacyRP,expandRP,migrateXP,migrateRank};
