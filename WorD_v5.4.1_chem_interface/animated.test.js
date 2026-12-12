'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean,defaults}=require('./cosmetics'),{names}=require('./ranked'),curve=require('./progression');
const html=fs.readFileSync('public/index.html','utf8');
test('tile and background expansion is level gated with matching preview and wallpaper rules',()=>{
 assert.equal(catalog.skin.length,17);assert.equal(catalog.bg.length,22);
 for(const key of ['skin','bg'])for(const [id,,lv] of catalog[key]){
  assert.equal(catalog[key].filter(e=>e[0]===id).length,1);
  assert.equal(clean({[key]:id},curve.xpThreshold(lv))[key],id);
  if(lv>1)assert.equal(clean({[key]:id},curve.xpThreshold(lv)-1)[key],defaults[key]);
  if(id!=='classic')assert.ok(html.includes(key==='skin'?'.tile.'+id:'[data-bg='+id+']'));
 }
 assert.match(html,/id="gallery-skin"/);assert.match(html,/id="gallery-bg"/);
 assert.match(html,/data-cosmetic-motion=off/);assert.match(html,/prefers-reduced-motion:reduce/);
 assert.match(html,/kidsEdition\|\|skin==='classic'/);
});
test('animated cosmetics are high-level unlocks, recognized in rewards without changing XP',()=>{
 const map=vm.runInNewContext(html.match(/const animatedCosmetics=(\{[^\n]+\});/)[1]?'('+html.match(/const animatedCosmetics=(\{[^\n]+\});/)[1]+')':'{}');
 for(const [key,items] of Object.entries(map))for(const id of items){assert.ok(catalog[key].find(e=>e[0]===id&&e[2]>=45));}
 const events=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 const out=events({xp:curve.xpThreshold(100)-1},{xp:curve.xpThreshold(100)},catalog,names);
 const unlocks=out.find(e=>e.kind==='unlock').items;
 assert.ok(unlocks.some(i=>i.category==='skin'&&i.value==='genesis'));
 assert.ok(unlocks.some(i=>i.category==='bg'&&i.value==='genesis'));
});

test('every decorative frame and drawn emblem receives independent, correctly labeled motion layers',()=>{
 const make=(tag,cls='')=>({tag,cls,children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v}},classList:{add(c){this[c]=true}},setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)}});
 const source=html.slice(html.indexOf('const ornateFrames='),html.indexOf('function lookUI('));
 const labels=html.split('const animatedCosmetics=')[1].split('function victoryPalette(')[0];
 const ctx=vm.createContext({el:make,document:{createElementNS:(ns,tag)=>make(tag)},crestArt:()=>make('img','crest-img')});
 vm.runInContext(source+'\nconst animatedCosmetics='+labels,ctx);
 const render=(frame,symbol,crest)=>vm.runInContext(`emblem('W',${JSON.stringify({frame,symbol,crest})})`,ctx);
 const frameIDs=[...catalog.frame.map(e=>e[0]),'temporalrift','wingdestiny','ancientoak','prismwings','anniversaryradiance','devcrown'];
 const symbolIDs=[...catalog.symbol.map(e=>e[0]),'omniscience','arcanefortune','genesisfate','manuscript','eventgenesis','devorigin'];
 for(const id of frameIDs){const d=render(id,'initial');const layer=d.children.find(c=>c.classList['frame-motion']);assert.equal(!!layer,id!=='plain',id);assert.equal(!!vm.runInContext(`isAnimated('frame',${JSON.stringify(id)})`,ctx),id!=='plain');if(layer){assert.equal(layer.attrs['aria-hidden'],'true');assert.equal(layer.children[0].attrs.pathLength,100);}}
 for(const id of symbolIDs){const d=render('plain',id);const active=!['initial','emoji'].includes(id);assert.equal(!!d.dataset.symbolMotion,active,id);assert.equal(!!vm.runInContext(`isAnimated('symbol',${JSON.stringify(id)})`,ctx),active);assert.equal(d.children.some(c=>c.classList['emblem-symbol']),active);}
 const premium=render('wingdestiny','devorigin');assert.equal(premium.dataset.frameMotion,'grand');assert.equal(premium.dataset.symbolMotion,'grand');assert.equal(premium.children.find(c=>c.classList['frame-motion']).children.length,6);
 const crest=render('wingdestiny','devorigin',0);assert.equal(crest.dataset.symbolMotion,undefined);assert.equal(crest.children[0].cls,'crest-img');assert.equal(crest.dataset.frameMotion,'grand');
});

