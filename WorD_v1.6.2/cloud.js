'use strict';
const crypto=require('node:crypto');
const url=process.env.SUPABASE_URL?.replace(/\/$/,'');
const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
const clientId=process.env.GOOGLE_CLIENT_ID||'';
const signing=process.env.SESSION_SECRET||'';
const configured=!!(url&&secret); const enabled=!!(configured&&clientId&&signing.length>=32);
let revision=0, pending=null, running=null, fatal=false;
function assertConfig(){if((url||secret)&&!configured)throw Error('Set both SUPABASE_URL and SUPABASE_SECRET_KEY');if(clientId&&!enabled)throw Error('Google sign-in requires Supabase and SESSION_SECRET (32+ characters)');if(configured&&(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)))throw Error('Use the Supabase HTTPS project URL');}
async function request(method,query='',body){const headers={apikey:secret,'Content-Type':'application/json',Prefer:'return=representation'};if(!secret.startsWith('sb_secret_'))headers.Authorization='Bearer '+secret;const res=await fetch(url+'/rest/v1/word_state'+query,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error('Database request failed ('+res.status+')');return res.json()}
async function load(){assertConfig();if(!configured)return null;const rows=await request('GET','?id=eq.1&select=revision,profiles');if(rows.length!==1||!rows[0].profiles||typeof rows[0].profiles!=='object')throw Error('Run database.sql before starting WorD');revision=rows[0].revision;return rows[0].profiles}
function mark(profiles){if(configured)pending=JSON.stringify(profiles)}
async function flush(){if(!configured)return;if(fatal)throw Error('Cloud storage conflict. Restart the service before playing.');if(running){await running;if(pending!==null)return flush();return}if(pending===null)return;running=(async()=>{while(pending!==null){const snapshot=pending;pending=null;try{const rows=await request('PATCH','?id=eq.1&revision=eq.'+revision,{profiles:JSON.parse(snapshot),revision:revision+1});if(rows.length!==1){fatal=true;throw Error('Cloud storage conflict: another server wrote to the database')}revision++}catch(e){if(pending===null)pending=snapshot;throw e}}})();try{await running}finally{running=null}}
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function seal(value,seconds){const payload=Buffer.from(JSON.stringify({value,exp:Date.now()+seconds*1000})).toString('base64url');return payload+'.'+crypto.createHmac('sha256',signing).update(payload).digest('base64url')}
function unseal(token){if(!enabled||typeof token!=='string'||token.length>1024)return null;try{const [p,m,...rest]=token.split('.');if(rest.length)return null;const sig=crypto.createHmac('sha256',signing).update(p).digest(),actual=Buffer.from(m,'base64url');if(sig.length!==actual.length||!crypto.timingSafeEqual(sig,actual))return null;const d=JSON.parse(Buffer.from(p,'base64url'));return d.exp>Date.now()?d.value:null}catch{return null}}
function cookies(req){return Object.fromEntries(String(req.headers.cookie||'').split(';').map(x=>x.trim().split(/=(.*)/s).slice(0,2)).filter(x=>x.length===2))}
function setCookie(res,name,value,maxAge){const cookie=`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;const old=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...old,cookie])}
function session(req){const v=unseal(cookies(req).word_account);return typeof v==='string'&&v.startsWith('google:')?v.slice(7):null}
function challenge(res){const n=crypto.randomBytes(24).toString('hex');setCookie(res,'word_nonce',seal('nonce:'+n,600),600);return n}
async function verify(req,credential){if(!enabled)throw Error('Google sign-in is not configured');if(typeof credential!=='string'||credential.length>7000)throw Error('Invalid Google credential');const nonce=unseal(cookies(req).word_nonce);if(typeof nonce!=='string'||!nonce.startsWith('nonce:'))throw Error('Sign-in expired. Reload the page.');const {OAuth2Client}=require('google-auth-library');const ticket=await new OAuth2Client(clientId).verifyIdToken({idToken:credential,audience:clientId});const p=ticket.getPayload();if(!p||!p.sub||p.nonce!==nonce.slice(6))throw Error('Invalid sign-in challenge. Reload the page.');return {key:hash('google:'+p.sub),name:String(p.given_name||p.name||'Player').slice(0,24)}}
function login(res,key){setCookie(res,'word_account',seal('google:'+key,2592000),2592000);setCookie(res,'word_nonce','',0)}
function logout(res){setCookie(res,'word_account','',0)}
module.exports={configured,enabled,clientId,load,mark,flush,session,challenge,verify,login,logout};
