const curve=require('./progression');
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {catalog,clean,defaults}=require('./cosmetics'),{ladder,names}=require('./ranked');
const html=fs.readFileSync('public/index.html','utf8');
test('expanded cosmetics: catalog matches browser fallback, unique IDs, level gating, vector art, legacy equipment',()=>{
 const client=JSON.parse(html.match(/catalog=(\{[^\n]+?\});\nconst guestLook/)[1]);assert.deepEqual(client,catalog);
 assert.equal(catalog.frame.length,21);assert.equal(catalog.symbol.length,26);
 for(const key of ['frame','symbol'])for(const [id,,level] of catalog[key]){
  assert.equal(catalog[key].filter(x=>x[0]===id).length,1);
  assert.equal(clean({[key]:id},curve.xpThreshold(level))[key],id);
  if(level>1)assert.equal(clean({[key]:id},curve.xpThreshold(level)-1)[key],defaults[key]);
 }
 const frames=JSON.parse(html.match(/const ornateFrames=(\{[^\n]+\});/)[1]),symbols=JSON.parse(html.match(/const legendaryPaths=(\{[^\n]+\});/)[1]);
 assert.equal(Object.keys(frames).length,17);assert.equal(frames.flame[3],"phoenix");assert.equal(Object.keys(symbols).length,19);
 for(const id of Object.keys(frames))assert.ok(id==='temporalrift'||catalog.frame.some(x=>x[0]===id));for(const id of Object.keys(symbols))assert.ok(id==='omniscience'||catalog.symbol.some(x=>x[0]===id));
 assert.equal(clean({frame:'crystal',symbol:'crown'},curve.xpThreshold(12)).frame,'crystal');
 const fn=vm.runInNewContext(html.split('// PROGRESSION_EVENTS_START')[1].split('// PROGRESSION_EVENTS_END')[0]+'\nprogressionEvents',curve);
 const events=fn({xp:curve.xpThreshold(5)-1},{xp:curve.xpThreshold(5)},catalog,names);const items=events.find(x=>x.kind==='unlock').items;assert.ok(items.some(i=>i.value==='verdant'));assert.ok(items.some(i=>i.value==='sword'));
});
test('rank preview is populated independently of matchmaking and matches authoritative ladder',()=>{
 assert.deepEqual(JSON.parse(html.match(/const previewLadder=(\[[^\n]+\]);/)[1]),ladder);assert.equal(ladder.length,93);assert.equal(names.length,25);assert.match(html,/id="cosmeticDialog"/);assert.match(html,/function previewRank/);assert.match(html,/30,690 RP/);for(let i=0;i<25;i++)assert.ok(fs.existsSync('public/ranks/'+i+'.webp'));
});

