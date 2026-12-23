import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/reviews-worker.js';
import {beforeEach} from 'node:test';
beforeEach(t => { t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected external request in test'); }); });
const origin='https://rovardstudio.com';
const valid={rating:'4',name:'Test reviewer',town:'',service:'Graphic design',review:'TEST: useful communication and careful design work.',consent:'yes'};
const req=(data,source=origin)=>new Request(origin+'/api/reviews',{method:'POST',headers:{Origin:source,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
test('rejects invalid input and cross-site requests without delivery',async()=>{
  assert.equal((await worker.fetch(req({...valid,rating:'9'}),{})).status,400);
  assert.equal((await worker.fetch(req(valid,'https://example.com'),{})).status,403);
  assert.equal((await worker.fetch(req({...valid,website:'spam'}),{})).status,400);
});
test('acknowledges only confirmed upstream receipt and records publication permission',async()=>{
  const previous=globalThis.fetch;let sent;
  globalThis.fetch=async(url,options)=>{sent=new URLSearchParams(options.body);return Response.json({ok:true});};
  try {const r=await worker.fetch(req(valid),{});assert.equal(r.status,202);assert.equal((await r.json()).ok,true);assert.match(sent.get('message'),/Permission to publish.*YES/);assert.equal(sent.get('need'),'Website review');}
  finally{globalThis.fetch=previous;}
});
test('failure is never shown as a successful review',async()=>{
  const previous=globalThis.fetch;globalThis.fetch=async()=>Response.json({ok:false});
  try{const r=await worker.fetch(req(valid),{});assert.equal(r.status,502);assert.equal((await r.json()).ok,false);}
  finally{globalThis.fetch=previous;}
});
test('ordinary assets remain delegated to static serving',async()=>{
  const r=await worker.fetch(new Request(origin+'/services/'),{ASSETS:{fetch:async()=>new Response('asset')}});assert.equal(await r.text(),'asset');
});
