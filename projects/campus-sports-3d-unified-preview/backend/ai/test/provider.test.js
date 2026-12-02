// 李垚飞 · 24001010723 · 2026-12-01 整理
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProvider,buildPrompt,VALE} from '../provider.js';
const models={data:[{id:'gpt-6-luna',supported_endpoint_types:['openai']}]};
const p=buildPrompt({question:'怎么预约场馆？',sources:[{body:'公开测试资料内容。'}],history:[],summary:'之前的问题是场馆介绍。'});
const mock=fn=>async(url,init)=>url===VALE+'/models'?Response.json(models):fn(url,init);
test('missing key and unsupported model never reach the completion endpoint',async()=>{
 let calls=0;const no=createProvider({key:null,fetcher:async()=>{calls++;}});
 await assert.rejects(no.complete('gpt-6-luna',p),{status:503,code:5032});assert.equal(calls,0);
 const one=createProvider({key:'stub-not-a-real-key',fetcher:mock(()=>{calls++;})});
 await assert.rejects(one.complete('gpt-6.1-terra',p),{status:502,code:5023});assert.equal(calls,0);
});
test('only documented fields are sent; errors do not pass through upstream text',async()=>{
 const ok=createProvider({key:'stub-not-a-real-key',fetcher:mock((url,init)=>{
   assert.equal(url,VALE+'/chat/completions');assert.equal(init.redirect,'error');
   assert.deepEqual(JSON.parse(init.body),{model:'gpt-6-luna',messages:p,stream:false});
   return Response.json({model:'gpt-6-luna',choices:[{message:{content:'stub response'},finish_reason:'stop'}]});
 })});
 assert.equal((await ok.complete('gpt-6-luna',p)).text,'stub response');
 for(const [status,code] of [[401,5021],[402,5022],[403,5023],[422,5024],[429,4292]]){
   const fail=createProvider({key:'stub-not-a-real-key',fetcher:mock(()=>Response.json({error:{message:'redacted upstream debug'}},{status}))});
   await assert.rejects(fail.complete('gpt-6-luna',p),e=>e.code===code&&!e.message.includes('upstream debug'));
 }
});
test('simulated broken network and timeout become distinct errors',async()=>{
 const down=createProvider({key:'stub-not-a-real-key',fetcher:mock(()=>{throw new TypeError('simulated network loss');})});
 await assert.rejects(down.complete('gpt-6-luna',p),{status:502,code:5027});
 const timed=createProvider({key:'stub-not-a-real-key',timeout:5,fetcher:mock((_url,init)=>new Promise((resolve,reject)=>{
  const guard=setTimeout(()=>resolve(Response.json({})),100);
  init.signal.addEventListener('abort',()=>{clearTimeout(guard);reject(init.signal.reason);},{once:true});
 }))});
 await assert.rejects(timed.complete('gpt-6-luna',p),{status:504,code:5041});
});
