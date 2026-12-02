// 李垚飞 · 24001010723 · 2026-12-01 整理
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';
import {createApp} from '../app.js';
import {embedding} from '../core.js';
test('private mode calls only fixed Spring routes, never provider or chat store',async()=>{
 const actor=3, audit=[],auth='Bearer '+'q'.repeat(32),origin='http://127.0.0.1:8787';
 const fetcher=async(url,opts)=>{audit.push(url);assert.equal(opts.headers.Authorization,auth);return Response.json({code:200,data:url.endsWith('/api/me')?{id:actor,role:'ADMIN',enabled:true}:[{userId:actor,id:'do-not-return',date:'2099-01-01',venueName:'QA 场馆',start:'08:00',end:'09:00',status:'confirmed'}]});};
 const provider={configured:true,complete:()=>assert.fail('Private booking must not reach provider')};
 const store=new Proxy({},{get(){assert.fail('Private booking must not write chat history');}});
 const app=createApp({root:fileURLToPath(new URL('../../../',import.meta.url)),store,businessOrigin:origin,provider,fetcher});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 try{
   const base='http://127.0.0.1:'+server.address().port;
   const r=await fetch(base+'/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:auth},body:JSON.stringify({question:'查询我自己的预约',mode:'bookings'})});
   assert.equal(r.status,200);const body=await r.text();assert.match(body,/QA 场馆/);assert.doesNotMatch(body,/userId|do-not-return|Bearer/);
   assert.deepEqual(audit,[origin+'/api/me',origin+'/api/bookings']);
 }finally{await new Promise(resolve=>server.close(resolve));}
});


test('chat calls the chosen model without KB matches or during a KB failure; only cited chunks become sources',async()=>{
 const id='40ff954f-76af-471f-be26-61c68cd0d13d', history=[], sent=[];
 const chunk={docId:'source',name:'校内公开说明.txt',ordinal:1,page:null,body:'场馆三维模型通过 Three.js 场馆拖动旋转。',vector:embedding('场馆三维模型通过 Three.js 场馆拖动旋转。')};
 let retrieval='normal', lookups=0;
 const store={getContext:async()=>({session:{summary:'',summarizedThrough:0},messages:history.slice()}),
   findChunks:async()=>{lookups++;if(retrieval==='down')throw Error('isolated retrieval error');return retrieval==='empty'?[]:[chunk,{...chunk,docId:'second',name:'未引用.txt'}];},
   saveTurn:async({question,answer,model,refs})=>{history.push({seq:history.length+1,role:'user',body:question},{seq:history.length+2,role:'assistant',body:answer,model,refs});}};
 const provider={configured:true,complete:async(model,prompt)=>{sent.push({model,prompt});return {text:retrieval==='normal'&&sent.length===4?'使用 Three.js [1] [88]':'provider-generated '+sent.length,returnedModel:model,elapsedMs:1};}};
 const app=createApp({root:fileURLToPath(new URL('../../../',import.meta.url)),store,businessOrigin:'http://127.0.0.1:8787',provider,fetcher:async()=>Response.json({code:200,data:{id:3,role:'USER'}})});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 const post=async(question,model='gpt-6-luna')=>{
   const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+'q'.repeat(32)},body:JSON.stringify({question,sessionId:id,mode:'chat',model})});
   assert.equal(r.status,200);return (await r.json()).data;
 };
 try{
   const first=await post('你好，记住代号三叶');assert.equal(first.mode,'chat');assert.equal(first.answer,'provider-generated 1');assert.equal(lookups,0);
   assert.equal((await post('我刚才说的代号是什么？','gpt-6.1-terra')).mode,'chat');assert.equal(sent[1].model,'gpt-6.1-terra');
   assert.ok(sent[1].prompt.some(x=>x.role==='user'&&x.content.includes('记住代号三叶')));
   retrieval='down';const down=await post('本项目场馆三维模型如何拖动旋转？');assert.equal(down.mode,'chat');assert.equal(down.knowledge,'unavailable');assert.deepEqual(down.refs,[]);
   retrieval='normal';const project=await post('这个项目的场馆三维模型如何拖动旋转？');assert.equal(project.mode,'rag');assert.deepEqual(project.refs,[{n:1,file:'校内公开说明.txt',part:1,page:null}]);
   retrieval='empty';const empty=await post('跃动校园使用了什么未知插件？');assert.equal(empty.mode,'chat');assert.equal(empty.knowledge,'no_match');assert.equal(sent.length,5);
 }finally{await new Promise(resolve=>server.close(resolve));}
});

