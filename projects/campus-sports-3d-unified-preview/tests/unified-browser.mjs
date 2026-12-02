// 李垚飞 · 24001010723 · 2026-12-01 整理
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
const base='http://127.0.0.1:8787', fallback='http://127.0.0.1:8785';
const require=createRequire(import.meta.url), {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=resolve(process.env.MOTION_EVIDENCE_DIR||'./.runtime/evidence');
const admin=process.env.MOTION_QA_ADMIN, user='web_'+randomBytes(5).toString('hex'), secret='qa_'+randomBytes(16).toString('hex');
assert(admin,'Use scripts/Test-Local.ps1 -Browser');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.ATLAS_EDGE_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
const checks=[], errors=[], blocked=[], views=[];
const evidence={edge:browser.version(),startedAt:new Date().toISOString(),base,checks,views,errors,blocked};
const canvas='.lyf_canvas_area canvas', area='.lyf_canvas_area', panel='.lyf_panel_name h2';
function nextDate(date,days=1){return new Date(Date.parse(date)+86400000*days).toISOString().slice(0,10);}
async function check(label,fn){try{await fn();checks.push({label,ok:true});}catch(e){checks.push({label,ok:false,message:String(e.message).slice(0,400)});throw e;}}
async function view(width,height,touch=false){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  await ctx.route('**/*',r=>{const url=new URL(r.request().url());if(!['http:','https:'].includes(url.protocol)||[base,fallback].includes(url.origin))return r.continue();blocked.push(url.origin);return r.abort();});
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));return {ctx,page};
}
async function go(p,route,q='',origin=base){await p.goto(origin+'/'+route+'.html'+q);await p.locator('main h1').first().waitFor();assert.equal(await p.locator('.li-error').count(),0,route);}
async function shot(p,name,fullPage=false){
  await p.evaluate(()=>Promise.all([...document.images].filter(x=>x.getBoundingClientRect().top<innerHeight+100).map(x=>x.decode().catch(()=>{}))));
  await p.screenshot({path:resolve(out,name+'.png'),animations:'disabled',fullPage});
}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
async function screenshotView(p,shape,route){
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert(overflow<=1,shape+' '+route+' overflow '+overflow);
  assert.equal(await p.locator('body').getAttribute('data-mode'),'server');
  const h1=await p.locator('main h1').first().innerText();
  assert(!['数据暂时无法加载','请登录后继续','仅管理员可访问'].includes(h1),shape+' '+route+': '+h1);
  const footer=p.locator('.li-footer a[href="wy_prompt.md"]');assert.equal(await footer.count(),1);
  const images=await p.evaluate(()=>[...document.images].filter(x=>x.getBoundingClientRect().top<innerHeight).map(x=>({src:x.getAttribute('src'),ok:!x.complete||x.naturalWidth>0})).filter(x=>!x.ok));
  assert.deepEqual(images,[]);
  await shot(p,shape+'-'+route);
  views.push({shape,route,h1,overflow});
}
async function login(p,name,password,target='profile.html'){
  await go(p,'account','?return='+encodeURIComponent(target));
  await p.locator('[name=username]').fill(name);await p.locator('[name=password]').fill(password);
  const response=p.waitForResponse(x=>x.url()===base+'/api/auth/login'&&x.request().method()==='POST');
  await p.locator('button[type=submit]').click();assert.equal((await response).status(),200);await p.waitForURL('**/'+target);
}
const sites={track:[-3.35,.087,-1.10],'basketball-court':[3.72,.086,2.39],'badminton-hall':[3.32,1.52,-2.38],'fitness-center':[-3.8,1.19,3.15]};
async function pins(p){return Object.fromEntries(await p.locator('[data-pin]').evaluateAll(nodes=>nodes.map(n=>[n.dataset.pin,{x:parseFloat(n.style.getPropertyValue('--lyf-x')),y:parseFloat(n.style.getPropertyValue('--lyf-y')),hidden:n.hidden}])));}
const initial={azimuth:.50,polar:.99,zoom:1};
async function assertProjection(p,pose){
  const b=await p.locator(area).boundingBox(), actual=await pins(p);
  const sp=Math.sin(pose.polar),cp=Math.cos(pose.polar),sn=Math.sin(pose.azimuth),cs=Math.cos(pose.azimuth);
  const half=6.18*Math.max(1,(920/530)/(b.width/b.height));
  let max=0;
  for(const [id,[x,y,z]] of Object.entries(sites)){
    const xx=x, yy=y+.87, zz=z-.13;
    const along=xx*sn+zz*cs, depth=22.4-sp*along-cp*yy;
    const scale=b.height*22.4*pose.zoom/(2*half*depth);
    const px=b.width/2+(xx*cs-zz*sn)*scale,py=b.height/2-(yy*sp-along*cp)*scale;
    const error=Math.hypot(px-actual[id].x,py-actual[id].y);max=Math.max(max,error);
  }
  assert(max<1.25,'Projection drift '+max);
  return Number(max.toFixed(3));
}
async function touch(ctx,p,s,e){
  const cdp=await ctx.newCDPSession(p);
  const points=t=>s.map((point,i)=>({id:i,x:Math.round(point[0]+(e[i][0]-point[0])*t),y:Math.round(point[1]+(e[i][1]-point[1])*t)}));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(0)});
  for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(i/12)});await sleep(13);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
}
const overview=[['activities',''],['activity-detail','?id=morning-run'],['venues',''],['venue-detail','?id=track'],['bookings',''],['profile',''],['settings',''],['account','']];
let bookingUrl;
try{
  const {ctx:desktop,page:p}=await view(1440,1000);
  const config=(await (await fetch(base+'/api/config')).json()).data;
  const day=nextDate(config.date);
  await check('浏览器注册登录并回到原操作',async()=>{
    await go(p,'profile');await p.getByRole('heading',{name:'你还未登录'}).waitFor();
    await p.getByRole('link',{name:'注册',exact:true}).click();await p.locator('[name=displayName]').waitFor();
    await shot(p,'desktop-register');
    await p.locator('[name=username]').fill(user);await p.locator('[name=displayName]').fill('界面验收同学');await p.locator('[name=password]').fill(secret);
    await p.locator('button[type=submit]').click();await p.waitForURL('**/profile.html');await p.getByRole('heading',{name:'界面验收同学'}).waitFor();
  });
  await check('桌面真实画布、透视锚点、拖动防误触、缩放与复位',async()=>{
    await go(p,'index');await p.locator(canvas).waitFor();await p.waitForFunction(()=>document.querySelector('[data-pin]').style.getPropertyValue('--lyf-x'));
    evidence.initialPinErrorPx=await assertProjection(p,initial);await screenshotView(p,'desktop','index');
    const frame=await p.locator(area).boundingBox(), first=await pins(p);
    const at={x:frame.x+first['basketball-court'].x,y:frame.y+first['basketball-court'].y};
    const before=await p.locator(panel).textContent();await p.mouse.move(at.x,at.y);await p.mouse.down();
    await p.mouse.move(at.x+102,at.y-25,{steps:12});await p.mouse.up();await sleep(200);
    assert.equal(await p.locator(panel).textContent(),before);
    const after=await pins(p);assert(Math.hypot(first.track.x-after.track.x,first.track.y-after.track.y)>11);
    evidence.rotatedPinErrorPx=await assertProjection(p,{azimuth:.50-.0072*102,polar:.99+.0066*25,zoom:1});
    const click={x:frame.x+after['basketball-court'].x,y:frame.y+after['basketball-court'].y};
    assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,click),'CANVAS');
    await p.mouse.click(click.x,click.y);assert.equal(await p.locator(panel).textContent(),'西区篮球场');
    assert(Math.abs((await pins(p)).track.x-after.track.x)<.1);await shot(p,'desktop-orbit');
    await p.locator('[data-view-action=in]').click();await sleep(150);
    const bigger=await pins(p);assert(Math.hypot(bigger.track.x-after.track.x,bigger.track.y-after.track.y)>4);
    await p.locator('[data-view-action=reset]').click();await sleep(150);await assertProjection(p,initial);
  });
  await check('首页到预约核对，提交并由 MySQL 读取',async()=>{
    await p.locator('[data-atlas-date="'+day+'"]').click();
    await p.locator('.lyf_slots button:not(:disabled)').first().click();
    const entry=p.getByRole('link',{name:'核对预约'});bookingUrl=await entry.getAttribute('href');
    await entry.click();await p.locator('#li-booking-form').waitFor();await screenshotView(p,'desktop','booking');
    await p.locator('[name=agreed]').check();const saved=p.waitForResponse(r=>r.url()===base+'/api/bookings' && r.request().method()==='POST');
    await p.locator('#li-booking-form [type=submit]').click();assert.equal((await saved).status(),201);
    await p.waitForURL('**/bookings.html?created=*');await p.getByText('预约已保存到本机数据库',{exact:false}).waitFor();
    await p.reload();await p.locator('.li-booking-card').filter({hasText:'西区篮球场'}).waitFor();
    await shot(p,'desktop-bookings-saved');
  });
  await check('前端场馆条件联动到后端、活动收藏和报名入口有效',async()=>{
    await go(p,'venues');await p.locator('[data-category="篮球"]').click();
    await p.waitForFunction(()=>{const cards=[...document.querySelectorAll('.li-venue-card')];return cards.length>0 && cards.every(c=>c.querySelector('.li-tag')?.textContent==='篮球') && cards.some(c=>c.textContent.includes('西区篮球场'));});
    await p.locator('#li-search').fill('西区'); const filtered=p.waitForResponse(r=>r.url().includes('/api/venues?')&&r.url().includes('open=true')&&r.url().includes('q='));
    await p.locator('select[name=open]').selectOption('true');assert.equal((await filtered).status(),200);
    await go(p,'activity-detail','?id=morning-run');
    await p.locator('#li-favorite').click();await p.getByRole('button',{name:'已收藏',exact:true}).waitFor();
    if(await p.locator('#li-signup').isEnabled()){await p.locator('#li-signup').click();await p.getByRole('button',{name:'取消报名',exact:true}).waitFor();evidence.signupWeb=true;}
    await go(p,'profile');await p.getByRole('heading',{name:'我的收藏'}).waitFor();assert(await p.locator('.li-activity-card').count()>=1);
  });
  await check('设置实际保存，学生无法打开管理业务',async()=>{
    await go(p,'settings');await p.locator('#li-display-name').fill('界面已保存');
    const setting=p.waitForResponse(r=>r.url()===base+'/api/me'&&r.request().method()==='PUT');await p.locator('#li-settings-form [type=submit]').click();assert.equal((await setting).status(),200);
    await go(p,'profile');await p.getByRole('heading',{name:'界面已保存'}).waitFor();
    await p.goto(base+'/admin.html');await p.getByRole('heading',{name:'仅管理员可访问'}).waitFor();
  });
  await check('电脑 1440px 检查全部用户业务页面',async()=>{
    for(const [r,q] of overview){await go(p,r,q);await screenshotView(p,'desktop',r);}
    await login(p,'campus_admin',admin,'admin.html');await p.locator('[data-liyaofei-stat=bookings]').waitFor();await screenshotView(p,'desktop','admin');
    for(const tab of ['users','bookings','activities']){await p.locator('[data-tab='+tab+']').click();await p.locator('.li-manage-row').first().waitFor();await shot(p,'desktop-admin-'+tab);}
  });
  await check('管理台实际新增、编辑、上传并移除验收场馆',async()=>{
    const sample='ui-'+randomBytes(4).toString('hex'), original='界面验收场馆 '+sample;
    await p.locator('[data-tab=venues]').click(); await p.locator('.li-manage-row').first().waitFor();
    await p.locator('[data-create]').click();const form=p.locator('[data-form=venue]');
    const inputs={id:sample,name:original,location:'隔离验收场地',description:'实际点击管理界面建立的验收数据。',facilities:'场线',rules:'仅供课程验收',capacity:'3'};
    for(const [n,value] of Object.entries(inputs))await form.locator('[name='+n+']').fill(value);
    await form.locator('[name=category]').selectOption('篮球');
    const created=p.waitForResponse(r=>r.url()===base+'/api/venues'&&r.request().method()==='POST');
    await form.locator('[type=submit]').click();assert.equal((await created).status(),201);
    await p.getByRole('link',{name:original,exact:true}).waitFor();
    await p.locator('[data-edit='+sample+']').click();await form.locator('[name=name]').fill(original+' · 修改后');
    await form.locator('[name=open]').selectOption('false');
    const edited=p.waitForResponse(r=>r.url()===base+'/api/venues/'+sample&&r.request().method()==='PUT');
    await form.locator('[type=submit]').click();assert.equal((await edited).status(),200);
    await p.getByRole('link',{name:original+' · 修改后',exact:true}).waitFor();
    await p.locator('[data-upload='+sample+']').click();const upload=p.locator('[data-form=upload]');
    await shot(p,'desktop-admin-upload');
    await upload.locator('input[type=file]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+XtoYAAAAASUVORK5CYII=','base64')});
    const uploaded=p.waitForResponse(r=>r.url()===base+'/api/venues/'+sample+'/image'&&r.request().method()==='POST');
    await upload.locator('[type=submit]').click();assert.equal((await uploaded).status(),200);
    await p.locator('[data-remove='+sample+']').click();
    const removed=p.waitForResponse(r=>r.url()===base+'/api/venues/'+sample&&r.request().method()==='DELETE');
    await p.locator('#li-dialog button[value=yes]').click();assert.equal((await removed).status(),200);
    await p.locator('[data-remove='+sample+']').waitFor({state:'detached'});
  });
  await desktop.close();
  const {ctx:mobile,page:m}=await view(390,844,true);
  await check('手机模拟触摸、横拖、双指缩放与自然竖向滚动',async()=>{
    await go(m,'index');await m.locator(canvas).waitFor();await m.waitForFunction(()=>document.querySelector('[data-pin]').style.getPropertyValue('--lyf-x'));
    await screenshotView(m,'mobile','index');
    const frame=await m.locator(area).boundingBox();const x=frame.x+frame.width*.47,y=frame.y+frame.height*.52;
    const init=await pins(m);await touch(mobile,m,[[x,y]],[[x+69,y+1]]);await sleep(100);
    assert(Math.hypot((await pins(m)).track.x-init.track.x,(await pins(m)).track.y-init.track.y)>7);
    const after=await pins(m);const startScroll=await m.evaluate(()=>scrollY);
    await touch(mobile,m,[[x,y+45]],[[x,y-87]]);await sleep(150);
    assert((await m.evaluate(()=>scrollY))>startScroll+10);assert(Math.abs((await pins(m)).track.x-after.track.x)<.2);
    await m.locator('[data-view-action=touch]').scrollIntoViewIfNeeded();await m.locator('[data-view-action=touch]').tap();
    const b=await m.locator(area).boundingBox(), cx=b.x+b.width*.50,cy=Math.max(100,b.y+b.height*.51);const b4=await pins(m);
    await touch(mobile,m,[[cx-22,cy],[cx+22,cy]],[[cx-56,cy],[cx+56,cy]]);await sleep(150);
    const done=await pins(m);assert(Math.hypot(done.track.x-b4.track.x,done.track.y-b4.track.y)>6);
    await m.locator('[data-view-action=reset]').tap();await sleep(90);await assertProjection(m,initial);
  });
  await check('手机 390px 检查全部用户业务页面与已存预约',async()=>{
    await login(m,user,secret);await m.getByRole('heading',{name:'界面已保存'}).waitFor();
    for(const [r,q] of overview){
      await go(m,r,q);
      if(r==='venue-detail')assert(await m.evaluate(()=>document.querySelector('.li-detail-copy').getBoundingClientRect().top < document.querySelector('.li-detail-cover').getBoundingClientRect().top));
      await screenshotView(m,'mobile',r);
    }
    // The first booking is already persisted, so choose a different slot to show the usable review form.
    await go(m,'booking','?'+new URLSearchParams({venueId:'track',date:nextDate(day),slotId:'morning'}));
    await m.locator('#li-booking-form input[name=agreed]').waitFor();await screenshotView(m,'mobile','booking');
    await login(m,'campus_admin',admin,'admin.html');await m.locator('[data-liyaofei-stat=bookings]').waitFor();await screenshotView(m,'mobile','admin');
  });
  await mobile.close();
  const {ctx:flat,page:f}=await view(390,844,true);
  await check('禁用 WebGL 的平面图与标签可正常选场；离线模式明确隔离',async()=>{
    await flat.addInitScript(()=>{const before=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...opts){return /^webgl/.test(kind)?null:before.call(this,kind,...opts);};});
    await go(f,'index');await f.locator('.lyf_stage[data-mode=flat] .lyf_flat').waitFor();
    assert.equal(await f.locator(canvas).isVisible(),false);
    await f.locator('.lyf_venue[data-venue="basketball-court"]').tap();assert.equal(await f.locator(panel).textContent(),'西区篮球场');
    await f.evaluate(()=>scrollTo(0,0));await shot(f,'mobile-no-webgl');
    await go(f,'activity-detail','?id=morning-run',fallback);assert.equal(await f.locator('body').getAttribute('data-mode'),'offline');
    await f.locator('#li-favorite').tap();await f.getByRole('button',{name:'已收藏',exact:true}).waitFor();await f.reload();await f.getByRole('button',{name:'已收藏',exact:true}).waitFor();
    await shot(f,'offline-distinction');
  });
  await flat.close();
  assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
  evidence.completed=true;
}finally{
  await writeFile(resolve(out,'browser-results.json'),JSON.stringify(evidence,null,2));
  await browser.close();
  console.log(JSON.stringify({completed:!!evidence.completed,passed:checks.filter(x=>x.ok).length,views:views.length,errors:errors.length,blocked:blocked.length,output:out}));
}
