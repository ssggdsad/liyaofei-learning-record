// 李垚飞 · 24001010723 · 2026-12-01 整理
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { lyf_orbitHome } from '../js/atlas/orbit.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const evidence = resolve(process.env.ATLAS_EVIDENCE || resolve(root, 'test-results'));
const mimetypes = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.webp':'image/webp', '.md':'text/plain' };
await mkdir(evidence, { recursive: true });
const server = http.createServer(async (request, response) => {
  try {
    let uri = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (uri.endsWith('/')) uri += 'index.html';
    const path = resolve(root, '.' + uri);
    const rel = relative(root, path);
    if (rel === '..' || rel.startsWith('..'+sep) || isAbsolute(rel)) throw Error('outside project');
    const buffer = await readFile(path);
    response.writeHead(200,{ 'Content-Type':mimetypes[extname(path)] || 'application/octet-stream', 'Cache-Control':'no-store' });
    response.end(buffer);
  } catch { response.writeHead(404); response.end(); }
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
const base = 'http://127.0.0.1:' + server.address().port;
const record = { browser:null, checks:[], errors:[], screenshots:[], metrics:{} };
const stage = '.lyf_stage';
const map = '.lyf_canvas_area';
const model = map+' canvas';
const panelName = '.lyf_panel_name h2';
const court = '.lyf_venue[data-venue=basketball-court]';
const track = '[data-pin=track]';
const zoomIn = '[data-view-action=in]';
const zoomOut = '[data-view-action=out]';
const reset = '[data-view-action=reset]';
const touchToggle = '[data-view-action=touch]';
const tomorrow = '.lyf_dates button:nth-child(2)';
const fixedTime = new Date('2026-11-25T17:00:00+08:00');
const sites = {track:[-3.35,.087,-1.10],'basketball-court':[3.72,.086,2.39],'badminton-hall':[3.32,1.52,-2.38],'fitness-center':[-3.8,1.19,3.15]};
let browser;

async function check(name, run) {
  try { await run(); record.checks.push({name,pass:true}); }
  catch (error) { record.checks.push({name,pass:false,error:error.message}); throw error; }
}
async function view(width,height, opts={}) {
  const context = await browser.newContext({viewport:{width,height},locale:'zh-CN',timezoneId:'Asia/Shanghai',...opts});
  const page = await context.newPage();
  page.on('pageerror', error=>record.errors.push(error.message));
  page.on('console', msg=>{if(msg.type()==='error')record.errors.push(msg.text());});
  page.on('response', res=>{if(res.status()>=400)record.errors.push(res.status()+' '+res.url());});
  page.on('request', req=>{if(!req.url().startsWith(base+'/')&&!req.url().startsWith('data:'))record.errors.push('external request: '+req.url());});
  await page.clock.setFixedTime(fixedTime);
  return {page,context};
}
async function open(p,mode='three',suffix='') {
  await p.goto(base+'/index.html'+suffix);
  await p.locator(stage+'[data-mode='+mode+']').waitFor({timeout:10000});
  await p.evaluate(()=>document.fonts.ready);
}
async function shot(p,name,fullPage=false) {
  await p.screenshot({path:resolve(evidence,name),fullPage,animations:"disabled"}); record.screenshots.push(name);
}
async function within(p) {
  const {screen,doc,scroll} = await p.evaluate(()=>({screen:innerWidth,doc:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(scroll <= doc+1 && doc <= screen, JSON.stringify({screen,doc,scroll}));
}
async function pins(p) {
  return await p.locator('[data-pin]').evaluateAll(items=>Object.fromEntries(items.map(e=>[e.dataset.pin,{x:parseFloat(e.style.getPropertyValue('--lyf-x')),y:parseFloat(e.style.getPropertyValue('--lyf-y')),hidden:e.hidden}])));
}
async function nowXY(p,id) { const pos=await pins(p);return pos[id]; }
const dist = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
async function settle(p) {
  let previous = await pins(p);
  let stable = 0;
  for (let i=0;i<55;i++) {
    await delay(30);
    const current = await pins(p);
    if (Object.keys(current).every(k=>dist(current[k],previous[k])<0.06)) stable++; else stable=0;
    if (stable>=4) return current;
    previous=current;
  }
  throw Error('camera did not settle');
}
async function bbox(p) { const b=await p.locator(model).boundingBox(); assert(b);return b; }
async function canvasPoint(p,id) {
  const b=await bbox(p), pin=await nowXY(p,id);
  assert.equal(pin.hidden,false);
  const pt={x:b.x+pin.x,y:b.y+pin.y};
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,pt),'CANVAS','The projected anchor must be in an uncovered part of the canvas');
  return pt;
}
async function assertPinsAt(p,pose,eps=.35) {
  // Independently project ground/roof anchors using the camera's world-to-view axes.
  const b=await bbox(p);
  const got=await pins(p);
  const cs=Math.cos(pose.azimuth), sn=Math.sin(pose.azimuth);
  const cp=Math.cos(pose.polar), sp=Math.sin(pose.polar);
  const half=5.60*Math.max(1,(920/530)/(b.width/b.height));
  const perPixel=b.height*pose.zoom/(2*half);
  let max=0;
  for(const [id,[x,y,z]] of Object.entries(sites)) {
    const dx=x*cs-z*sn;
    const dy=(y-.14)*sp-(x*sn+z*cs)*cp;
    const expected={x:b.width/2+dx*perPixel,y:b.height/2-dy*perPixel};
    max=Math.max(max,dist(expected,got[id]));
    assert.ok(dist(expected,got[id])<eps,id+': '+JSON.stringify({expected,actual:got[id]}));
  }
  return max;
}
async function touchscreen(client,start,end,steps=11) {
  const command='Input.dispatchTouchEvent';
  const asPoints = (t) => start.map((p,i) => ({ id:i, x:Math.round(p.x+(end[i].x-p.x)*t), y:Math.round(p.y+(end[i].y-p.y)*t) }));
  await client.send(command,{type:'touchStart',touchPoints:asPoints(0)});
  for(let step=1;step<=steps;step++) {
    await client.send(command,{type:'touchMove',touchPoints:asPoints(step/steps)});
    await delay(17);
  }
  await client.send(command,{type:'touchEnd',touchPoints:[]});
}
async function placeBooking(p, touch=false) {
  if(touch)await p.locator(tomorrow).tap();else await p.locator(tomorrow).click();
  const slot=p.locator('.lyf_slots button:not(:disabled)').first();
  const time=await slot.locator('strong').textContent();
  if(touch)await slot.tap();else await slot.click();
  const link=p.getByRole('link',{name:'核对预约'});
  const params=new URL(await link.getAttribute('href'),base).searchParams;
  assert.equal(params.get('venueId'),'basketball-court');
  assert.equal(params.get('date'),'2026-11-26');
  assert.ok(params.get('slotId'));
  if(touch)await link.tap();else await link.click();
  await p.waitForURL('**/booking.html?*');
  await p.locator('#li-booking-form input[name=agreed]').check();
  await p.getByRole('button',{name:'确认预约',exact:true}).click();
  await p.waitForURL('**/bookings.html?created=*');
  const ident=new URL(p.url()).searchParams.get('created');
  const card=p.locator('.li-booking-card').filter({hasText:'西区篮球场'}).filter({hasText:time});
  await card.getByRole('heading',{name:'西区篮球场'}).waitFor();
  await p.reload(); await card.getByRole('heading',{name:'西区篮球场'}).waitFor();
  return {ident,card,time};
}
try {
  browser = await chromium.launch({headless:true,executablePath:process.env.ATLAS_EDGE_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  record.browser=browser.version();
  const {page:p,context:desktop}=await view(1440,960);
  let initial;
  await check('电脑实渲染、无横向溢出、首屏有可操作入口',async()=>{
    await open(p);await within(p);
    assert.equal(await p.locator(model).isVisible(),true);
    const b=await bbox(p);
    assert.ok(b.width>850 && b.height>440);
    assert.deepEqual(await p.locator('.li-top-nav a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['index.html','activities.html','venues.html','profile.html']);
    initial=await settle(p);
    record.metrics.initialPinErrorPx=Number((await assertPinsAt(p,lyf_orbitHome)).toFixed(3));
    record.metrics.desktopCanvasCss=[Math.round(b.width),Math.round(b.height)];
    await shot(p,'桌面-首页.png');
  });
  await check('鼠标两轴真实拖转，结束不会误选场馆，标签对应',async()=>{
    const at=await canvasPoint(p,'basketball-court');
    const before=await p.locator(panelName).textContent();
    await p.mouse.move(at.x,at.y);await p.mouse.down();
    await p.mouse.move(at.x+106,at.y-27,{steps:9});await p.mouse.up();
    const after=await settle(p);
    assert.ok(dist(after.track,initial.track)>19);
    assert.equal(await p.locator(panelName).textContent(),before);
    const pose={azimuth:lyf_orbitHome.azimuth-.0072*106,polar:lyf_orbitHome.polar+.0066*27,zoom:1};
    record.metrics.rotatedPinErrorPx=Number((await assertPinsAt(p,pose,1.6)).toFixed(3));
  });
  await check('拖动后直接点真实画布仍选中篮球场，镜头不重置',async()=>{
    const before=await settle(p);
    const at=await canvasPoint(p,'basketball-court');
    await p.mouse.click(at.x,at.y);
    assert.equal(await p.locator(panelName).textContent(),'西区篮球场');
    assert.equal(await p.locator('[data-current-venue]').textContent(),'西区篮球场');
    assert.equal(await p.locator(court).getAttribute('aria-pressed'),'true');
    assert.ok(dist((await settle(p)).track,before.track)<.08);
    await p.waitForFunction(() => getComputedStyle(document.querySelector('[data-pin=basketball-court] span')).backgroundColor === 'rgb(206, 228, 242)');
    await shot(p,'桌面-旋转后选场.png');
  });
  await check('拖动从标签开始并回到原处，也不会误选',async()=>{
    const box=await p.locator(track).boundingBox();assert(box);
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+64,y,{steps:5});await p.mouse.move(x,y,{steps:5});await p.mouse.up();
    await settle(p);
    assert.equal(await p.locator(panelName).textContent(),'西区篮球场');
  });
  await check('滚轮缩放、按钮缩放边界以及精确复位',async()=>{
    const b=await bbox(p), before=await settle(p);
    await p.mouse.move(b.x+b.width*.55,b.y+b.height*.55);
    await p.keyboard.down('Shift');await p.mouse.wheel(0,-135);await p.keyboard.up('Shift');
    const bigger=await settle(p);
    assert.ok(dist(bigger.track,bigger['basketball-court'])>1.1*dist(before.track,before['basketball-court']));
    assert.equal(await p.evaluate(()=>scrollY),0);
    for(let i=0;i<8;i++)await p.locator(zoomIn).click();
    const upper=await settle(p);
    await p.locator(zoomIn).click();assert.ok(dist((await settle(p)).track,upper.track)<.08);
    for(let i=0;i<10;i++)await p.locator(zoomOut).click();
    const lower=await settle(p);
    await p.locator(zoomOut).click();assert.ok(dist((await settle(p)).track,lower.track)<.08);
    await p.locator(reset).click();await settle(p);
    await assertPinsAt(p,lyf_orbitHome);
    assert.equal(await p.locator(panelName).textContent(),'西区篮球场');
  });
  await check('电脑预约核对、刷新保留、冲突和取消沿用原流程',async()=>{
    assert.equal(await p.locator('[data-atlas-slot=morning]').isDisabled(),true);
    const {ident,time,card}=await placeBooking(p);
    await shot(p,'桌面-预约已保存.png');
    await open(p,'flat','?view=flat');await p.locator(court).click();await p.locator(tomorrow).click();
    const blocked=p.locator('.lyf_slots button').filter({hasText:time});await blocked.getByText('时间冲突').waitFor();assert.equal(await blocked.isDisabled(),true);
    await p.goto(base+'/bookings.html');await p.locator('[data-cancel="'+ident+'"]').click();
    await p.locator('dialog[open]').getByRole('button',{name:'确认',exact:true}).click();
    await card.getByText('已取消',{exact:true}).waitFor();
    await open(p,'flat','?view=flat');await p.locator(court).click();await p.locator(tomorrow).click();
    assert.equal(await p.locator('.lyf_slots button').filter({hasText:time}).isEnabled(),true);
  });
  await check('原导航、个人页、活动和场馆入口、真实提示词记录可访问',async()=>{
    for(const [word,route] of [['活动','activities.html'],['场馆','venues.html'],['我的','profile.html']]) {
      await open(p,'flat','?view=flat');
      await p.locator('.li-top-nav').getByRole('link',{name:word,exact:true}).click();
      await p.waitForURL('**/'+route);await p.locator('#li-content h1').waitFor();await within(p);
    }
    await open(p,'flat','?view=flat');
    await p.locator('.li-header-profile').click();await p.waitForURL('**/bookings.html');await p.locator('#li-content h1').waitFor();
    await open(p,'flat','?view=flat');const link=p.getByRole('link',{name:'设计与提示词记录'});
    assert.equal(await link.getAttribute('href'),'wy_prompt.md');
    const r=await p.request.get(base+'/wy_prompt.md');assert.equal(r.status(),200);assert.match(await r.text(),/请你实际读取、运行并改造我的现有项目/);
  });
  await desktop.close();

  const {page:m,context:mobile}=await view(390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  const client=await mobile.newCDPSession(m);
  await check('390px 手机尺寸可读，减少动态关闭非必要动画',async()=>{
    await open(m);await within(m);
    assert.equal(await m.locator(touchToggle).isVisible(),true);
    assert.equal(await m.locator('.lyf_editorial').evaluate(e=>getComputedStyle(e).animationName),'none');
    assert.equal(await m.locator('.lyf_canvas_area').evaluate(e=>getComputedStyle(e).touchAction),'pan-y pinch-zoom');
    assert.equal(await m.locator('.li-bottom-nav a').count(),4);
    const b=await bbox(m);record.metrics.phoneCanvasCss=[Math.round(b.width),Math.round(b.height)];
    await shot(m,'手机-首页.png');
  });
  await check('真实触摸事件：默认横拖转模型，竖滑仍滚页面',async()=>{
    let b = await bbox(m), saved=await pins(m);
    const y=b.y+b.height*.87,x=b.x+b.width*.28;
    await touchscreen(client,[{x,y}],[{x:x+100,y:y+6}]);
    assert.ok(dist((await settle(m)).track,saved.track)>14);
    assert.equal(await m.evaluate(()=>scrollY),0);
    assert.equal(await m.locator(panelName).textContent(),'东区田径场');
    await m.locator(reset).tap();await settle(m);
    b=await bbox(m);saved=await pins(m);
    const px=b.x+b.width*.08,py=b.y+b.height*.85;
    await touchscreen(client,[{x:px,y:py}],[{x:px+2,y:py-150}]);
    await m.waitForFunction(()=>scrollY>35);
    assert.ok(dist((await settle(m)).track,saved.track)<.15);
  });
  await check('手机自由查看支持上下旋转和双指缩放，不误选且可退出',async()=>{
    await m.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await m.locator(touchToggle).tap();
    assert.equal(await m.locator(touchToggle).getAttribute('aria-pressed'),'true');
    assert.equal(await m.locator(map).evaluate(e=>getComputedStyle(e).touchAction),'none');
    const b = await bbox(m);const saved=await pins(m);const top=await m.evaluate(()=>scrollY);
    const x=b.x+b.width*.26,y=b.y+b.height*.89;
    await touchscreen(client,[{x,y}],[{x:x+5,y:y-60}]);
    const tilted=await settle(m);
    assert.ok(dist(tilted.track,saved.track)>4);
    assert.equal(await m.evaluate(()=>scrollY),top);
    const cy=b.y+b.height*.72,cx=b.x+b.width*.5;
    await touchscreen(client,[{x:cx-33,y:cy},{x:cx+33,y:cy}],[{x:cx-56,y:cy},{x:cx+56,y:cy}]);
    const closer=await settle(m);
    assert.ok(dist(closer.track,closer['basketball-court'])>1.20*dist(tilted.track,tilted['basketball-court']));
    assert.equal(await m.locator(panelName).textContent(),'东区田径场');
    await m.locator(reset).tap();await settle(m);await assertPinsAt(m,lyf_orbitHome);
    await m.locator(touchToggle).tap();assert.equal(await m.locator(touchToggle).getAttribute('aria-pressed'),'false');
    assert.equal(await m.locator(map).evaluate(e=>getComputedStyle(e).touchAction),'pan-y pinch-zoom');
  });
  await check('手机点模型标签、选时段并完成本地预约',async()=>{
    await m.locator('[data-pin=basketball-court]').tap();
    assert.equal(await m.locator(panelName).textContent(),'西区篮球场');
    const b=await m.locator('.lyf_booking').boundingBox();assert(b);
    await m.locator('.lyf_intro_actions').getByRole('link',{name:'选择时段'}).tap();
    await m.locator(tomorrow).tap();await m.locator('.lyf_slots button:not(:disabled)').first().tap();
    await shot(m,'手机-已选时段.png');
    await placeBooking(m,true);
  });
  await mobile.close();

  const {page:f,context:compact}=await view(320,740,{hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await check('屏蔽 WebGL 后自动显示本地首帧，320px 键盘选场选时段',async()=>{
    await f.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /^webgl/.test(type)?null:get.call(this,type,...args);};});
    const scene=f.waitForResponse(resp=>resp.url().endsWith('/js/atlas/scene.js'));
    await open(f,'flat');await scene;await within(f);
    await f.locator('.lyf_flat').evaluate(img=>img.decode());
    assert.equal(await f.locator(model).isVisible(),false);
    assert.equal(await f.locator('.lyf_view_controls').isVisible(),false);
    await shot(f,'手机-无WebGL.png');
    await f.locator(court).focus();await f.keyboard.press('Enter');
    assert.equal(await f.locator(panelName).textContent(),'西区篮球场');
    await f.locator(tomorrow).focus();await f.keyboard.press('Space');
    assert.equal(await f.locator(tomorrow).getAttribute('aria-pressed'),'true');
    const slot=f.locator('.lyf_slots button:not(:disabled)').first();await slot.focus();await f.keyboard.press('Enter');
    assert.ok((await f.getByRole('link',{name:'核对预约'}).getAttribute('href')).includes('venueId=basketball-court'));
  });
  await compact.close();

  for(const width of [320,600,768,1024]) {
    const {page:q,context}=await view(width,850,{hasTouch:width<=768,deviceScaleFactor:1,reducedMotion:'reduce'});
    await check(width+'px 响应式渲染，无横向溢出和导航碰撞',async()=>{
      await open(q);await within(q);
      const nav=await q.evaluate(()=>{
        const brand=document.querySelector('.li-brand').getBoundingClientRect(), account=document.querySelector('.li-header-profile').getBoundingClientRect(), top=document.querySelector('.li-top-nav').getBoundingClientRect();
        return {brand:brand.right,account:account.left,navLeft:top.left,navRight:top.right,shown:top.width>0};
      });
      assert.ok(nav.shown?nav.brand<=nav.navLeft+1&&nav.navRight<=nav.account+1:nav.brand<=nav.account+1,JSON.stringify(nav));
      if(width===768)await shot(q,'平板-首页.png');
    });
    await context.close();
  }
  assert.deepEqual(record.errors,[]);
} finally {
  await browser?.close();await new Promise(done=>server.close(done));
  await writeFile(resolve(evidence,'browser-results.json'),JSON.stringify(record,null,2));
  console.log(JSON.stringify({browser:record.browser,passed:record.checks.filter(x=>x.pass).length,failed:record.checks.filter(x=>!x.pass),errors:record.errors,metrics:record.metrics,screenshots:record.screenshots},null,2));
}
