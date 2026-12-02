// 李垚飞 · 24001010723 · 2026-12-01 · 新版课程站点的隔离浏览器验收。
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const liyaofeiBase='http://127.0.0.1:8787';
const liyaofeiOut=process.env.MOTION_EVIDENCE_DIR;
const liyaofeiSecret=process.env.MOTION_QA_ADMIN;
assert(liyaofeiOut && liyaofeiSecret,'使用 QA 凭据并指定证据目录');
await mkdir(liyaofeiOut,{recursive:true});
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const liyaofeiLaunch=executablePath=>chromium.launch({headless:true,executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
const liyaofeiEdge=await liyaofeiLaunch(process.env.ATLAS_EDGE_PATH);
const liyaofeiChrome=process.env.LIYAOFEI_CHROME_PATH?await liyaofeiLaunch(process.env.LIYAOFEI_CHROME_PATH):null;
const liyaofeiResults={expectedOrigin:liyaofeiBase,started:new Date().toISOString(),edge:liyaofeiEdge.version(),chrome:liyaofeiChrome?.version()??null,checks:[],external:[],pageErrors:[],screenshots:[]};
async function liyaofeiCheck(name,task){await task();liyaofeiResults.checks.push(name);console.log('PASS '+name);}
async function liyaofeiPage(browser,width,height,mobile=false){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(!['http:','https:'].includes(url.protocol)||url.origin===liyaofeiBase)return route.continue();
    liyaofeiResults.external.push(url.origin);return route.abort();
  });
  const page=await ctx.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',error=>liyaofeiResults.pageErrors.push(error.name));
  return page;
}
async function liyaofeiGo(page,path){
  const response=await page.goto(liyaofeiBase+'/'+path);assert.equal(response.status(),200,path);
  await page.locator('main h1').first().waitFor();
  assert.equal(await page.locator('.li-error').count(),0,path);
  if(!path.startsWith('swagger-ui')){
    assert.equal(await page.locator('link[href$="/liyaofei.css"]').count(),1,path);
    assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=1,path+' horizontal overflow');
  }
}
async function liyaofeiShot(page,name){
  await page.screenshot({animations:'disabled',path:resolve(liyaofeiOut,name+'.png')});
  liyaofeiResults.screenshots.push(name+'.png');
}
const liyaofeiWait=(page,path,method='GET')=>page.waitForResponse(r=>new URL(r.url()).pathname==='/api/'+path&&r.request().method()===method);
const liyaofeiTag=randomBytes(4).toString('hex');
const liyaofeiStudent='guide_ui_'+liyaofeiTag;
const liyaofeiPassword=randomBytes(18).toString('hex');
const liyaofeiJson=async(response,status=200)=>{
  assert.equal(response.status(),status);
  const body=await response.json();assert.equal(body.code,status);return body.data;
};

