'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),arcade=require('./arcade'),cos=require('./cosmetics');
const html=fs.readFileSync('public/index.html','utf8'),src=html.slice(html.indexOf('const arcadePanel=el('),html.indexOf('const lc=n=>'));
function el(tag,cls='',text=''){return {tag,className:cls,textContent:text,children:[],dataset:{},style:{setProperty(k,v){this[k]=v}},classList:{toggle(){}},append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this[k]=v}}}
const walk=n=>[n,...n.children.flatMap(walk)];
test('Arcade UI renders all three games and completes a simulated daily reveal sequence',async()=>{const p={stats:cos.blank()},home=el('main'),document={addEventListener(){}};
 const ctx=vm.createContext({el,home,document,setPage(){},setInterval(){},setTimeout(){},crypto,Date,accountActive:true,kidsEdition:false,s:null,session:null,rankSearching:false,accountBusy:false,fortuneBusy:false,econBusy:false,arcadeData:arcade.view(p),economyData:{balance:0},economyIdentity:'test',page:'arcade',lc:n=>n+' LC',accessoryArt:()=>el('div'),chooseLook(){},fortuneReduced:()=>true});
 ctx.accountApi=async(_,b)=>{const data=arcade.play(p,b,Date.now(),()=>0);return {arcade:data,profile:{arcade:data,economy:{balance:p.economy.balance}}}};
 ctx.adoptAccount=profile=>{ctx.arcadeData=profile.arcade;ctx.economyData=profile.economy};
 vm.runInContext(src,ctx);ctx.arcadeRender();const panel=home.children[0],find=t=>walk(panel).find(n=>n.tag==='button'&&n.textContent===t);
 assert.ok(find('Free spin'));assert.ok(find('Get free ticket'));assert.ok(find('Start daily match'));assert.equal(walk(panel).filter(n=>n.className==='arcade-cosmetic').length,4);
 await find('Free spin').onclick();assert.ok(find('Played today').disabled);assert.equal(p.economy.balance,200);
 await find('Get free ticket').onclick();find('Reveal all').onclick();assert.equal(walk(panel).filter(n=>n.className==='arcade-scratch revealed').length,3);
 await find('Start daily match').onclick();const tile=walk(panel).find(n=>n['aria-label']==='Tile 1 hidden');await tile.onclick();assert.equal(walk(panel).filter(n=>n.className.includes('face-up')).length,1);assert.equal(p.economy.balance,400);
});
test('Arcade page is reachable from original navigation and excluded from Kids Mode',()=>{assert.match(html,/\['Arcade',\[\['arcade','Arcade'\]\]\]/);assert.match(html,/#home\[data-hub=arcade\]>\[data-hub-page~=arcade\]/);assert.match(html,/kid[s]?Edition&&\[[^\]]+'arcade'/);assert.match(html,/WorD\. v6\.0\.0 · Arcade Expansion/)});
