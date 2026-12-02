// 李垚飞 · 24001010723 · 2026-12-01 整理
import express from 'express';
import multer from 'multer';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {AppError,bad,MODELS,classify,bookingCriteria,formatBookings,guardedText,packHistory,rank,projectCue,projectFollowUp} from './core.js';
import {inspectFile,UPLOAD_LIMIT} from './rag.js';
import {buildPrompt,citedSources,TEST_QUESTIONS} from './provider.js';
import {IMAGE_LIMIT,SESSION_IMAGE_LIMIT,VISION_MODELS,supportsImage,inspectChatImage} from './chat-image.js';
const send=(res,data=null,status=200)=>res.status(status).json({code:0,msg:'OK',data});
const noAuth=()=>new AppError(401,4011,'请先登录跃动校园，登录过期后请重新登录。');
const deny=()=>new AppError(403,4031,'只有管理员可以上传或删除知识资料。');
const busy=()=>new AppError(429,4291,'已有问答进行中或超过本机请求频率，请稍后再试。');
const businessDown=()=>new AppError(502,5020,'本机 Spring Boot 业务服务暂时无法读取，请检查启动状态后重试。');
const idPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const pages=['index','account','login','register','activities','activity-detail','admin','booking','bookings','profile','settings','venue-detail','venues','iconfont-source','ai','ai-kb'];
const validate=(obj,keys)=>{if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).some(k=>!keys.includes(k)))throw bad('请求字段不正确。');return obj;};
const uuid=x=>{if(typeof x!=='string'||!idPattern.test(x))throw bad('无效的记录编号。');return x;};
export function createApp({root,store,businessOrigin,provider,courseMode=false,qa=false,fetcher=fetch}){
 const app=express(),active=new Set(),recent=[],upload=multer({storage:multer.memoryStorage(),limits:{fileSize:UPLOAD_LIMIT,files:1,fields:0,parts:2}});
 const openUploads=new Set();
 const chatUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:IMAGE_LIMIT,files:1,fields:5,fieldSize:8192,parts:7}}).single('image');
 let ingesting=false;
 app.disable('x-powered-by');app.disable('etag');
 app.use((req,res,next)=>{
   res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'});
   const host=req.get('host')??'',origin=req.get('origin'),site=req.get('sec-fetch-site');
   if(!/^(?:127\.0\.0\.1|localhost)(?::\d{1,5})?$/.test(host) || (origin&&origin!==`http://${host}`) || (site&&!['same-origin','none'].includes(site))){res.status(403).json({code:4030,msg:'仅允许本机同源访问。',data:null});return;}
   if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');
   next();
 });
 const disconnected=(res)=>{const ac=new AbortController();res.once('close',()=>{if(!res.writableEnded)ac.abort();});return ac;};
 async function fromSpring(path,auth,signal){
   let r;try{r=await fetcher(businessOrigin+path,{headers:{Authorization:auth,Accept:'application/json'},cache:'no-store',redirect:'error',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(6500)]):AbortSignal.timeout(6500)});}catch{throw businessDown();}
   if(r.status===401||r.status===403)throw noAuth();
   let v;try{v=await r.json();}catch{throw businessDown();}
   if(!r.ok||v.code!==200)throw businessDown();return v.data;
 }
 app.get('/api/ai/status',(_req,res)=>send(res,{service:'campus-motion-ai',modelConfigured:provider.configured,models:MODELS,visionModels:VISION_MODELS,imageLimit:IMAGE_LIMIT,qa,courseMode}));
 app.use('/api/ai',express.json({limit:'16kb',strict:true}),async(req,_res,next)=>{
   const auth=req.get('authorization');if(!auth||!/^Bearer [\w.-]{20,4096}$/.test(auth))throw noAuth();
   const user=await fromSpring('/api/me',auth);
   if(!Number.isSafeInteger(user?.id)||user.id<1||user.enabled===false)throw noAuth();
   req.actor={id:user.id,admin:user.role==='ADMIN',auth};next();
 });
 const isAdmin=(req,_res,next)=>{if(!req.actor.admin)throw deny();next();};
 app.get('/api/ai/sessions',async(req,res)=>send(res,await store.list(req.actor.id)));
 app.post('/api/ai/sessions',async(req,res)=>{validate(req.body??{},[]);send(res,await store.create(req.actor.id),201);});
 app.get('/api/ai/sessions/:id',async(req,res)=>send(res,await store.read(uuid(req.params.id),req.actor.id)));
 app.get('/api/ai/sessions/:id/images/:seq',async(req,res)=>{
   const seq=Number(req.params.seq);
   if(!/^\d{1,16}$/.test(req.params.seq)||!Number.isSafeInteger(seq)||seq<1)throw bad('无效的图片记录编号。');
   const image=await store.readImage(uuid(req.params.id),req.actor.id,seq);
   if(!image)throw new AppError(404,4041,'图片不存在或不可访问。');
   res.set('Content-Disposition','inline').type(image.mime).send(image.content);
 });
 app.patch('/api/ai/sessions/:id',async(req,res)=>{const {title}=validate(req.body,['title']);if(typeof title!=='string'||!title.trim()||title.trim().length>80||guardedText(title))throw bad('会话名称应为 1–80 字且不得包含凭据。');send(res,await store.rename(uuid(req.params.id),req.actor.id,title.trim()));});
 app.delete('/api/ai/sessions/:id',async(req,res)=>{await store.drop(uuid(req.params.id),req.actor.id);send(res);});
 app.get('/api/ai/library',async(_req,res)=>send(res,await store.docs()));
 app.post('/api/ai/library',isAdmin,(_req,_res,next)=>{if(ingesting)throw busy();ingesting=true;_res.once('close',()=>{ingesting=false;});next();},upload.single('file'),async(req,res)=>send(res,await store.addDocument(await inspectFile(req.file)),201));
 app.delete('/api/ai/library/:id',isAdmin,async(req,res)=>{await store.removeDoc(uuid(req.params.id));send(res);});
 app.post('/api/ai/chat',(req,res,next)=>{
   if(!req.is('multipart/form-data'))return next();
   const uid=req.actor.id;
   if(openUploads.has(uid)||openUploads.size>=3||active.has(uid))throw busy();
   openUploads.add(uid);res.once('close',()=>openUploads.delete(uid));
   chatUpload(req,res,next);
 },async(req,res)=>{
   const d=validate(req.body,['question','sessionId','model','mode','courseVariant']);
   if(d.mode!==undefined&&!['chat','project','bookings'].includes(d.mode))throw bad('未知的提问模式。');
   if(d.question!==undefined&&typeof d.question!=='string')throw bad('请输入有效的问题。');
   const input=(d.question??'').trim();
   if((!input&&!req.file)||Array.from(input).length>1200)throw bad('请输入 1–1200 个字符的问题，或添加一张图片。');
   const secret=req.actor.auth.slice(7);
   if(guardedText(input)||input.includes(secret))throw bad('问题疑似包含密钥或令牌，请移除敏感内容后再试。');
   const question=input||'请描述这张图片。';
   const intent=classify(question,d.mode),uid=req.actor.id;
   const ctx=disconnected(res);
   if(req.file&&intent!=='project')throw bad('预约查询只走本机，不接受图片。请移除图片后再查询。');
   if(intent==='writes')return send(res,{mode:'bookings',answer:'助手只读，不会修改或取消预约。请到「我的预约」操作。',rows:[]});
   if(intent==='bookings'){
     const records=await fromSpring('/api/bookings',req.actor.auth,ctx.signal);
     if(!Array.isArray(records)||records.some(r=>r?.userId!==uid))throw businessDown();
     return send(res,formatBookings(records,bookingCriteria(question)));
   }
   const id=uuid(d.sessionId), model=d.model??MODELS[0];
   if(!MODELS.includes(model))throw new AppError(400,4002,'请选择 gpt-6-luna 或 gpt-6.1-terra。');
   const evidence=d.courseVariant!==undefined;
   if(evidence&&(!courseMode||req.file||!['simple','structured'].includes(d.courseVariant)||!TEST_QUESTIONS.includes(question)))throw bad('课程取证模式只允许预设的公开文字测试问题。');
   if(req.file&&!supportsImage(model))throw bad('当前所选模型没有启用图片理解，请先手动切换至支持的模型。');
   const image=req.file?inspectChatImage(req.file):null;
   if(active.has(uid)||active.size>=3)throw busy();
   active.add(uid);
   try{
     const group=await store.getContext(id,uid);
     if(evidence&&group.messages.length)throw bad('课程取证请使用新的空白会话。');
     if(image&&group.messages.filter(m=>m.hasImage).length>=SESSION_IMAGE_LIMIT)throw new AppError(409,4095,'当前会话最多保存 12 张图片，请开启新对话继续发图。');
     const hist=packHistory(group.messages,group.session.summary,Number(group.session.summarizedThrough));
     let previousImage;
     if(!image&&!evidence&&supportsImage(model)){
       const recentImage=group.messages.findLast(m=>m.role==='user'&&m.hasImage&&hist.seqs.includes(Number(m.seq)));
       if(recentImage){
         const cached=await store.readImage(id,uid,Number(recentImage.seq));
         if(cached)previousImage={index:hist.seqs.indexOf(Number(recentImage.seq)),image:cached};
       }
     }
     const prev=hist.messages.findLast(x=>x.role==='user');
     const inherited=projectFollowUp(question)&&Boolean(prev&&projectCue(prev.content));
     const project=evidence||projectCue(question)||inherited;
     let matches=[],knowledge=project?'no_match':'not_requested';
     if(project){
       try{
         const rows=await store.findChunks(evidence);
         matches=rank(question,rows,evidence?2:4);
         if(!matches.length&&inherited)matches=rank(prev.content+' '+question,rows,4);
         if(matches.length)knowledge='not_cited';
       }catch{
         knowledge='unavailable';
         console.warn('[ai] project knowledge retrieval unavailable; continuing chat without excerpts');
       }
     }
     if(ctx.signal.aborted)return;
     const now=Date.now();while(recent.length&&now-recent[0].at>3600000)recent.shift();
     if(recent.length>=24||recent.filter(x=>x.uid===uid&&now-x.at<60000).length>=5)throw busy();
     recent.push({uid,at:now});
     const prompt=buildPrompt({question,sources:matches,history:hist.messages,summary:hist.summary,variant:d.courseVariant,project,image,previousImage});
     const result=await provider.complete(model,prompt,ctx.signal);
     if(ctx.signal.aborted)return;
     const answer=result.text.split(secret).join('[凭据已隐藏]');
     const refs=citedSources(answer,matches);
     if(refs.length)knowledge='cited';
     await store.saveTurn({id,uid,question,answer,model,refs,summary:hist.summary,through:hist.through,image});
     const data={mode:refs.length?'rag':'chat',answer,refs,model,knowledge,elapsedMs:result.elapsedMs,imageUsed:image?'upload':previousImage?'history':null};
     if(evidence)data.course={request:result.payload,response:{text:answer,model:result.returnedModel,finish:result.finish},elapsedMs:result.elapsedMs};
     return send(res,data);
   }finally{active.delete(uid);}
 });
 app.use('/api/ai',(_req,res)=>res.status(404).json({code:4040,msg:'AI 接口不存在。',data:null}));
 app.use(async(req,res,next)=>{
   if(!req.path.startsWith('/api/')&&!req.path.startsWith('/media/venues/'))return next();
   if(/\\|[\u0000-\u0020]/.test(req.originalUrl))throw bad('请求地址无效。');
   const ac=disconnected(res),headers={};
   for(const k of ['content-type','accept','authorization'])if(req.headers[k])headers[k]=req.headers[k];
   let upstream;
   try{upstream=await fetcher(businessOrigin+req.originalUrl,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:req,duplex:'half',redirect:'manual',signal:AbortSignal.any([ac.signal,AbortSignal.timeout(25000)])});}
   catch{throw businessDown();}
   const ct=upstream.headers.get('content-type');if(ct)res.set('Content-Type',ct);
   res.status(upstream.status);
   if(!upstream.body||req.method==='HEAD')return res.end();
   try{await pipeline(Readable.fromWeb(upstream.body),res);}catch(e){if(!res.destroyed)throw e;}
 });
 app.get('/',(_req,res)=>res.redirect(302,'/index.html'));
 app.get(['/frontend','/frontend/','/frontend/index.html'],(_req,res)=>res.sendFile(join(root,'frontend','index.html')));
 for(const page of pages)app.get(`/${page}.html`,(_req,res)=>res.sendFile(join(root,`${page}.html`)));
 app.get('/wy_prompt.md',(_req,res)=>res.type('text/plain').sendFile(join(root,'wy_prompt.md')));
 const safeStatic=Object.freeze({css:/\.css$/i,js:/\.js$/i,assets:/\.(?:js|json|svg|txt)$/i,images:/\.(?:svg|webp|png|jpe?g)$/i,mock:/\.json$/i});
 for(const [dir,pattern] of Object.entries(safeStatic))app.use('/'+dir,(req,res,next)=>pattern.test(req.path)?next():res.sendStatus(404),express.static(join(root,dir),{index:false,redirect:false,dotfiles:'deny',fallthrough:true}));
 app.use((_req,res)=>res.sendStatus(404));
 app.use((error,req,res,next)=>{
   if(res.headersSent)return next(error);
   const err=error instanceof AppError?error:error?.code==='LIMIT_FILE_SIZE'?new AppError(413,4131,req.path==='/api/ai/chat'?'图片不能超过 4 MB。':'文件不能超过 5 MB。'):error instanceof multer.MulterError?bad(req.path==='/api/ai/chat'?'每条消息只接受一张图片，且字段不能重复。':'只接受一个文件字段。'):error?.type==='entity.too.large'?new AppError(413,4132,'请求体过大。'):error?.type==='entity.parse.failed'?bad('请求 JSON 格式不正确。'):error?.status===404?new AppError(404,4040,'文件不存在。'):new AppError(500,5001,'本机助手处理失败，请检查数据库或启动日志。');
   if(err.status>=500)console.error(`[ai] ${req.method} ${req.path.replace(idPattern,'[id]')} status=${err.status} code=${err.code} event=${randomUUID().slice(0,8)} detail=${err.code===5001?(String(error.code??error.name).match(/^[A-Z_a-z0-9]{1,40}$/)?.[0]??'error'):'handled'}`);
   if(res.destroyed)return;
   if(req.path.startsWith('/api/')&&!req.path.startsWith('/api/ai'))return res.status(err.status).json({code:err.status,message:err.message,data:null});
   res.status(err.status).json({code:err.code,msg:err.message,data:null});
 });
 return app;
}
