'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf('function fortuneRevealLayout('),html.indexOf('function cosmeticEligible('));
function node(tag='div',cls='',text=''){
 const n={tag,className:cls,textContent:text,children:[],dataset:{},style:{setProperty(k,v){this[k]=v}},hidden:false,disabled:false,scrollTop:0,selectors:{},classList:{add(){},remove(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},querySelector(k){return this.selectors[k]??(this.selectors[k]=node())},setAttribute(){},focus(){this.focused=true},remove(){},showModal(){this.open=true},close(){this.open=false},animate(){}};
 return n;
}
function fixture(reduced=false){
 const nodes={},$=id=>nodes[id]??(nodes[id]=node()),card=$('fortuneRevealCard');card.parentElement=node();
 const ctx=vm.createContext({$,el:node,show:(id,v)=>{$(id).hidden=!v},txt:(id,v)=>{$(id).textContent=v},fortuneStopMotion(){},fortuneResetCard:()=>card,fortuneRevealToken:0,fortuneSelection:[],fortuneShown:0,fortuneAnimating:false,fortuneReduced:()=>reduced,fortuneChest:()=>node('svg'),getComputedStyle:()=>({transform:'none'}),fortuneAnimate:async()=>true,fortuneBurst(){},sound(){},fortuneColors:['gray','blue','purple','gold'],fortuneData:{catalog:{rarity:['Common','Rare','Epic','Legendary']}},accessoryArt:()=>node(),chooseLook(){}});
 vm.runInContext(source,ctx);return {ctx,nodes,$,setReduced:v=>{reduced=v}};
}
const reward=(n=0)=>({name:'Reward '+n,r:n%4,type:'card',description:'Effect description'});
test('instant reveal hides the entire cinematic wrapper, not only the chest and stage',async()=>{
 const {ctx,$}=fixture(true);
 await ctx.fortuneOpenReveal([reward()], 'Common Surprise Box','gray');
 assert.equal($('fortuneRevealDialog').dataset.revealMode,'instant');assert.equal($('fortuneRevealDialog').dataset.rewardCount,'single');
 for(const id of ['fortuneCinema','fortuneRevealChest','fortuneRevealStage','fortuneRevealSummary','fortuneRevealAll','fortuneEquip'])assert.equal($(id).hidden,true,id);
 assert.equal($('fortuneStaticCards').hidden,false);assert.equal($('fortuneStaticCards').children.length,1);assert.equal($('fortuneRevealCounter').textContent,'1 reward received');assert.equal($('fortuneRevealNext').textContent,'Finish');
 assert.match(html,/id="fortuneCinema" class="fortune-cinema"/);assert.match(html,/#fortuneRevealDialog #fortuneCinema\[hidden\][^{}]+\{display:none!important;height:0!important/);
});
test('cinematic opens with its stage, hides skip after the single reward, and instant results can reopen in cinematic mode',async()=>{
 const {ctx,$,setReduced}=fixture(true);
 await ctx.fortuneOpenReveal([reward()], 'Common Surprise Box','gray');
 setReduced(false);$('fortuneRevealDialog').close();
 await ctx.fortuneOpenReveal([reward(1)], 'Common Surprise Box','gray');
 assert.equal($('fortuneRevealDialog').dataset.revealMode,'cinematic');assert.equal($('fortuneCinema').hidden,false);assert.equal($('fortuneStaticCards').hidden,true);
 assert.equal($('fortuneRevealAll').hidden,false);assert.equal($('fortuneRevealAll').textContent,'Reveal all / skip animations');
 await ctx.fortuneReveal();assert.equal($('fortuneRevealNext').textContent,'Finish');assert.equal($('fortuneRevealAll').hidden,true);
 assert.equal($('fortuneRevealCounter').textContent,'1 / 1 rewards revealed');await ctx.fortuneReveal();assert.equal($('fortuneRevealDialog').open,false);
});
test('skipping a multi-reward cinematic opening or batch opening switches to the compact grid with no empty stage',async()=>{
 const {ctx,$}=fixture(false),rewards=[reward(1),reward(2),reward(3)];
 await ctx.fortuneOpenReveal(rewards,'Champion Box','gold');
 ctx.fortuneSkip();assert.equal($('fortuneRevealDialog').dataset.rewardCount,'multiple');assert.equal($('fortuneRevealDialog').dataset.revealMode,'instant');
 assert.equal($('fortuneCinema').hidden,true);assert.equal($('fortuneStaticCards').children.length,3);assert.equal($('fortuneRevealCounter').textContent,'3 rewards received');
 $('fortuneRevealDialog').close();await ctx.fortuneOpenReveal(rewards,'Champion Box','gold');
 for(let i=0;i<rewards.length;i++)await ctx.fortuneReveal();assert.equal($('fortuneRevealAll').hidden,false);assert.equal($('fortuneRevealAll').textContent,'View all rewards');
 ctx.fortuneSkip();assert.equal($('fortuneCinema').hidden,true);assert.equal($('fortuneStaticCards').children.length,3);
 $('fortuneRevealDialog').close();await ctx.fortuneOpenReveal(Array.from({length:10},(_,i)=>reward(i)),'10 Common Surprise Boxes','gray',undefined,true,{boxes:10,lc:400});
 assert.equal($('fortuneRevealDialog').dataset.revealMode,'cinematic');assert.equal($('fortuneCinema').hidden,false);assert.equal($('fortuneRevealStage').hidden,false);assert.equal($('fortuneBatchMeta').hidden,false);
 assert.equal($('fortuneRevealAll').hidden,false);assert.equal($('fortuneRevealNext').disabled,false);assert.equal($('fortuneRevealNext').textContent,'Reveal first card');assert.equal($('fortuneRevealCounter').textContent,'0 / 10 rewards revealed');assert.equal($('fortuneStaticCards').hidden,true);
 await ctx.fortuneReveal();assert.equal($('fortuneRevealCounter').textContent,'1 / 10 rewards revealed');assert.equal($('fortuneRevealDialog').dataset.revealMode,'cinematic');assert.equal($('fortuneRevealNext').textContent,'Reveal next card');
 ctx.fortuneSkip();assert.equal($('fortuneRevealDialog').dataset.revealMode,'instant');assert.equal($('fortuneCinema').hidden,true);assert.equal($('fortuneStaticCards').children.length,10);
});

test('batch opening preserves the complete animated sequence for five Champion boxes',async()=>{
 const {ctx,$}=fixture(false),rewards=Array.from({length:15},(_,i)=>reward(i));
 let animationCalls=0;ctx.fortuneAnimate=async()=>{animationCalls++;return true};
 await ctx.fortuneOpenReveal(rewards,'5 Champion Boxes','gold',undefined,true,{boxes:5,lc:0});
 assert.ok(animationCalls>0);assert.equal($('fortuneRevealCounter').textContent,'0 / 15 rewards revealed');assert.equal($('fortuneRevealAll').hidden,false);
 for(let i=0;i<rewards.length;i++){const before=animationCalls;await ctx.fortuneReveal();assert.ok(animationCalls>before);assert.equal($('fortuneRevealCounter').textContent,(i+1)+' / 15 rewards revealed');assert.equal($('fortuneRevealDialog').dataset.revealMode,'cinematic')}
 assert.equal($('fortuneRevealNext').textContent,'Finish');assert.equal($('fortuneRevealAll').textContent,'View all rewards');
 ctx.fortuneSkip();assert.equal($('fortuneStaticCards').children.length,15);
});
test('batch honors reduced motion and shows all rewards immediately',async()=>{
 const {ctx,$}=fixture(true),rewards=Array.from({length:5},(_,i)=>reward(i));
 await ctx.fortuneOpenReveal(rewards,'5 Surprise Boxes','gray',undefined,true,{boxes:5,lc:0});
 assert.equal($('fortuneRevealDialog').dataset.revealMode,'instant');assert.equal($('fortuneCinema').hidden,true);assert.equal($('fortuneStaticCards').children.length,5);
});
test('skipping while batch chest animation is running does not reopen the cinematic panel',async()=>{
 const {ctx,$}=fixture(false),rewards=Array.from({length:5},(_,i)=>reward(i));
 let resolveCharge;const chargeGate=new Promise(resolve=>{resolveCharge=resolve});
 ctx.fortuneAnimate=()=>chargeGate;
 const opening=ctx.fortuneOpenReveal(rewards,'5 Surprise Boxes','gray',undefined,true,{boxes:5,lc:0});
 assert.equal($('fortuneRevealAll').hidden,false);ctx.fortuneSkip();resolveCharge(true);await opening;
 assert.equal($('fortuneRevealDialog').dataset.revealMode,'instant');assert.equal($('fortuneCinema').hidden,true);assert.equal($('fortuneStaticCards').children.length,5);assert.equal($('fortuneRevealNext').textContent,'Finish');
});