test('signature emblem movement is not overridden by legacy glow-only CSS',()=>{
 const css=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
 for(const [id,name,lv] of [['orbit','orbitGyro',20],['shield','shieldPulse',2],['gem','gemFacet',6],['rune','runeCompass',32],['sun','solarTurn',36],['infinity','infinityBreath',55],['cosmicrune','astralMandalaSpin',65],['sovereign','celestialCrownRise',75],['origin','originSigilTurn',100]]){
  assert.equal(catalog.symbol.find(e=>e[0]===id)[2],lv);
  const rules=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].includes('[data-symbol='+id+']')&&/animation:/.test(m[2]));
  assert.equal(rules.length,1,id+' has conflicting animation rules');
  assert.ok(rules[0][1].includes('>.emblem-symbol'));
  assert.ok(rules[0][2].includes('animation:'+name+' '));
  assert.match(css,new RegExp('@keyframes '+name+'\\{'));
 }
 assert.ok(html.includes("orbit:'M12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4"),'orbit emblem path was refined');
});

test('ornament geometry has independent symmetric kinetic layers and each drawn emblem has a signature',()=>{
 const make=(tag,cls='')=>({tag,cls,children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v}},classList:{add(c){this[c]=true}},setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)}});
 const source=html.slice(html.indexOf('const ornateFrames='),html.indexOf('function lookUI('));
 const ctx=vm.createContext({el:make,document:{createElementNS:(ns,tag)=>make(tag)},crestArt:()=>make('img','crest-img')});
 vm.runInContext(source,ctx);
 const render=(frame,symbol)=>vm.runInContext(`emblem('W',${JSON.stringify({frame,symbol})})`,ctx);
 const symbols=[...catalog.symbol.map(e=>e[0]),'omniscience','arcanefortune','genesisfate','manuscript','eventgenesis','devorigin'].filter(id=>!['initial','emoji'].includes(id));
 const signatures=[];
 for(const id of symbols){const d=render('plain',id);assert.ok(['pulse','royal','hover','rotational','cosmic','aura'].includes(d.dataset.symbolFamily),id);const m=html.match(new RegExp('\\[data-symbol='+id+'\\]>.emblem-symbol\\{animation:([a-zA-Z]+) '));assert.ok(m,id);signatures.push(m[1]);}
 assert.equal(new Set(signatures).size,symbols.length);
 for(const id of ['verdant','sapphirelace','frostspire','wingdestiny','devcrown','prismaticlace']){const d=render(id,'initial');const ornament=d.children.find(c=>c.classList['frame-ornament']);const quarters=ornament.children.filter(c=>c.tag==='g');assert.equal(quarters.length,4,id);for(let i=0;i<4;i++){assert.equal(quarters[i].attrs.transform,'rotate('+(i*90)+' 50 50)');assert.ok(quarters[i].children.some(c=>c.attrs.class?.includes('frame-line-main')));assert.ok(quarters[i].children.some(c=>c.attrs.class?.includes('frame-line-accent')));}}
 for(const id of ['steel','gold','crystal','cosmic'])assert.ok(render(id,'initial').children.find(c=>c.classList['frame-motion']).children.some(c=>c.attrs.class==='frame-basic-rail'),id);
 for(const id of ['orbit','cosmicrune','origin'])assert.ok(render('plain',id).children[0].children.length>=2,id);
 assert.match(html,/stroke-dasharray:10 40 10 40/);
});