try{
  const p=await liyaofeiPage(liyaofeiEdge,1360,930);
  await liyaofeiCheck('guest admin redirect, separate register/login, legacy route, personal session on reload',async()=>{
    await p.goto(liyaofeiBase+'/admin.html');await p.waitForURL('**/login.html?return=admin.html');
    await p.getByRole('heading',{name:'登录',exact:true}).waitFor();await liyaofeiShot(p,'desktop-login');
    await p.getByRole('link',{name:'还没有账号，去注册'}).click();await p.waitForURL('**/register.html?return=admin.html');
    await p.getByRole('heading',{name:'创建账号'}).waitFor();await liyaofeiShot(p,'desktop-register');
    await liyaofeiGo(p,'account.html?mode=register');await p.getByRole('heading',{name:'创建账号'}).waitFor();
    await liyaofeiGo(p,'register.html?return=profile.html');
    const f=p.locator('#li-account-form');
    const email=f.locator('[name=email]');await email.fill('bad@nodot');assert.equal(await email.evaluate(el=>el.checkValidity()),false);
    await email.fill('course@example.test');assert.equal(await email.evaluate(el=>el.checkValidity()),true);
    await f.locator('[name=username]').fill(liyaofeiStudent);await f.locator('[name=displayName]').fill('课程验收账号');
    await f.locator('[name=password]').fill(liyaofeiPassword);
    const created=liyaofeiWait(p,'auth/register','POST');await f.locator('[type=submit]').click();assert.equal((await created).status(),201);
    await p.waitForURL('**/profile.html');await p.getByRole('heading',{name:'课程验收账号'}).waitFor();
    await p.reload();await p.getByRole('heading',{name:'课程验收账号'}).waitFor();await liyaofeiShot(p,'desktop-profile');
    await liyaofeiGo(p,'settings.html');assert.equal(await p.locator('[name=email]').inputValue(),'course@example.test');await liyaofeiShot(p,'desktop-settings');
    await p.goto(liyaofeiBase+'/admin.html');await p.getByRole('heading',{name:'仅管理员可访问'}).waitFor();
  });
  await liyaofeiCheck('desktop WebGL scene, drag and venue selection, real detail and booking',async()=>{
    await liyaofeiGo(p,'index.html');
    const canvas=p.locator('.lyf_canvas_area canvas');await canvas.waitFor({state:'visible'});
    const pin=p.locator('[data-pin=track]');const before=await pin.evaluate(el=>el.style.getPropertyValue('--lyf-x'));
    const c=await canvas.boundingBox();await p.mouse.move(c.x+c.width*.55,c.y+c.height*.43);await p.mouse.down();
    await p.mouse.move(c.x+c.width*.68,c.y+c.height*.51,{steps:10});await p.mouse.up();
    await p.waitForFunction(prior=>document.querySelector('[data-pin=track]').style.getPropertyValue('--lyf-x')!==prior,before);
    await p.locator('.lyf_venue[data-venue=basketball-court]').click();
    assert.equal(await p.locator('.lyf_venue[data-venue=basketball-court]').getAttribute('aria-pressed'),'true');
    await liyaofeiShot(p,'desktop-home-3d');
    await liyaofeiGo(p,'venues.html');await liyaofeiShot(p,'desktop-venues');
    const detail=liyaofeiWait(p,'venues/basketball-court');await liyaofeiGo(p,'venue-detail.html?id=basketball-court');await liyaofeiJson(await detail);
    await p.locator('[data-date]').nth(3).click();await p.locator('[data-slot]:enabled').first().click();
    await liyaofeiShot(p,'desktop-venue');
    await p.locator('main a[href^="booking.html?"]').click();await p.getByRole('heading',{name:'核对预约'}).waitFor();
    await liyaofeiShot(p,'desktop-booking-checkout');
    await p.locator('#li-booking-form input[name=agreed]').check();
    const booking=liyaofeiWait(p,'bookings','POST');await p.locator('#li-booking-form [type=submit]').click();
    assert.equal((await booking).status(),201);await p.waitForURL('**/bookings.html?created=*');await p.locator('main h1').waitFor();
    const liyaofeiBookingId=new URL(p.url()).searchParams.get('created');
    const own=await p.evaluate(async()=>{const api=await import('/js/server.js');return api.call('bookings',{privateRoute:true});});
    assert(own.some(x=>x.id===liyaofeiBookingId));await liyaofeiShot(p,'desktop-own-bookings');
    await p.evaluate(async id=>{const api=await import('/js/server.js');await api.call('bookings/'+id+'/cancel',{method:'PATCH',privateRoute:true});},liyaofeiBookingId);
  });

  await liyaofeiCheck('real admin dashboard matches statistics and all three search/pagination controls call API',async()=>{
    await liyaofeiGo(p,'login.html?return=admin.html');
    await p.locator('[name=username]').fill('campus_admin');await p.locator('[name=password]').fill(liyaofeiSecret);
    const statsResponse=liyaofeiWait(p,'admin/stats/overview');await p.locator('#li-account-form [type=submit]').click();
    await p.waitForURL('**/admin.html');const stats=await liyaofeiJson(await statsResponse);
    await p.locator('[data-liyaofei-stat=bookings]').waitFor();
    for(const key of ['venues','activities','users','bookings'])assert.equal(Number(await p.locator(`[data-liyaofei-stat=${key}]`).textContent()),stats[key]);
    for(const key of ['confirmed','cancelled'])assert.equal(Number(await p.locator(`[data-liyaofei-count=${key}]`).textContent()),stats[key]);
    await liyaofeiShot(p,'desktop-admin-dashboard');
    for(const [tab,path,q] of [['venues','admin/venues/page','篮球'],['users','admin/users/page',liyaofeiStudent],['activities','admin/activities','跑']]){
      const load=liyaofeiWait(p,path);await p.locator(`[data-tab=${tab}]`).click();const first=await liyaofeiJson(await load);
      const pagination=p.locator('[data-liyaofei-page-status]');await pagination.waitFor();
      assert.match(await pagination.innerText(),new RegExp(`共 ${first.total} 条`));
      if(first.total>first.size){
        const next=liyaofeiWait(p,path);await p.getByRole('button',{name:'下一页'}).click();
        assert.equal((await liyaofeiJson(await next)).page,2);await pagination.waitFor();assert.match(await pagination.innerText(),/第 2/);
        if(tab==='activities')await liyaofeiShot(p,'desktop-admin-pagination');
      }
      await p.locator('[data-form=filters] [name=q]').fill(q);
      const query=liyaofeiWait(p,path);await p.locator('[data-form=filters] [type=submit]').click();const result=await query;
      assert.equal(new URL(result.url()).searchParams.get('q'),q);assert.equal((await liyaofeiJson(result)).page,1);
      await pagination.waitFor();
      if(tab==='venues'||tab==='users')await liyaofeiShot(p,'desktop-admin-'+tab);
    }
  });

  await liyaofeiCheck('activity form create/edit/archive and front list/detail reflect MySQL',async()=>{
    await p.locator('[data-form=filters] [name=q]').fill('');
    const reload=liyaofeiWait(p,'admin/activities');await p.locator('[data-form=filters] [type=submit]').click();await liyaofeiJson(await reload);
    await p.locator('[data-liyaofei-page-status]').waitFor();
    const title='验收活动 '+liyaofeiTag,id='guide-ui-'+liyaofeiTag;
    const config=await p.request.get(liyaofeiBase+'/api/config');const {date}=await liyaofeiJson(config);
    const future=new Date(Date.parse(date)+3*86400000).toISOString().slice(0,10);
    await p.locator('[data-create]').click();const form=p.locator('form[data-form=activity]');
    for(const [k,v] of Object.entries({id,title,venueId:'basketball-court',location:'课程验收场地',description:'课程验收介绍',rules:'请按顺序入场',scheduledDate:future}))await form.locator(`[name=${k}]`).fill(v);
    await form.locator('[name=category]').selectOption('篮球');await liyaofeiShot(p,'desktop-activity-editor');
    const posted=liyaofeiWait(p,'admin/activities','POST');await form.locator('[type=submit]').click();assert.equal((await liyaofeiJson(await posted,201)).id,id);
    await p.locator('[data-liyaofei-page-status]').waitFor();await p.locator('[data-form=filters] [name=q]').fill(liyaofeiTag);
    const found=liyaofeiWait(p,'admin/activities');await p.locator('[data-form=filters] [type=submit]').click();assert.equal((await liyaofeiJson(await found)).items[0].id,id);
    await p.locator(`[data-edit=${id}]`).click();await form.locator('[name=description]').fill('实测编辑后的活动说明');
    const put=liyaofeiWait(p,'admin/activities/'+id,'PUT');await form.locator('[type=submit]').click();await liyaofeiJson(await put);
    const friend=await liyaofeiPage(liyaofeiEdge,1280,900);
    await liyaofeiGo(friend,'activities.html');await friend.getByRole('heading',{name:title,exact:true}).waitFor();await liyaofeiShot(friend,'desktop-activities');
    const detail=liyaofeiWait(friend,'activities/'+id);await liyaofeiGo(friend,'activity-detail.html?id='+id);
    assert.equal((await liyaofeiJson(await detail)).description,'实测编辑后的活动说明');await liyaofeiShot(friend,'desktop-activity-detail');
    await friend.context().close();
    await p.locator(`[data-remove=${id}]`).click();const del=liyaofeiWait(p,'admin/activities/'+id,'DELETE');
    await p.locator('#li-dialog button[value=yes]').click();await liyaofeiJson(await del);
    assert.equal((await p.request.get(liyaofeiBase+'/api/activities/'+id)).status(),404);
  });

  await liyaofeiCheck('mobile viewport and second-browser page entry points, no CDN requests or page errors',async()=>{
    const m=await liyaofeiPage(liyaofeiChrome||liyaofeiEdge,390,844,true);
    await liyaofeiGo(m,'index.html');await m.locator('.lyf_canvas_area').waitFor();await liyaofeiShot(m,'mobile-home');
    await liyaofeiGo(m,'venues.html');await liyaofeiShot(m,'mobile-venues');
    await liyaofeiGo(m,'register.html');await liyaofeiShot(m,'mobile-register');
    await liyaofeiGo(m,'frontend/index.html');await liyaofeiShot(m,'mobile-course-entry');
    await m.context().close();assert.deepEqual(liyaofeiResults.external,[]);assert.deepEqual(liyaofeiResults.pageErrors,[]);
  });

  const swagger=await p.context().newPage();
  await swagger.goto(liyaofeiBase+'/swagger-ui/index.html');
  // Authorize in memory only; capture the actual response body region, never the cURL or authorization panel.
  await swagger.waitForFunction(()=>window.ui?.specSelectors?.specJson()?.getIn(["components","securitySchemes","bearerAuth","type"])==="http");
  const auth=await p.evaluate(async()=>{const api=await import('/js/server.js');return api.token();});
  assert(auth,'expected authenticated session for Swagger');
  await swagger.evaluate(t=>window.ui.preauthorizeApiKey('bearerAuth',t),auth);
  await swagger.waitForFunction(()=>Boolean(window.ui.authSelectors.authorized().get('bearerAuth')));
  const op=swagger.locator('.opblock').filter({has:swagger.locator('.opblock-summary-path[data-path="/api/admin/stats/overview"]')});
  await op.locator('.opblock-summary').click();await op.getByRole('button',{name:'Try it out'}).click();
  const swaggerResponse=liyaofeiWait(swagger,'admin/stats/overview');await op.getByRole('button',{name:'Execute'}).click();await liyaofeiJson(await swaggerResponse);
  const result=op.locator('.live-responses-table');await result.waitFor();
  assert((await result.innerText()).includes('confirmed'));
  await result.screenshot({path:resolve(liyaofeiOut,'swagger-overview-response.png')});
  liyaofeiResults.screenshots.push('swagger-overview-response.png');
  liyaofeiResults.checks.push('Swagger executed actual administrator-only overview GET');
  console.log('PASS Swagger actual GET response evidence');
}finally{
  await liyaofeiEdge.close();await liyaofeiChrome?.close();
  await writeFile(resolve(liyaofeiOut,'browser-checks.json'),JSON.stringify(liyaofeiResults,null,2));
}
