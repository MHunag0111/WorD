const curve=require('./progression');
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog}=require('./cosmetics'),{ladder}=require('./ranked');
const html=fs.readFileSync('public/index.html','utf8');
const extract=(name,expr)=>vm.runInNewContext(html.split('// '+name+'_START')[1].split('// '+name+'_END')[0]+'\n'+expr,curve);
test('all 26 titles map to the five planned tiers without changing unlock levels',()=>{
 const tier=extract('TITLE_TIERS','titleTier');const counts={};for(const [,,min] of catalog.title){const key=tier(min).key;counts[key]=(counts[key]||0)+1;}assert.deepEqual(counts,{beginner:6,advanced:6,epic:6,mythic:6,divine:2});assert.equal(tier(100).key,'divine');assert.match(html,/el\('strong','tier-heading',t\.name\)/);assert.match(html,/titleStyle\(\$\('profileRank'\),playerTitle\)/);
});
test('RP timeline follows actual divisions, exact points needed, demotion and unique Omega eligibility',()=>{
 const model=extract('RANK_PROGRESS','rankProgressModel');const empty=model(ladder,null);assert.equal(empty.known,false);assert.equal(empty.steps.length,94);assert.ok(empty.steps.every(x=>x.state==='locked'));
 const m=model(ladder,{...ladder[2],rp:235});assert.equal(m.index,2);assert.equal(m.next.name,'Stone');assert.equal(m.steps[3].remaining,80);assert.equal(m.steps[2].state,'current');assert.equal(m.steps[0].state,'reached');assert.equal(m.steps[3].state,'locked');
 const lowered=model(ladder,{...ladder[0],rp:90});assert.equal(lowered.steps[1].remaining,10);assert.equal(lowered.steps[2].state,'locked');
 const capped=model(ladder,{...ladder.at(-1),rp:curve.OMEGA_RP});assert.equal(capped.steps.at(-1).state,'locked');assert.equal(capped.steps.at(-1).remaining,0);assert.equal(capped.steps.at(-2).state,'current');assert.equal(capped.omega,false);
 const omega=model(ladder,{mark:25,rp:curve.OMEGA_RP+100});assert.equal(omega.steps.at(-1).state,'current');assert.equal(omega.next,null);assert.equal(omega.omega,true);
});
test('gameplay-first ordering, unique controls and community at bottom',()=>{
 const indexes=['id="playPanel"','id="name"','id="create"','id="soloLetterCount"','id="solo"','id="daily"','id="rankedPanel"','id="howToPlay"','id="profile"','id="titleCollection"'].map(x=>html.indexOf(x));assert.ok(indexes.every((v,i)=>v>=0&&(!i||v>indexes[i-1])));for(const id of ['name','create','join','solo','daily','homeError','soloLetterCount','kidHomeOptions','kidAvatars','crestAvatars','titleCollection','rankScroll'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);assert.match(html,/target\.append\(panel\)/);
});
test('home solo selector is independent of Ranked and Casual modifiers remain in lobby only',()=>{
 const start=html.indexOf('function selectedSettings()'),end=html.indexOf('function roomType(',start);
 const mk=(tag,text)=>({tag,text,children:[],replaceChildren(...args){this.children=args},value:''});
 const select=mk('select'),roomMode=mk('select');let privateShown=true,kidsCalls=0,rankCalls=0;
 const ctx={kidsEdition:false,privateRanked:false,homeSettings:{mode:'classic',soloLetters:3,modifiers:[]},modes:{classic:['Classic'],royale:['Word Royale'],team:['Team Battle'],tournament:['Tournament'],solo:['Solo Practice']},soloMode:m=>m==='solo',kidSettings:{soloLetters:2,kids:true},$:id=>{assert.ok(['soloLetterCount','roomMode'].includes(id));return id==='roomMode'?roomMode:select},el:(tag,cls,text)=>mk(tag,text),show:(id,v)=>{if(id==='privateIntensity')privateShown=v;else assert.equal(id,'casualModeChoice')},optionsUI:(root)=>{assert.equal(root,'kidHomeOptions');kidsCalls++},paintPrivateIntensity:()=>rankCalls++};
 vm.createContext(ctx);vm.runInContext(html.slice(start,end),ctx);
 vm.runInContext('homeOpts()',ctx);assert.deepEqual(select.children.map(x=>x.value),['2','3','4']);assert.equal(select.value,'3');assert.deepEqual(roomMode.children.map(x=>x.value),['classic','royale','team','tournament']);roomMode.value='tournament';roomMode.onchange();assert.equal(ctx.homeSettings.mode,'tournament');select.value='4';select.onchange();assert.equal(ctx.homeSettings.soloLetters,4);
 ctx.privateRanked=true;vm.runInContext('homeOpts()',ctx);assert.equal(select.value,'4');assert.equal(rankCalls,2);
 ctx.kidsEdition=true;vm.runInContext('homeOpts()',ctx);assert.equal(privateShown,false);assert.equal(kidsCalls,1);assert.deepEqual(select.children.map(x=>x.value),['2','3']);select.value='3';select.onchange();assert.equal(ctx.kidSettings.soloLetters,3);assert.equal(ctx.homeSettings.soloLetters,4);
 assert.ok(!html.includes('id="gameSettings"'));assert.match(html,/optionsUI\('lobbyOptions',s.settings,v=>api\('settings',\{settings:v\}\),!s.host\)/);assert.match(html,/replaceChildren\(grid,modifierChecks\(values,onChange,locked\)/);
});
