'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf('function answerPermissions('),html.indexOf("\nlet optsKey='';function render()"));
const ctx={};vm.runInNewContext(source+';this.permissions=answerPermissions',ctx);
const state={phase:'race',settings:{mode:'bomb'},rules:{},me:'a',turn:'b',spectating:false,myAnswer:''},player={active:true};
const flags=(s,p=player,kids=false)=>JSON.parse(JSON.stringify(ctx.permissions(s,p,kids)));
test('Time Bomb non-holder may type but cannot submit; permissions follow turn changes',()=>{
 assert.deepEqual(flags(state),{canType:true,canSubmit:false});
 assert.deepEqual(flags({...state,turn:'a'}),{canType:true,canSubmit:true});
 assert.deepEqual(flags({...state,turn:'b',myAnswer:'plug'}),{canType:true,canSubmit:false});
 assert.deepEqual(flags({...state,spectating:true}),{canType:false,canSubmit:false});
 assert.deepEqual(flags(state,{active:false}),{canType:false,canSubmit:false});
 assert.deepEqual(flags({...state,phase:'results'}),{canType:false,canSubmit:false});
 assert.deepEqual(flags({...state,settings:{mode:'classic'}}),{canType:true,canSubmit:true});
 assert.deepEqual(flags({...state,rules:{pending:true}}),{canType:false,canSubmit:false});
 assert.deepEqual(flags({...state,settings:{mode:'classic'},myAnswer:'cat'},player,true),{canType:false,canSubmit:false});
});
test('race UI separates typing and submission, and submit handler enforces permissions',()=>{
 assert.match(html,/submitButton\.disabled=!can;/);
 assert.match(html,/\$\('word'\)\.disabled=!canType;/);
 assert.match(html,/\$\('wordform'\)\.onsubmit=e=>\{e\.preventDefault\(\);if\(!s\|\|!answerPermissions\(s,me\(\),kidsEdition\)\.canSubmit\)return;api\('answer'/);
 const race=html.slice(html.indexOf("if(s.phase==='race'){if(changed){tiles('tiles'"),html.indexOf("\nif(s.phase==='results'&&s.result)"));
 assert.equal((race.match(/\$\('word'\)\.value=''/g)||[]).length,1);
 assert.match(race,/if\(changed\)\{tiles\('tiles',s\.letters,true\);\$\('word'\)\.value=''/);
});
test('actual race renderer keeps a waiting player draft editable across polls and bomb handoffs',()=>{
 const elements=new Map();const $=id=>{if(!elements.has(id))elements.set(id,{value:'',disabled:false,focus(){},querySelector(){return $('submit')},replaceChildren(){}});return elements.get(id)};
 const s={...state,letters:['p','g'],used:[],players:[{id:'a',active:true},{id:'b',active:true}],rules:{},votes:0,threshold:2};
 const calls=[];const env={s,m:player,kidsEdition:false,changed:true,solo:false,$,tiles(){},sound(){},show(){},txt(){},chosenMods(){return []},el(){},liveCheck(){},tick(){},lastSecond:null,api:(...args)=>calls.push(args),me:()=>player};
 vm.createContext(env);vm.runInContext(source,env);
 const race=html.slice(html.indexOf("if(s.phase==='race'){if(changed){tiles('tiles'"),html.indexOf("\nif(s.phase==='results'&&s.result)"));
 const render=()=>vm.runInContext(race,env);render();assert.equal($('word').disabled,false);assert.equal($('submit').disabled,true);
 $('word').value='ping';env.changed=false;render();assert.equal($('word').value,'ping');
 const handler=html.match(/\$\('wordform'\)\.onsubmit=e=>\{e\.preventDefault\(\);if\(!s\|\|!answerPermissions\(s,me\(\),kidsEdition\)\.canSubmit\)return;api\('answer',\{word:\$\('word'\)\.value\}\)\};/)[0];vm.runInContext(handler,env);
 $('wordform').onsubmit({preventDefault(){}});assert.equal(calls.length,0);
 s.turn='a';render();assert.equal($('word').value,'ping');assert.equal($('submit').disabled,false);$('wordform').onsubmit({preventDefault(){}});assert.equal(calls.length,1);assert.equal(calls[0][1].word,'ping');
 s.turn='b';render();assert.equal($('word').disabled,false);assert.equal($('submit').disabled,true);assert.equal($('word').value,'ping');
});