// v4.7.1 cosmetic rarity UI regression tests.
{
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fortune=require('./fortune'),developer=require('./developer-cosmetics');
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf('function renderFortuneCosmetics('),html.indexOf('function fortuneRender('));
function render({owner=false,owned=[],appearance={}}={}){
 const f=developer.decorate({...fortune.view({}),owned},owner),calls=[];
 const el=(tag,cls='',text='')=>({tag,cls,text,children:[],dataset:{},style:{setProperty(k,v){this[k]=v}},append(...nodes){this.children.push(...nodes)}});
 const item=(g,color)=>{const a=el('div','fortune-item');a.style.setProperty('--fc',color);g.append(a);return a};
 const fortuneColors=['#b5bfcc','#79c4ff','#cf9dff','#ffda85'];
 const root=el('div');
 const fn=vm.runInNewContext(source+'\nrenderFortuneCosmetics',{el,fortuneColors,appearance,accessoryArt:(key,value)=>({key,value}),fortuneName:x=>x[0].toUpperCase()+x.slice(1),fortuneButton:(label,fn,disabled)=>({label,fn,disabled}),chooseLook:(...args)=>calls.push(args)});
 fn(root,f,f.catalog,item);return {root,f,calls,fortuneColors};
}
const cardsIn=section=>section.children[1].children.filter(x=>x.cls==='fortune-item');
test('box and event cosmetics are grouped once in four ascending rarity sections, including empty Common',()=>{
 const {root,f,fortuneColors}=render({owned:['fortunechosen','foundingplayer']});
 assert.equal(root.children.length,4);assert.equal(cardsIn(root.children[1]).length,4);assert.equal(cardsIn(root.children[2]).length,4);const [heading,...sections]=root.children[0].children;
 assert.equal(heading.text,'Box & official event cosmetics · 2 / 28');
 assert.deepEqual(sections.map(s=>s.children[0].text),['Common · 0 / 0 owned','Rare · 1 / 4 owned','Epic · 0 / 10 owned','Legendary · 1 / 14 owned']);
 assert.deepEqual(sections.map(s=>cardsIn(s).length),[0,4,10,14]);
 assert.equal(sections[0].children[1].children[0].text,'No Common cosmetics currently available.');
 sections.forEach((s,r)=>{assert.equal(s.dataset.rarity,String(r));assert.equal(s.style['--fc'],fortuneColors[r]);assert.deepEqual(cardsIn(s).map(c=>c.children[1].text),f.catalog.cosmetics.filter(c=>c.r===r&&!c.seasonal&&!c.shopExclusive&&!c.arcadeExclusive).map(c=>c.name));});
 assert.match(html,/renderFortuneCosmetics\(root,f,cat,item\);/);
});
test('rarity grouping preserves source labels, artwork and equip behavior; developer collection remains separate',()=>{
 const {root,calls}=render({owner:true,owned:['fortunechosen','emeraldfortune','foundingplayer'],appearance:{title:'Fortune’s Chosen'}});
 assert.equal(root.children.length,5);const [collection,christmas,newyear,shop,dev]=root.children;assert.equal(cardsIn(christmas).length,4);assert.equal(cardsIn(newyear).length,4);assert.equal(shop.children[0].text,'Weekly Shop Collection · 0 / 6 owned');assert.equal(cardsIn(shop).length,6);assert(cardsIn(shop).every(c=>c.children[2].text.includes('Weekly shop exclusive')&&c.children[3].disabled));
 assert.equal(dev.children[0].text,'Developer Exclusive Collection · 6 / 6 owned');
 assert.equal(cardsIn(dev).length,6);assert(cardsIn(dev).every(c=>c.children[2].text.includes('Developer exclusive')));
 const cards=collection.children.slice(1).flatMap(cardsIn),find=name=>cards.find(c=>c.children[1].text===name);
 assert.equal(cards.length,28);
 assert.equal(find('Fortune’s Chosen').children[3].label,'Equipped');assert.equal(find('Fortune’s Chosen').children[3].disabled,true);
 const emerald=find('Emerald Fortune');assert.equal(emerald.children[3].disabled,false);assert.deepEqual(emerald.children[0].children[0],{key:'skin',value:'emeraldfortune'});emerald.children[3].fn();assert.deepEqual(calls,[['skin','emeraldfortune']]);
 assert.match(find('Founding Player').children[2].text,/Official giveaway only · Owned/);assert.match(find('The Forest Wanderer').children[2].text,/Relaxed Champion Box · Locked/);assert.equal(find('The Forest Wanderer').children[3].disabled,true);
});

}

