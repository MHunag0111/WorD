'use strict';
const formats=Object.freeze(Object.fromEntries([
 ['relaxed','Relaxed',60,0.5,'Very low','#79cb9b'],['tactical','Tactical',45,0.75,'Low','#8fd4d0'],['standard','Standard',30,1,'Normal','#88b9ff'],['rapid','Rapid',20,1.5,'High','#d1a3ff'],['blitz','Blitz',15,2,'Very high','#ffae65'],['hyper','Hyper',10,3,'Extreme','#ff737f']
].map(([id,name,seconds,multiplier,risk,color])=>[id,Object.freeze({id,name,seconds,multiplier,risk,color})])));
function format(id='standard'){if(typeof id!=='string'||!Object.hasOwn(formats,id))throw Error('Choose a valid Ranked format.');return formats[id]}
function scaleRP(value,id){return Math.sign(value)*Math.round(Math.abs(value)*format(id).multiplier)||0}
function rankedSizes(mode){if(mode==='classic')return [2,3,4];if(mode==='team')return [4,6,8];if(mode==='boss')return [3,4,5,6,7,8];throw Error('Invalid Ranked mode.')}
function rankedSize(mode,size){const allowed=rankedSizes(mode);if(size===undefined)return allowed[0];if(!allowed.includes(size))throw Error('Invalid player count for this Ranked mode.');return size}
function rankedSettings(id,mode='classic',size){const f=format(id);if(!['classic','team','boss'].includes(mode))throw Error('Invalid Ranked mode.');return {mode,rounds:mode==='boss'?0:5,seconds:f.seconds,duplicates:true,bonus:mode==='classic'?5:0,soloLetters:3,partyTiles:0,modifiers:[],rankFormat:f.id,...(mode!=='classic'?{rankSize:rankedSize(mode,size)}:{}),...(mode==='boss'?{bossDifficulty:75}:{})}}
module.exports={formats,format,scaleRP,rankedSettings,rankedSize,rankedSizes};
