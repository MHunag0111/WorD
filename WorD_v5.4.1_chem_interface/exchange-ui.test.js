'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),e=require('./economy'),f=require('./fortune');
const html=fs.readFileSync('public/index.html','utf8');
const script=html.slice(html.indexOf('const lc=n=>'),html.indexOf('async function buyLC('));
const direct=html.slice(html.indexOf('function fortuneSellButton('),html.indexOf('function fortuneReduced('));
function setup(){
 const p={stats:{xp:1000}},inv=f.init(p);inv.cards={precision:4,shard:5,pass:1};inv.boxes={rare:2};inv.owned=['emeraldfortune'];e.init(p);
 function el(tag,cls='',text=''){return {tag,cls,textContent:text,children:[],attrs:{},dataset:{},disabled:false,style:{setProperty(){}},classList:{add(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this[k]=fn},showModal(){this.open=true},close(){this.open=false}}}
 const listeners={},doc={body:el('body'),addEventListener(k,fn){listeners[k]=fn},dispatchEvent(event){listeners[event.type]?.(event)}};
 const panel=el('section'),calls=[],route=[],status=[];
 const ctx=vm.createContext({el,document:doc,CustomEvent:class {constructor(type,{detail}={}){this.type=type;this.detail=detail}},crypto:require('node:crypto'),accountActive:true,kidsEdition:false,s:null,session:null,rankSearching:false,accountBusy:false,fortuneBusy:false,econBusy:false,econSignature:'',econMessage:'',saleOrder:null,economyIdentity:'tester',economyData:e.view(p),fortuneColors:['grey','blue','purple','gold'],fortuneName:x=>x[0].toUpperCase()+x.slice(1),fortuneChest:()=>el('svg'),econPanel:panel,renderEconomy(){},fortuneRender(){},syncRewards(){},txt:(id,text)=>status.push(text),fortuneButton:(label,onclick,disabled)=>Object.assign(el('button','',label),{onclick,disabled}),selectNested:x=>route.push(x),adoptAccount(pr){ctx.economyData=pr.economy},accountApi:async(action,b)=>{calls.push(b);const receipt=e.sell(p,b.item,b.quantity,b.quote,b.order);return {receipt,profile:{economy:e.view(p)}}}});
 vm.runInContext(script+'\n'+direct,ctx);
 const dialog=vm.runInContext('saleDialog',ctx),all=(node)=>[node,...node.children.flatMap(all)],button=(text)=>all(dialog).find(n=>n.tag==='button'&&n.textContent===text),input=()=>all(dialog).find(n=>n.tag==='input');
 return {p,ctx,dialog,panel,button,input,all,route,calls,listeners,status};
}
test('Shop Exchange shows owned items only; inventory Sell opens shared quantity dialog and cancel makes no change',()=>{
 const a=setup();vm.runInContext('renderExchange(economyData)',a.ctx);
 assert.ok(a.all(a.panel).some(n=>n.textContent==='Perfect Precision'));
 assert.ok(!a.all(a.panel).some(n=>n.textContent==='Emerald Fortune'));
 assert.match(html,/\['exchange','Exchange','shop'\]/);assert.match(html,/fortuneSellButton\('card:'\+c.id\)/);assert.match(html,/fortuneSellButton\('box:'\+type\)/);
 const b=vm.runInContext("fortuneSellButton('card:precision')",a.ctx);assert.equal(b.attrs['aria-label'],'Sell Perfect Precision');b.onclick();
 assert.equal(a.dialog.open,true);a.button('MAX').onclick();assert.equal(a.input().value,'4');a.button('−').onclick();assert.equal(a.input().value,'3');assert.ok(a.button('Sell 3 for 12,000 LC'));
 a.input().value='0';a.input().oninput();assert.equal(a.button('Confirm sale').disabled,true);a.button('Cancel').onclick();assert.equal(a.calls.length,0);assert.equal(a.p.fortune.cards.precision,4);
});
test('UI bulk sale credits wallet, updates inventory and shows completion; no duplicate after success',async()=>{
 const a=setup();vm.runInContext("showSale('card:precision')",a.ctx);a.button('MAX').onclick();a.button('Sell 4 for 16,000 LC').onclick();
 await new Promise(resolve=>setImmediate(resolve));assert.equal(a.p.economy.balance,26000);assert.equal(a.p.fortune.cards.precision,0);assert.equal(a.calls.length,1);assert.equal(a.calls[0].quantity,4);assert.ok(a.button('Done'));assert.equal(a.ctx.saleOrder,null);
});
test('uncertain response keeps identical sale reference for retry, preventing a second debit or credit',async()=>{
 const a=setup(),api=a.ctx.accountApi;let first=true;a.ctx.accountApi=async(...args)=>{const result=await api(...args);if(first){first=false;throw Error('Network connection lost')}return result};
 vm.runInContext("showSale('card:shard')",a.ctx);a.button('MAX').onclick();a.button('Sell 5 for 1,250 LC').onclick();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(a.p.fortune.cards.shard,0);assert.ok(a.button('Retry sale'));await a.button('Retry sale').onclick();assert.equal(a.calls.length,2);assert.equal(a.calls[0].order,a.calls[1].order);assert.equal(a.p.economy.balance,11250);assert.ok(a.button('Done'));
});
test('guest and Kids mode cannot open sale dialog; inventory does not offer cosmetics',()=>{
 const a=setup();a.ctx.kidsEdition=true;vm.runInContext("showSale('card:precision')",a.ctx);assert.ok(!a.dialog.open);a.ctx.kidsEdition=false;a.ctx.accountActive=false;vm.runInContext("showSale('card:precision')",a.ctx);assert.ok(!a.dialog.open);assert.equal(vm.runInContext("fortuneSellButton('cosmetic:emeraldfortune')",a.ctx),null);
});