test('live leaderboard keeps animated avatars mounted during polls, status changes and sorting',()=>{
 class Node{constructor(tag,cls='',text=''){this.tag=tag;this.cls=cls;this.textContent=text;this.children=[];this.dataset={};this.style={};this.parentNode=null}get lastElementChild(){return this.children.at(-1)}append(...nodes){for(const n of nodes)this.insertBefore(n,null)}insertBefore(n,b){if(n===b)return;if(n.parentNode)n.remove();const i=b?this.children.indexOf(b):this.children.length;this.children.splice(i,0,n);n.parentNode=this}moveBefore(n,b){this.insertBefore(n,b)}remove(){if(this.parentNode){const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null}}replaceWith(n){this.parentNode.insertBefore(n,this);this.remove()}}
 const root=new Node('div'),state={code:'ROOM',me:'a',phase:'lobby',settings:{mode:'classic'},host:true,ranked:false};let avatarBuilds=0;
 const ctx=vm.createContext({s:state,kidsEdition:false,el:(...a)=>new Node(...a),emblem:()=>{avatarBuilds++;return new Node('div','emblem')},pname:p=>p.name,inspectButton:n=>new Node('button','',n),titleText:n=>new Node('small','',n),rankBadge:()=>new Node('span','rank'),bestCrestDivision:()=> 'I',root});
 vm.runInContext(html.slice(html.indexOf('function playerAvatarSpec('),html.indexOf('function playerRows()')),ctx);
 const a={id:'a',name:'Alpha',look:{frame:'divine',symbol:'devorigin',title:'The Creator'},score:0,active:true,online:true},b={id:'b',name:'Beta',look:{frame:'gold',symbol:'orbit'},score:0,active:true,online:true,kickable:true};
 const sync=players=>{ctx.list=players;vm.runInContext('syncLivePlayerRows(root,list)',ctx)};
 sync([a,b]);const rowA=root.children[0],rowB=root.children[1],avA=rowA.children[1],avB=rowB.children[1];
 sync([a,b]);assert.equal(avatarBuilds,2);assert.equal(root.children[0],rowA);assert.equal(rowA.children[1],avA);
 state.phase='race';b.score=12;b.answered=true;sync([b,a]);assert.equal(root.children[0],rowB);assert.equal(rowB.children[1],avB);assert.equal(rowA.children[1],avA);assert.equal(rowB.children[3].textContent,'12 pts');assert.equal(rowB.children[2].children[1].textContent,'Word found ✓');assert.equal(avatarBuilds,2);
 a.look.title='Rookie';sync([b,a]);assert.equal(rowA.children[1],avA);a.look.symbol='origin';sync([b,a]);assert.notEqual(rowA.children[1],avA);assert.equal(avatarBuilds,3);
 sync([a]);assert.equal(root.children.length,1);assert.equal(root.children[0],rowA);
});

test('light backgrounds and new victory effects are level gated and use real artwork and palettes',()=>{
 const bg=['porcelain','peachbloom','mintgarden','lavendercloud','opaldaybreak','celestialivory'];
 const effects=['petalrain','crystalburst','sunburst','opalbloom','celestialnova'];
 const palette=vm.runInNewContext(html.match(/function victoryPalette\(id\)\{[^\n]+\}/)[0]+'\nvictoryPalette');
 for(const [key,ids] of [['bg',bg],['victory',effects]])for(const id of ids){const e=catalog[key].find(x=>x[0]===id);assert.ok(e,id);assert.equal(clean({[key]:id},curve.xpThreshold(e[2]))[key],id);assert.equal(clean({[key]:id},curve.xpThreshold(e[2])-1)[key],defaults[key]);assert.ok(html.includes(key==='bg'?'[data-theme='+id+']':'[data-effect='+id+']'));}
 assert.equal(new Set(effects.map(id=>JSON.stringify(palette(id)))).size,5);
 assert.match(html,/case 'victory':art.append\(victoryArt\(i.value\)\)/);
 assert.match(html,/\.hub-hero button\{background:var\(--panel2\);color:var\(--ink\)/);
 assert.doesNotMatch(html,/button:not\(\.secondary\):not\(\.ghost\):not\(\.danger\)/);
 assert.match(html,/box.dataset.effect=effect/);
});
