const {test}=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('./server');
test('brand assets and favicon are served by the game server',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 try {
  const page=await (await fetch(url)).text();
  assert.match(page,/src="\/brand\/logo\.webp"/);
  assert.match(page,/rel="icon" type="image\/png" href="\/brand\/favicon\.png"/);
  for(const [name,type] of [['logo.webp','image/webp'],['favicon.png','image/png']]) {
   const res=await fetch(url+'/brand/'+name);
   assert.equal(res.status,200); assert.equal(res.headers.get('content-type'),type);
   assert.ok((await res.arrayBuffer()).byteLength>1000);
  }
 } finally {await new Promise(r=>server.close(r));}
});
