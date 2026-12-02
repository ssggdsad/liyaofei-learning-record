// 李垚飞 · 24001010723 · 2026-12-01 整理
import { siteMode, createServerStore, signInUrl } from "./server.js";
import { loadData } from "./api.js";
import { createStore } from "./store.js";
import {
  activityDate,
  validateActivity,
  businessDate,
  bookingStatus,
} from "./domain.js";
export const e = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const paths = {
  home: "M3 10 12 3l9 7v10H5V10m4 10v-7h6v7",
  activity: "M8 3v4m8-4v4M4 10h16M5 5h14v16H5z",
  venue: "M4 4h6v6H4z m10 0h6v6h-6zM4 14h6v6H4z m10 0h6v6h-6z",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2",
  arrow: "m9 5 7 7-7 7M3 12h13",
  back: "m14 5-7 7 7 7",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-2 4 6 6",
  pin: "M18 9c0 5-6 11-6 11S6 14 6 9a6 6 0 1 1 12 0m2 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2",
  heart: "M12 20S2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 12-10 12z",
  check: "m4 12 5 5L20 6",
  settings:
    "m9 3 6 0 1 4 4 2v6l-4 2-1 4H9l-1-4-4-2V9l4-2zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z m-4 9 3 3 5-6",
  run: "m13 8 3 5 4 1M6 13l5-5 3 2-2 5-5 5m5-5 5 5M14 4h.01",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v6m0-10h.01",
  ball: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3v18M5 5c9 2 7 9 14 14M19 5C10 7 12 14 5 19",
  chart: "M4 20V11h4v9m4 0V4h4v16m4 0V8h2v12",
  plus: "M12 4v16M4 12h16",
};
export const icon = (name) =>
  `<svg class="li-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] ?? paths.activity}"/></svg>`;
export const heading = (title, sub = "", eyebrow = "") =>
  `<div class="li-page-heading">${eyebrow ? `<p class="li-eyebrow">${e(eyebrow)}</p>` : ""}<h1 class="li-title">${e(title)}</h1>${sub ? `<p class="li-muted">${e(sub)}</p>` : ""}</div>`;
export const back = (href, text = "返回") =>
  `<a class="li-back" href="${e(href)}">${icon("back")}${e(text)}</a>`;
export const empty = (
  title,
  text,
  href = "activities.html",
  button = "去发现活动",
) =>
  `<section class="li-empty">${icon("run")}<h2>${e(title)}</h2><p>${e(text)}</p><a class="li-button li-button-secondary" href="${e(href)}">${e(button)}${icon("arrow")}</a></section>`;
export const banner = (text) =>
  `<aside class="li-banner">${icon("info")}<p>${e(text)}</p></aside>`;
export const section = (title, href, label = "查看全部") =>
  `<div class="li-section-heading"><h2>${e(title)}</h2>${href ? `<a href="${e(href)}">${e(label)} ↗</a>` : ""}</div>`;