test('chat accepts a real image in multipart, forwards only the chosen recent image, and requires ownership to read it',async()=>{
 const id='68854fa3-a434-4385-a140-e351dbe16e01',messages=[],prompts=[],images=new Map();
 const auth=n=>'Bearer '+String(n).repeat(30);
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/Z1sAAAAASUVORK5CYII=','base64');
 const uri='data:image/png;base64,'+png.toString('base64');
 const store={getContext:async()=>({session:{summary:'',summarizedThrough:0},messages:messages.slice()}),findChunks:async()=>[],
   saveTurn:async({question,answer,image,model})=>{const seq=messages.length+1;if(image)images.set(seq,image);messages.push({role:'user',body:question,seq,hasImage:Boolean(image)},{role:'assistant',body:answer,model,seq:seq+1});},
   readImage:async(_id,uid,seq)=>{assert.equal(_id,id);return uid===3?images.get(Number(seq)):null;}};
 const provider={configured:true,complete:async(model,parts)=>{prompts.push(parts);return {text:'vision stub result',returnedModel:model};}};
 const app=createApp({root:fileURLToPath(new URL('../../../',import.meta.url)),store,businessOrigin:'http://127.0.0.1:8787',provider,fetcher:async(_url,opts)=>Response.json({code:200,data:{id:opts.headers.Authorization===auth(3)?3:4,role:'USER'}})});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/api/ai/';
 const make=(bytes,mode='chat')=>{const d=new FormData();d.set('image',new Blob([bytes],{type:'image/png'}),'sample.png');d.set('question','请描述这张图');d.set('model','gpt-6-luna');d.set('sessionId',id);d.set('mode',mode);return d;};
 const post=(d,headers={})=>fetch(base+'chat',{method:'POST',headers:{Authorization:auth(3),...headers},body:d});
 try{
   assert.equal((await post(make(Buffer.from('<svg>not a PNG</svg>')))).status,400);
   assert.equal((await post(make(png,'bookings'))).status,400);
   assert.equal((await post(make(Buffer.alloc(4*1024*1024+1)))).status,413);assert.equal(prompts.length,0);
   const first=await post(make(png));assert.equal(first.status,200);assert.equal((await first.json()).data.imageUsed,'upload');
   assert.equal(prompts[0].at(-1).content[1].image_url.url,uri);
   const follow=await post(JSON.stringify({question:'它是什么形状？',mode:'chat',sessionId:id}),{'Content-Type':'application/json'});
   assert.equal(follow.status,200);assert.equal((await follow.json()).data.imageUsed,'history');
   assert.ok(prompts[1].slice(0,-1).some(x=>Array.isArray(x.content)&&x.content[1].image_url.url===uri));
   assert.ok(!JSON.stringify(prompts).includes(auth(3)));
   const route=base+'sessions/'+id+'/images/1';
   assert.equal((await fetch(route)).status,401);
   assert.equal((await fetch(route,{headers:{Authorization:auth(4)}})).status,404);
   const own=await fetch(route,{headers:{Authorization:auth(3)}});assert.equal(own.status,200);assert.equal(own.headers.get('content-type'),'image/png');assert.equal(own.headers.get('cache-control'),'no-store');assert.ok(png.equals(Buffer.from(await own.arrayBuffer())));
 }finally{await new Promise(resolve=>server.close(resolve));}
});
