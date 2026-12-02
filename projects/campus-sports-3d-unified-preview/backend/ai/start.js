// 李垚飞 · 24001010723 · 2026-12-01 整理
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';
import {openDatabase,createStore} from './store.js';
import {seedKnowledge} from './rag.js';
import {createProvider,VALE} from './provider.js';
import {createApp} from './app.js';
dotenv.config({path:fileURLToPath(new URL('../.env',import.meta.url)),quiet:true});
const env=process.env,qa=env.AI_QA==='1';
const port=(value,fallback)=>{const n=Number(value||fallback);if(!Number.isInteger(n)||n<1024||n>65535)throw new Error('invalid port');return n;};
let database, stage='config';
try{
 const aiPort=port(env.AI_PORT,8325), dbPort=port(env.MOTION_DB_PORT,3317), springPort=port(env.AI_SPRING_PORT,qa?8787:8786);
 if(env.LLM_BASE_URL&&env.LLM_BASE_URL.replace(/\/+$/,'')!==VALE)throw new Error('Only ValeClouds is allowed');
 const schema=qa?'campus_motion_qa':'campus_motion';
 stage='mysql';
 database=openDatabase({host:'127.0.0.1',port:dbPort,user:env.MOTION_DB_USER||'motion_app',password:env.MOTION_DB_PASSWORD,database:schema});
 const store=createStore(database);await store.migrate();await seedKnowledge(store);
 const provider=createProvider({key:env.AI_DISABLE_MODEL==='1'?null:(env.VALECLOUDS_API_KEY||env.LLM_API_KEY||'').trim()});
 stage='http';
 const app=createApp({root:fileURLToPath(new URL('../../',import.meta.url)),store,businessOrigin:`http://127.0.0.1:${springPort}`,provider,qa,courseMode:qa&&env.AI_COURSE_EVIDENCE==='1'});
 const server=app.listen(aiPort,'127.0.0.1',()=>console.log(`[ai] http://127.0.0.1:${aiPort}/index.html | ${qa?'isolated QA':'local'} | ValeClouds key configured: ${provider.configured?'yes':'no'}`));
 server.on('error',e=>{console.error(`[ai] startup http: ${e.code==='EADDRINUSE'?'端口已占用，不会停止其他程序。':'监听失败。'}`);process.exitCode=1;database.end().catch(()=>{});});
 for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>server.close(()=>database.end()));
}catch(e){console.error(`[ai] startup ${stage}: ${String(e.code??e.name).match(/^[A-Z_a-z0-9]{1,50}$/)?.[0]??'error'}. Check local configuration.`);await database?.end().catch(()=>{});process.exitCode=1;}
