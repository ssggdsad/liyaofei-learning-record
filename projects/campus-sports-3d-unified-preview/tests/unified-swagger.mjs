// 李垚飞 · 24001010723 · 2026-12-01 整理
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
const base='http://127.0.0.1:8787'; // Always use the isolated QA instance, not user records.
const require=createRequire(import.meta.url), {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const output=resolve(process.env.MOTION_EVIDENCE_DIR||'./.runtime/evidence');
const adminPassword=process.env.MOTION_QA_ADMIN;
assert(adminPassword,'Run through scripts/Test-Local.ps1 or inject MOTION_QA_ADMIN privately.');
const password='qa_'+randomBytes(14).toString('hex'), revised='qa_'+randomBytes(14).toString('hex');
const tag=randomBytes(5).toString('hex');
const student='u_'+tag,second='v_'+tag, managed='m_'+tag, venue='qa-'+tag;
const media=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+XtoYAAAAASUVORK5CYII=','base64');
const records=[], extra=[];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.ATLAS_EDGE_PATH,headless:true,args:['--disable-background-networking']});
const ctx=await browser.newContext({viewport:{width:1440,height:1040},reducedMotion:'reduce'});
await ctx.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
const page=await ctx.newPage();
let logged=null, ordered=[];
const masks=['password','currentPassword','newPassword','accessToken','refreshToken','authorization','passwordHash'];
const redact=obj=>JSON.parse(JSON.stringify(obj,(k,v)=>masks.includes(k)?'[已隐去]':v));
function datePlus(date,days){return new Date(Date.parse(date)+86400000*days).toISOString().slice(0,10);}
function urlFor(path,params={}){return path.replace(/\{([^}]+)\}/g,(_,key)=>encodeURIComponent(params[key]));}
async function swagger(label,method,path,status,{params={},body,file,auth,proof}={}){
  if(logged!==auth){await page.evaluate(key=>{
    window.ui.authActions.logout(['bearerAuth']); if(key)window.ui.preauthorizeApiKey('bearerAuth',key);
  },auth??null);logged=auth;}
  const block=page.locator('.opblock').filter({has:page.locator('.opblock-summary-path[data-path="'+path+'"]')}).filter({has:page.locator('.opblock-summary-method').filter({hasText:new RegExp('^'+method+'$')})});
  assert.equal(await block.count(),1,method+' '+path+' not found in Swagger UI');
  const opened=(await block.getAttribute('class')).includes('is-open');
  if(!opened)await block.locator('.opblock-summary-control').click();
  const button=block.locator('button.try-out__btn:not(.reset)');
  if((await button.innerText()).toLowerCase().includes('try'))await button.click();
  for(const [name,value] of Object.entries(params)){
    const row=block.locator('tr[data-param-name="'+name+'"]');
    const select=row.locator('select');
    if(await select.count())await select.selectOption(String(value));
    else await row.locator('input').fill(String(value));
  }
  if(body!==undefined)await block.locator('textarea').first().fill(JSON.stringify(body,null,2));
  if(file)await block.locator('input[type="file"]').setInputFiles(file);
  const wait=page.waitForResponse(res=>new URL(res.url()).pathname===urlFor(path,params) && res.request().method()===method);
  await block.locator('button.execute').click(); const response=await wait;
  const parsed=await response.json().catch(()=>null);
  const logs={kind:'Swagger UI',label,operation:method+' '+path,expected:status,actual:response.status(),
    requestId:response.headers()['x-request-id'],message:parsed?.message,params:params===undefined?undefined:redact(params),
    ...(body===undefined?{}:{request:redact(body)}),response:parsed?redact(parsed):null};
  if(file)logs.upload={type:file.mimeType,bytes:file.buffer.byteLength};
  records.push(logs); await block.locator('.live-responses-table').waitFor();
  assert.equal(response.status(),status,label+': '+JSON.stringify(parsed?redact(parsed):null));
  assert.equal(parsed?.code,status,label+' JSON envelope');
  if(proof){
    await page.evaluate(()=>document.body.classList.add('course-evidence'));
    await block.screenshot({path:resolve(output,proof),animations:'disabled'});
    await page.evaluate(()=>document.body.classList.remove('course-evidence'));
  }
  await block.locator('.opblock-summary-control').click();
  return parsed?.data;
}
let completed=false;
try {
  await page.goto(base+'/swagger-ui/index.html');await page.locator('.opblock').first().waitFor();
  await page.addStyleTag({content:'.course-evidence :is(.curl-command,.request-snippets,textarea,.authorization__btn,.download-contents,.responses-wrapper > .opblock-section-header + .responses-inner > .response-control-media-type){display:none!important}.course-evidence .live-responses-table .response-body pre{max-height:420px;overflow:auto;}'});
  const spec=await (await fetch(base+'/v3/api-docs')).json();
  const bookingSchema=spec.paths['/api/bookings'].post.responses['201'].content['*/*'].schema.$ref.split('/').at(-1);
  const bookingData=spec.components.schemas[bookingSchema].properties.data.$ref.split('/').at(-1);
  const dataProps=spec.components.schemas[bookingData].properties;
  assert('venueId' in dataProps && 'slotId' in dataProps && 'userId' in dataProps,'Booking schema must not reference a venue DTO');
  ordered=Object.entries(spec.paths).flatMap(([p,methods])=>Object.keys(methods).map(m=>m.toUpperCase()+' '+p)).sort();
  const config=await swagger('读取课程模式和北京时间','GET','/api/config',200);
  const day=datePlus(config.date,1), anotherDay=datePlus(config.date,2);
  const reg={username:student,password,displayName:'验收同学'};
  await swagger('短密码拒绝','POST','/api/auth/register',400,{body:{...reg,password:'short'}});
  const u=await swagger('注册普通用户','POST','/api/auth/register',201,{body:reg});assert.equal(u.role,'STUDENT');assert(!('passwordHash' in u));
  await swagger('用户名唯一','POST','/api/auth/register',409,{body:reg});
  await swagger('用户名密码检查','POST','/api/auth/login',401,{body:{username:student,password:'incorrect_2026'}});
  let s=(await swagger('登录并签发 JWT','POST','/api/auth/login',200,{body:{username:student,password}})).accessToken;
  const a=(await swagger('课程管理员登录','POST','/api/auth/login',200,{body:{username:'campus_admin',password:adminPassword}})).accessToken;
  const v=(await swagger('第二位用户注册','POST','/api/auth/register',201,{body:{...reg,username:second,displayName:'并发测试同学'}})).id;
  const t=(await swagger('第二位用户登录','POST','/api/auth/login',200,{body:{username:second,password}})).accessToken;
  await swagger('缺少令牌','GET','/api/me',401);
  await swagger('无效令牌','GET','/api/me',401,{auth:'invalid'});
  await swagger('带 JWT 查询本人资料','GET','/api/me',200,{auth:s,proof:'01-swagger-user.png'});
  const edited=await swagger('更新资料','PUT','/api/me',200,{auth:s,body:{displayName:'接口验收用户',studentId:'',preferredSports:['篮球'],notifications:true}});
  assert.deepEqual(edited.preferredSports,['篮球']);
  await swagger('个人资料参数验证','PUT','/api/me',400,{auth:s,body:{displayName:'',preferredSports:['游泳'],notifications:false}});
  await swagger('修改密码、令牌退役','PUT','/api/me/password',200,{auth:s,body:{currentPassword:password,newPassword:revised}});
  await swagger('改密码后旧令牌被服务端拒绝','GET','/api/me',401,{auth:s});
  s=(await swagger('新密码重新登录','POST','/api/auth/login',200,{body:{username:student,password:revised}})).accessToken;
  await swagger('普通用户不可查账号管理','GET','/api/admin/users',403,{auth:s,proof:'02-swagger-forbidden.png'});
  const m=await swagger('管理员新增普通账号','POST','/api/admin/users',201,{auth:a,body:{...reg,username:managed,displayName:'管理员创建样例'}});
  const recent=await swagger('用户名与状态组合查询','GET','/api/admin/users',200,{auth:a,params:{q:managed,enabled:true}});assert.equal(recent[0].id,m.id);
  await swagger('管理员查看用户详情','GET','/api/admin/users/{id}',200,{auth:a,params:{id:m.id}});
  const mSession=(await swagger('被管理账号登录','POST','/api/auth/login',200,{body:{username:managed,password}})).accessToken;
  await swagger('管理员修改并停用账号','PUT','/api/admin/users/{id}',200,{auth:a,params:{id:m.id},body:{displayName:'已停用账号',studentId:'',enabled:false}});
  await swagger('停用后的令牌立即无效','GET','/api/me',401,{auth:mSession});
  await swagger('移除账号保留引用','DELETE','/api/admin/users/{id}',200,{auth:a,params:{id:m.id}});
  await swagger('被移除账号不可查询','GET','/api/admin/users/{id}',404,{auth:a,params:{id:m.id}});
  const data={name:'验收专用训练场 '+tag,category:'篮球',location:'仪表验收样例',description:'仅独立 QA 数据库使用。',open:true,facilities:['球架'],rules:['有序训练']};
  const create={id:venue,venue:data,capacity:1};
  await swagger('普通用户不可创建场馆','POST','/api/venues',403,{auth:s,body:create});
  await swagger('场馆容量验证','POST','/api/venues',400,{auth:a,body:{...create,capacity:0}});
  const item=await swagger('新增场馆和三个时段','POST','/api/venues',201,{auth:a,body:create});assert.equal(item.slots.length,3);
  const params={q:tag,category:'篮球',open:true};
  const list=await swagger('场馆按关键词、运动和状态查询','GET','/api/venues',200,{params,proof:'03-swagger-venues-filter.png'});assert.deepEqual(list.map(x=>x.id),[venue]);
  await swagger('相同条件再次查询、Redis 命中','GET','/api/venues',200,{params});
  const detail=await swagger('场馆详情','GET','/api/venues/{id}',200,{params:{id:venue}});assert.equal(detail.name,data.name);
  // Swagger validates the category pattern before sending. Send one additional direct request to check server-side enforcement.
  const invalidCategory=await fetch(base+'/api/venues?'+new URLSearchParams({category:'错误类别'}));
  assert.equal(invalidCategory.status,400);assert.equal((await invalidCategory.json()).code,400);
  extra.push({label:'服务端拒绝无效运动分类（Swagger 客户端也会阻止）',actual:400});
  const next={...data,name:data.name+' · 已改'};
  await swagger('修改场馆并推进缓存版本','PUT','/api/venues/{id}',200,{auth:a,params:{id:venue},body:next});
  const fresh=await swagger('更新后同条件读到新值','GET','/api/venues',200,{params});assert.equal(fresh[0].name,next.name);
  await swagger('错误类型的场馆图片拒绝','POST','/api/venues/{id}/image',415,{auth:a,params:{id:venue},file:{name:'wrong.txt',mimeType:'text/plain',buffer:Buffer.from('not an image')}});
  await swagger('损坏的 PNG 拒绝','POST','/api/venues/{id}/image',400,{auth:a,params:{id:venue},file:{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('not a PNG')}});
  await swagger('超 4 MB 的图片拒绝','POST','/api/venues/{id}/image',413,{auth:a,params:{id:venue},file:{name:'large.png',mimeType:'image/png',buffer:Buffer.alloc(4*1024*1024+1)}});
  const saved=await swagger('合法 PNG 上传','POST','/api/venues/{id}/image',200,{auth:a,params:{id:venue},file:{name:'pixel.png',mimeType:'image/png',buffer:media},proof:'04-swagger-upload.png'});
  assert.match(saved.image,/^\/media\/venues\/[a-f0-9-]{36}\.png$/);
  const downloaded=await fetch(base+saved.image);assert.equal(downloaded.status,200);assert.match(downloaded.headers.get('content-type'),/^image\/png/);
  extra.push({label:'实际静态访问上传图片',actual:downloaded.status,bytes:(await downloaded.arrayBuffer()).byteLength,contentType:downloaded.headers.get('content-type')});
  const booking={venueId:venue,date:day,slotId:'morning'};
  await swagger('未登录不能预约','POST','/api/bookings',401,{body:booking});
  await swagger('越过七天窗口拒绝','POST','/api/bookings',400,{auth:s,body:{...booking,date:datePlus(day,8)}});
  const b=await swagger('创建预约订单','POST','/api/bookings',201,{auth:s,body:booking,proof:'05-swagger-booking.png'}); assert.equal(b.userId,u.id);
  await swagger('重复预约拒绝','POST','/api/bookings',409,{auth:s,body:booking});
  await swagger('同一人不能预约重叠时段','POST','/api/bookings',409,{auth:s,body:{...booking,venueId:'track'}});
  await swagger('二人争用已满时段','POST','/api/bookings',409,{auth:t,body:booking});
  const occupancy=await swagger('查看聚合占用','GET','/api/availability',200);assert(occupancy.some(x=>x.venueId===venue&&x.reserved===1));
  const mine=await swagger('列出本人的预约','GET','/api/bookings',200,{auth:s,params:{status:'confirmed'}});assert(mine.some(x=>x.id===b.id));
  await swagger('本人查询预约详情','GET','/api/bookings/{orderId}',200,{auth:s,params:{orderId:b.id}});
  await swagger('普通用户不能读取他人预约','GET','/api/bookings/{orderId}',404,{auth:t,params:{orderId:b.id}});
  await swagger('普通用户不能取消他人预约','PATCH','/api/bookings/{orderId}/cancel',404,{auth:t,params:{orderId:b.id}});
  await swagger('学生不能读取订单后台','GET','/api/admin/bookings',403,{auth:s});
  const all=await swagger('管理员组合查询预约','GET','/api/admin/bookings',200,{auth:a,params:{venueId:venue,date:day,status:'confirmed',userId:u.id}});assert.equal(all[0].id,b.id);
  await swagger('存在待使用预约时不可移除场馆','DELETE','/api/venues/{id}',409,{auth:a,params:{id:venue}});
  const cancelled=await swagger('本人取消并释放库存','PATCH','/api/bookings/{orderId}/cancel',200,{auth:s,params:{orderId:b.id},proof:'06-swagger-cancel.png'});assert.equal(cancelled.status,'cancelled');
  await swagger('取消后的名额可由他人预约','POST','/api/bookings',201,{auth:t,body:booking});
  const b2=await swagger('第二位用户预约列表','GET','/api/bookings',200,{auth:t});
  await swagger('管理员取消一笔未开始订单','PATCH','/api/bookings/{orderId}/cancel',200,{auth:a,params:{orderId:b2.find(x=>x.venueId===venue).id}});
  // Parallel HTTP is complementary evidence for InnoDB row locks, not counted as Swagger clicks.
  const concurrent=await Promise.all([s,t].map(access=>fetch(base+'/api/bookings',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+access},body:JSON.stringify({...booking,date:anotherDay})})));
  const parallelCodes=concurrent.map(r=>r.status).sort();assert.deepEqual(parallelCodes,[201,409]);
  const created=await concurrent.find(x=>x.status===201).json();
  extra.push({label:'两个独立账号同时提交同一名额',actual:parallelCodes,created:created.data.id});
  const cancellation=await Promise.all([a,a].map(access=>fetch(base+'/api/bookings/'+created.data.id+'/cancel',{method:'PATCH',headers:{authorization:'Bearer '+access}})));
  const cancelCodes=cancellation.map(r=>r.status).sort();assert.deepEqual(cancelCodes,[200,409]);
  extra.push({label:'对同一预约并发两次取消，只成功一次',actual:cancelCodes});
  await swagger('管理员移除测试场馆','DELETE','/api/venues/{id}',200,{auth:a,params:{id:venue}});
  await swagger('移除后详情不存在','GET','/api/venues/{id}',404,{params:{id:venue}});
  await swagger('访客不能读仪表盘','GET','/api/admin/stats/overview',401);
  await swagger('普通账号不能读仪表盘','GET','/api/admin/stats/overview',403,{auth:s});
  const stats=await swagger('数据库仪表盘统计','GET','/api/admin/stats/overview',200,{auth:a,proof:'07-swagger-overview.png'});
  assert.equal(stats.bookings,stats.confirmed+stats.cancelled);
  const userPage=await swagger('分页搜索后台用户','GET','/api/admin/users/page',200,{auth:a,params:{q:student,page:1,size:1}});
  assert.equal(userPage.items[0].username,student);
  const venuePage=await swagger('分页搜索后台场馆','GET','/api/admin/venues/page',200,{auth:a,params:{q:'篮球',page:1,size:1}});
  assert.equal(venuePage.page,1);
  const activityId='liyaofei-qa-'+tag;
  const activityForm={venueId:'basketball-court',title:'接口测试活动 '+tag,category:'篮球',location:'QA 篮球场',description:'仅限独立验收的合成示例',rules:['按顺序入场'],capacity:4,status:'open',startTime:'18:00',endTime:'19:00',scheduledDate:day};
  const activity=await swagger('管理员新增活动','POST','/api/admin/activities',201,{auth:a,body:{id:activityId,activity:activityForm}});
  const pageResult=await swagger('后台活动搜索与分页','GET','/api/admin/activities',200,{auth:a,params:{q:tag,page:1,size:1},proof:'08-swagger-activity-search.png'});
  assert.equal(pageResult.items[0].id,activity.id);
  const activities=await swagger('浏览样例活动和新增活动','GET','/api/activities',200);
  assert(activities.some(x=>x.id===activity.id));
  await swagger('查看活动详情','GET','/api/activities/{activity}',200,{params:{activity:activity.id}});
  await swagger('收藏活动','PUT','/api/activities/{activity}/favorite',200,{auth:s,params:{activity:activity.id},body:{enabled:true}});
  await swagger('报名活动','PUT','/api/activities/{activity}/signup',200,{auth:s,params:{activity:activity.id},body:{enabled:true}});
  const own=await swagger('查看个人收藏及报名','GET','/api/me/activities',200,{auth:s});
  assert(own.favorites.includes(activity.id)&&own.joined.includes(activity.id));
  await swagger('管理员保存活动设置','PUT','/api/admin/activities/{activity}',200,{auth:a,params:{activity:activity.id},body:{...activityForm,capacity:5}});
  await swagger('未结束的报名记录阻止移除','DELETE','/api/admin/activities/{id}',409,{auth:a,params:{id:activity.id}});
  await swagger('取消报名','PUT','/api/activities/{activity}/signup',200,{auth:s,params:{activity:activity.id},body:{enabled:false}});
  await swagger('归档样例活动','DELETE','/api/admin/activities/{id}',200,{auth:a,params:{id:activity.id}});
  await swagger('公用详情不再返回已归档活动','GET','/api/activities/{activity}',404,{params:{activity:activity.id}});
  const checked=[...new Set(records.map(x=>x.operation))].sort();
  assert.deepEqual(checked,ordered,'OpenAPI coverage');
  await page.evaluate(()=>window.ui.authActions.logout(['bearerAuth']));
  await page.screenshot({path:resolve(output,'00-swagger-overview.png'),fullPage:true,animations:'disabled'});
  completed=true;
} finally {
  const checked=[...new Set(records.map(x=>x.operation))].sort();
  await writeFile(resolve(output,'swagger-results.json'),JSON.stringify({startedAgainst:base,at:new Date().toISOString(),completed,edge:browser.version(),checks:records.length,operationCount:checked.length,documented:ordered.length,uncovered:ordered.filter(x=>!checked.includes(x)),extra,records},null,2));
  await browser.close();
  console.log(JSON.stringify({completed,checks:records.length,operations:checked.length,documented:ordered.length,extra:extra.length,output}));
}
