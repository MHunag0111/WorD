'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf('function fortuneQuantityControls('),html.indexOf('const fortuneArtSeams='));
function el(tag,cls='',text=''){return {tag,cls,textContent:text,children:[],append(...nodes){this.children.push(...nodes)},setAttribute(){}}}
function fixture(){const calls=[],choices=Object.create(null),ctx=vm.createContext({el,fortuneBatchChoices:choices,fortuneBusy:false,fortuneBatchPending:null,fortuneButton:(label,onclick,disabled)=>({textContent:label,onclick,disabled}),accountActive:true,kidsEdition:false,s:null,session:null,rankSearching:false,accountBusy:false,economyIdentity:'tester',crypto:{randomUUID:()=> 'test-batch-order-0001'},fortuneBatchSave(){},fortuneBatchClear(){ctx.fortuneBatchPending=null},txt(){},fortuneRender(){},syncRewards(){},adoptAccount(){},fortuneOpenReveal(...args){calls.push(args)},accountApi:async()=>{throw Error('Connection interrupted')}});
 vm.runInContext(source,ctx);return {ctx,calls,choices};}
test('box quantity selector permits every available count, including 5, 10 and All, and preserves the selection',()=>{
 const {ctx,choices}=fixture(),picked=[],wrap=ctx.fortuneQuantityControls('rare',13,n=>picked.push(n)),[,select,button]=wrap.children;
 assert.equal(select.children.length,13);assert.equal(select.children[4].textContent,'5 boxes');assert.equal(select.children[9].textContent,'10 boxes');assert.equal(select.children[12].textContent,'All (13)');
 select.value='10';select.onchange();assert.equal(button.textContent,'Open ×10');button.onclick();assert.deepEqual(picked,[10]);assert.equal(choices.rare,10);
 const next=ctx.fortuneQuantityControls('rare',6,n=>picked.push(n));assert.equal(next.children[1].value,'6');const empty=ctx.fortuneQuantityControls('epic',0,()=>{});assert.equal(empty.children[1].disabled,true);assert.equal(empty.children[2].disabled,true);
});
test('interrupted bulk openings retry the same reference and then present the complete combined reveal',async()=>{
 const {ctx,calls}=fixture(),requests=[];
 ctx.accountApi=async(action,b)=>{requests.push(b);if(requests.length===1)throw Error('Connection interrupted');return{profile:{},rewards:[{name:'XP'}],boxesOpened:5,lc:200}};
 await ctx.fortuneOpenBatch({operation:'openBatch',type:'rare',quantity:5},'5 boxes','blue');
 assert.equal(ctx.fortuneBatchPending.extra.quantity,5);
 await ctx.fortuneOpenBatch({operation:'openBatch',type:'rare',quantity:5},'5 boxes','blue');
 assert.equal(requests.length,2);assert.equal(requests[0].order,requests[1].order);assert.equal(requests[0].quantity,requests[1].quantity);
 assert.equal(ctx.fortuneBatchPending,null);assert.equal(calls.length,1);assert.equal(calls[0][4],true);assert.equal(calls[0][5].boxes,5);
});
test('batch reveal caps cinematic card flights and preserves ready-only Champion selection',()=>{
 assert.match(html,/Math\.min\(rewards\.length,3\)/);assert.match(html,/if\(batch\)\{fortuneSkip\(\);return\}/);
 assert.match(html,/readyBoxes=f\.champions\.filter\(x=>typeof x\.readyAt==='number'&&x\.readyAt<=at\)/);
 assert.match(html,/boxes:readyBoxes\.slice\(0,qty\)\.map\(x=>x\.id\)/);
});