// v4.7.2: collection-first profile UI; all reward authorization stays on the server.
{
const html=fs.readFileSync('public/index.html','utf8');
const collectionCode=html.slice(html.indexOf('function collectionItems('),html.indexOf('function previewAccessory('));
const galleryCode=html.slice(html.indexOf('function cosmeticCard('),html.indexOf('\n',html.indexOf('function cosmeticGalleryUI(')));
const previewCode=html.slice(html.indexOf('function previewAccessory('),html.indexOf('\n',html.indexOf('function previewAccessory(')));
test('eight tab-controlled cosmetic panels replace independent disclosures',()=>{
 const body=html.slice(html.indexOf('<div class="cosmetic-collections">'),html.indexOf('<h3 style="margin-top:16px">Your vocabulary collection'));
 assert.equal((body.match(/<details class="cosmetic-section"/g)||[]).length,8);
 assert.equal((body.match(/data-cosmetic-tab=/g)||[]).length,8);
 for(const key of ['skin','bg','victory','frame','banner','symbol'])assert.match(body,new RegExp('<details class="cosmetic-section" id="collection-'+key+'"><summary>.*?id="equipped-'+key+'".*?id="count-'+key+'".*?id="gallery-'+key+'"'));
 assert.match(body,/id="titleCollection"><summary>.*?id="equipped-title".*?id="titleGallery"/);
 assert.doesNotMatch(body,/<details[^>]*\bopen\b/);
 for(const id of ['tileSkin','titleSkin','bgSkin','victorySkin','frameSkin','bannerSkin','symbolSkin','accessoryGallery','galleryEmblems'])assert.ok(!html.includes('id="'+id+'"'));
 assert.match(html,/titleUI\(\);lookUI\(\);cosmeticGalleryUI\(\)/);
 assert.match(html,/victoryPalette\(effect\)\[i%4\]/);
});
function fixture(){
 const nodes={},calls=[],owned=new Set(['reward']),trials=new Set(),appearance={skin:'classic',bg:'classic',victory:'confetti',frame:'plain',banner:'plain',symbol:'initial',crest:0,avatar:'🦊'};
 const el=(tag,cls='',text='')=>({tag,cls,text,children:[],attrs:{},dataset:{},setAttribute(k,v){this.attrs[k]=v},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},showModal(){this.open=true},close(){this.open=false}});
 const $=id=>nodes[id]??(nodes[id]=el('div'));
 const context={catalog,appearance,fortuneData:{catalog:{cosmetics:[{key:'skin',value:'reward',name:'Owned box'},{key:'skin',value:'event',name:'Event',event:true},{key:'skin',value:'dev',name:'Developer',developer:true}]}},fortuneOwned:(key,id)=>owned.has(id),fortuneTrial:(key,id)=>trials.has(id),cosmeticEligible:(key,id,min)=>min<=1||trials.has(id)||(key==='frame'&&id==='divine'),cosmeticSaved:(key,id)=>key==='frame'&&id==='divine',level:()=>1,legacyCosmetics:{frame:'divine'},collectionKeys:['skin','bg','victory','frame','banner','symbol'],gallerySignatures:{},$,el,txt:(id,text)=>{$(id).text=text},isAnimated:()=>false,accessoryArt:(key,id)=>({key,id}),profile:{xp:0},xpThreshold:n=>n*50,show:(id,visible)=>{$(id).visible=visible},chooseLook:async(key,id)=>{calls.push([key,id]);appearance[key]=id;if(key==='symbol')appearance.crest=null}};
 context.emblemMotionFamilies=JSON.parse(html.match(/const emblemMotionFamilies=(\{[^\n]+?\});/)[1]);const ctx=vm.createContext(context);vm.runInContext("const collectionTiers=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Exclusive'];\n"+html.match(/function rarityTag\([^\n]+/)[0]+'\n'+html.match(/function levelCollectionRarity\([^\n]+/)[0]+'\n'+collectionCode+'\n'+galleryCode+'\n'+previewCode,ctx);return {ctx,nodes,owned,trials,appearance,calls};
}
test('all six accessory collections populate once, preserve equipment, list public locked rewards and hide unowned developer items',()=>{
 const {ctx,nodes,owned,appearance}=fixture();vm.runInContext('cosmeticGalleryUI()',ctx);
 for(const key of ['skin','bg','victory','frame','banner','symbol'])assert.equal(nodes['gallery-'+key].children.filter(n=>n.tag==='article').length,catalog[key].length+(key==='skin'?2:0)-(key==='symbol'?1:0));
 assert.equal(nodes['equipped-symbol'].text,'Equipped: Rank crest');assert.equal(nodes['gallery-victory'].children[0].dataset.equipped,'true');
 assert.ok(nodes['gallery-frame'].children.some(b=>b.children[1].text==='Divine radiance'&&b.children[3].text==='Preserved ✓'));
 assert.equal(nodes['gallery-skin'].children.at(-2).children[1].text,'Owned box');assert.equal(nodes['gallery-skin'].children.at(-1).children.at(-1).disabled,true);
 owned.add('dev');appearance.skin='dev';vm.runInContext('cosmeticGalleryUI()',ctx);assert.equal(nodes['equipped-skin'].text,'Equipped: Developer');assert.equal(nodes['gallery-skin'].children.length,catalog.skin.length+3);
 owned.clear();vm.runInContext('cosmeticGalleryUI()',ctx);assert.equal(nodes['gallery-skin'].children.length,catalog.skin.length+2);
});
test('legacy emoji avatar displays as Monogram and is absent from the Original gallery',()=>{
 const {ctx,nodes,appearance}=fixture();appearance.symbol='emoji';appearance.crest=null;
 vm.runInContext('cosmeticGalleryUI()',ctx);
 assert.equal(nodes['equipped-symbol'].text,'Equipped: Monogram');
 assert.equal(nodes['gallery-symbol'].children.filter(n=>n.tag==='article').length,catalog.symbol.length-1);
 assert.ok(!nodes['gallery-symbol'].children.some(b=>b.tag==='article'&&b.children[1].text==='Emoji avatar'));
 assert.equal(nodes['count-symbol'].text,'1 / '+(catalog.symbol.length-1)+' unlocked · Select a cosmetic to preview');
 assert.equal(clean({symbol:'emoji'},0).symbol,'emoji');
 assert.doesNotMatch(html,/id=\"avatars\"/);assert.match(html,/look\?\.symbol==='emoji'\)look=\{\.\.\.look,symbol:'initial'\}/);
});
test('gallery direct equip rechecks entitlements, locked items stay previewable, and counts are accurate',async()=>{
 const {ctx,nodes,owned,calls}=fixture();vm.runInContext('cosmeticGalleryUI()',ctx);
 const cards=nodes['gallery-skin'].children,find=id=>cards.find(c=>c.dataset.item===id);
 assert.equal(nodes['cosmetic-total-skin'].text,'· 2/'+(catalog.skin.length+2));
 assert.equal(find('event').children.at(-1).disabled,true);assert.equal(typeof find('event').children[0].onclick,'function');
 const equip=find('reward').children.at(-1);owned.clear();await equip.onclick();assert.deepEqual(calls,[]);owned.add('reward');await equip.onclick();assert.deepEqual(calls,[['skin','reward']]);
});
test('victory and reward previews enforce unlocks and recheck ownership before equipping',async()=>{
 const {ctx,nodes,owned,appearance,calls}=fixture();vm.runInContext("previewAccessory('victory','gold')",ctx);assert.equal(nodes.cosmeticPreviewStatus.textContent,'Locked · Level 5');assert.equal(nodes.equipPreview.visible,false);await nodes.equipPreview.onclick();assert.deepEqual(calls,[]);
 vm.runInContext("previewAccessory('skin','reward')",ctx);assert.equal(nodes.equipPreview.visible,true);assert.equal(nodes.cosmeticPreviewText.text,'Letter tile style · Fortune box');owned.clear();await nodes.equipPreview.onclick();assert.deepEqual(calls,[]);
 owned.add('reward');await nodes.equipPreview.onclick();assert.deepEqual(calls,[['skin','reward']]);assert.equal(appearance.skin,'reward');assert.equal(nodes.cosmeticDialog.open,false);
 vm.runInContext("previewAccessory('symbol','initial')",ctx);assert.equal(nodes.equipPreview.visible,true);await nodes.equipPreview.onclick();assert.equal(appearance.crest,null);assert.equal(nodes.cosmeticDialog.open,false);
});
}

test('emblem collection displays all six motion families and a static category without duplicating cards',()=>{
 const html=fs.readFileSync('public/index.html','utf8');
 const families=JSON.parse(html.match(/const emblemMotionFamilies=(\{[^\n]+?\});/)[1]);
 const group=html.slice(html.indexOf('function groupEmblemCards('),html.indexOf('function previewAccessory('));
 const items=catalog.symbol.filter(([id])=>id!=='emoji').map(([id,label,min])=>({id,label,min}));
 const ctx=vm.createContext({emblemMotionFamilies:families,items,el:(tag,cls,text)=>({tag,cls,text}),collectionEligible:(key,item)=>item.min===1});
 const nodes=vm.runInContext(group+';groupEmblemCards(items,item=>({tag:"button",id:item.id}))',ctx);
 assert.equal(nodes.filter(n=>n.tag==='h4').length,7);
 assert.equal(nodes.filter(n=>n.tag==='button').length,items.length);
 assert.equal(new Set(nodes.filter(n=>n.tag==='button').map(n=>n.id)).size,items.length);
 assert.match(nodes[0].text,/Classic · Static/);
});

test('shop panel groups available offers, removes owned cosmetics, and renders discounted artwork with one purchase action',()=>{
 const economy=require('./economy'),fortune=require('./fortune'),p={stats:{xp:100000}};
 fortune.init(p).owned.push('emeraldfortune');
 const d=economy.view(p,Date.UTC(2026,11,27,18)),html=fs.readFileSync('public/index.html','utf8');
 const source=html.slice(html.indexOf('function shopSection('),html.indexOf('\nconst access='));
 const el=(tag,cls='',text='')=>({tag,cls,text,children:[],dataset:{},style:{setProperty(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(){}});
 const econPanel=el('section'),walletButton=el('button'),ctx=vm.createContext({el,econPanel,walletButton,lc:n=>n+' LC',kidsEdition:false,accountActive:true,economyData:d,page:'shop',nestedKey:'shop',econBusy:false,econSignature:'',econMessage:'',econOrder:null,s:null,session:null,rankSearching:false,accountBusy:false,fortuneBusy:false,saleOrder:null,shopRefreshing:false,shopExpired:()=>false,fortuneData:fortune.view(p),fortuneColors:['gray','blue','purple','gold'],fortuneChest:()=>el('svg'),accessoryArt:(k,v)=>el('div','art',v),emblem:()=>el('div','emblem'),cosmeticTypeName:k=>k,document:{createTextNode:s=>s}});
 vm.runInContext(source+'\nrenderEconomy()',ctx);
 const sections=econPanel.children.filter(n=>n.cls==='shop-section');assert.deepEqual(sections.map(n=>n.children[0].text),['Christmas 2026 shop','Daily deals','Weekly exclusives','Weekly spotlight','Surprise Boxes','Cosmetic catalog']);
 const cards=sections.flatMap(section=>section.children[2].children||[]).filter(n=>n.cls==='shop-product');
 assert.equal(cards.length,d.shop.filter(x=>!x.owned).length);
 assert.ok(cards.every(c=>c.children[0].cls==='shop-preview'&&c.children[1].children.at(-1).cls==='shop-buy'));
 assert.ok(!cards.some(c=>c.children[1].children[1].text==='Emerald Fortune'));
 assert.deepEqual(cards.filter(c=>c.children[0].children.some(n=>n.cls==='shop-discount')).length,d.shop.filter(x=>!x.owned&&x.discount).length);
 assert.match(html,/shop-buy\{width:100%;margin-top:auto/);assert.match(html,/wordShopReflection/);assert.match(html,/prefers-reduced-motion:reduce/);
});