export const dateLabel = (date) => {
  const p = date?.split("-");
  return p?.length === 3 ? `${Number(p[1])}月${Number(p[2])}日` : "";
};
export function activityCard(a, store) {
  const s = store.state;
  const result = validateActivity(a, s);
  const enrolled = a.enrolled + (s.signedUpActivityIds.includes(a.id) ? 1 : 0);
  const label = s.signedUpActivityIds.includes(a.id)
    ? "已报名"
    : result.ok
      ? "报名中"
      : a.status !== "open"
        ? "未开放"
        : a.capacity <= enrolled
          ? "已满员"
          : "已截止";
  return `<article class="li-card li-activity-card"><a href="activity-detail.html?id=${encodeURIComponent(a.id)}"><img class="li-card-image" src="${e(a.image)}" alt="" width="840" height="420" loading="lazy"><div class="li-card-body"><div class="li-row"><span class="li-tag">${e(a.category)}</span><span class="li-tag ${result.ok ? "li-tag-orange" : "li-tag-grey"}">${label}</span></div><h3>${e(a.title)}</h3><p class="li-card-meta">${icon("clock")}${e(dateLabel(activityDate(a, s.demoBaseDate)))} · ${e(a.startTime)}–${e(a.endTime)}</p><p class="li-card-meta">${icon("pin")}${e(a.location)}</p><div class="li-card-foot"><span>${enrolled} / ${a.capacity} 人已报名</span><span class="li-card-link">查看活动 ${icon("arrow")}</span></div></div></a></article>`;
}
export function venueCard(v) {
  return `<article class="li-card li-venue-card"><a href="venue-detail.html?id=${encodeURIComponent(v.id)}"><img class="li-card-image" src="${e(v.image)}" alt="${e(v.name)}运动插画" loading="lazy"></a><div class="li-card-body"><div class="li-row"><span class="li-tag">${e(v.category)}</span><span class="li-availability ${v.open ? "" : "is-closed"}">${v.open ? "开放预约" : "暂时关闭"}</span></div><h3><a href="venue-detail.html?id=${encodeURIComponent(v.id)}">${e(v.name)}</a></h3><p class="li-card-meta">${icon("pin")}${e(v.location)}</p><div class="li-card-foot"><span>${e(v.facilities.slice(0, 2).join(" · "))}</span><a class="li-button li-button-secondary" href="venue-detail.html?id=${encodeURIComponent(v.id)}">查看场馆</a></div></div></article>`;
}
let toastTimer;
export function toast(message) {
  const el = document.querySelector("#li-toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 4000);
}
export const report = (result) => {
  if (result?.login) { location.assign(signInUrl()); return; }
  toast(result.message);
  return result.ok;
};
export async function confirmAction(title, text) {
  const d = document.querySelector("#li-dialog");
  d.querySelector("h2").textContent = title;
  d.querySelector("p").textContent = text;
  d.returnValue = "";
  d.showModal();
  return new Promise((resolve) =>
    d.addEventListener("close", () => resolve(d.returnValue === "yes"), {
      once: true,
    }),
  );
}
export const on = (selector, event, fn, root = document) => {
  root
    .querySelectorAll(selector)
    .forEach((el) => el.addEventListener(event, fn));
};
export function chips(values, selected, attribute = "category") {
  return `<div class="li-chips">${values.map((x) => `<button class="li-chip" type="button" data-${attribute}="${e(x)}" aria-pressed="${x === selected}">${e(x)}</button>`).join("")}</div>`;
}
function storageNotice(store) {
  if (store.problem)
    return `<aside class="li-storage-warning"><strong>本地存储需要处理</strong><p>${e(store.problem)}</p><div class="li-actions"><button class="li-button li-button-secondary" data-storage="temporary">确认使用临时演示</button><button class="li-button li-button-ghost" data-storage="reset">恢复初始数据</button></div></aside>`;
  return store.mode === "temporary"
    ? '<aside class="li-storage-warning">当前是临时演示模式，刷新后修改可能丢失。</aside>'
    : "";
}
export function indicateMode(server) {
  document.body.dataset.mode = server ? 'server' : 'offline';
  const note=document.createElement('p');note.className='li-mode-strip';
  note.innerHTML=server
    ? '<span>本机数据库</span> 课程演示，非学校服务'
    : '<span>离线演示</span> 模拟数据，仅保存在当前浏览器';
  const previous=document.querySelector('.li-mode-strip');
  if(previous)previous.replaceWith(note);else document.querySelector('.li-header').after(note);
}
export async function boot(setup) {
  const root=document.querySelector('#li-content');
  root.innerHTML='<div class="li-loading" role="status">正在加载校园运动数据…</div>';
  try {
    const config=await siteMode();
    indicateMode(Boolean(config));
    let data,store;
    if(config){
      store=await createServerStore(config);data=store.data;
      const page=document.body.dataset.page;
      if(page==='admin' && !store.user){location.replace(signInUrl());return;}
      if(['booking','bookings','settings'].includes(page) && !store.user){
        root.innerHTML=empty('请登录后继续','登录后可以查看并保存属于你的记录。',signInUrl(),'登录 / 注册');return;
      }
      if(page==='admin' && store.user.role!=='ADMIN'){
        root.innerHTML=empty('仅管理员可访问','场馆、用户和预约的管理需要课程管理员账号。','profile.html','返回我的');return;
      }
    }else{
      data=await loadData();let storage;
      try{storage=window.localStorage;}catch{storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};}
      store=createStore({storage,data});
    }
    const app={data,store,root,server:Boolean(config),refresh:null,mount(view,bind=()=>{}){
      const draw=()=>{
        root.innerHTML=(config?'':storageNotice(store))+view();
        if(!config){
          on('[data-storage="temporary"]','click',()=>store.acknowledgeTemporary());
          on('[data-storage="reset"]','click',async()=>{
            if(await confirmAction('恢复演示数据？','这会清除当前浏览器中的预约、报名、收藏和后台修改。'))report(store.reset());
          });
        }
        bind();
      };
      app.refresh=draw;store.subscribe(draw);draw();
    }};
    await setup(app);
    if(!config)window.addEventListener('storage',evt=>{
      if(evt.key==='li-campus-sports:v1')toast('另一个标签页修改了演示数据，请刷新后继续操作');
    });
  }catch(error){
    root.innerHTML=`<section class="li-empty li-error">${icon("info")}<h1>数据暂时无法加载</h1><p>${e(error.message)}</p><button class="li-button" id="li-retry">重新加载</button></section>`;
    document.querySelector('#li-retry').onclick=()=>boot(setup);
  }
}
export const bookingLabels = {
  upcoming: "待使用",
  completed: "已结束",
  cancelled: "已取消",
};
export { businessDate, bookingStatus };
