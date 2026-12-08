'use strict';
const crypto=require('node:crypto');
const salt=crypto.randomBytes(32), MAX_MESSAGES=80, HISTORY_MS=60*60*1000;
const globalRoom={messages:[]}, rate=new Map();
function senderId(key){return crypto.createHmac('sha256',salt).update(String(key)).digest('hex').slice(0,24)}
function cleanText(input){if(typeof input!=='string'||input.length>240)throw Error('Messages must be 1–240 characters.');const text=input.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();if(!text||text.length>240)throw Error('Messages must be 1–240 characters.');if(/https?:|www\.|(?:[\w-]+\.)+(?:com|net|org|io|gg|sg|me|app|xyz|edu|gov)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s()+.-]*){7,}/i.test(text))throw Error('Please do not share links or contact information in chat.');return text}
function history(channel,now=Date.now()){channel.messages=(channel.messages||[]).filter(m=>now-m.time<HISTORY_MS).slice(-MAX_MESSAGES);return channel.messages}
function post(channel,key,name,input,now=Date.now()){const text=cleanText(input), times=(rate.get(key)||[]).filter(t=>now-t<10000);if(times.length>=3||(times.length&&now-times.at(-1)<1000))throw Error('Slow down a little before sending another message.');if(!rate.has(key)&&rate.size>=20000)throw Error('Chat is busy. Try again later.');const messages=history(channel,now);const sender=senderId(key);if(messages.some(m=>m.sender===sender&&m.text===text&&now-m.time<15000))throw Error('Please avoid repeating the same message.');rate.set(key,[...times,now]);messages.push({id:crypto.randomBytes(12).toString('hex'),sender,name:String(name||'Player').slice(0,24),text,time:now});return history(channel,now)}
function prune(now=Date.now()){history(globalRoom,now);for(const [k,times] of rate)if(now-times.at(-1)>=10000)rate.delete(k)}
module.exports={globalRoom,history,post,prune,cleanText,senderId};
