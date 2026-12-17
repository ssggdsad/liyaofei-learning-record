// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_siteMode,liyaofei_createServerStore,liyaofei_signInUrl,liyaofei_adminDestination}from"./server.js";
import { liyaofei_loadData}from"./api.js";
import { liyaofei_createStore}from"./store.js";
import { liyaofei_initMotion, liyaofei_refreshReveals, liyaofei_syncAtmosphereFromStorage } from "./liyaofei_motion.js";
import { liyaofei_sonner } from "./liyaofei_shadcn.js";
liyaofei_syncAtmosphereFromStorage();
import {
  liyaofei_activityPlaces,
  liyaofei_activityState,
  liyaofei_businessDate,
  liyaofei_bookingStatus,
} from "./domain.js";
       const liyaofei_e=(liyaofei_value)=>
  String(liyaofei_value??"").replace(
    /[&<>"']/g,
    (liyaofei_c)=>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        liyaofei_c
      ],
  );export{liyaofei_e};
const liyaofei_paths={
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
       const liyaofei_icon=(liyaofei_name)=>
  `<svg class="liyaofei_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${liyaofei_paths[liyaofei_name]??liyaofei_paths.activity}"/></svg>`;export{liyaofei_icon};
       const liyaofei_heading=(liyaofei_title,liyaofei_sub="",liyaofei_eyebrow="")=>
  `<div class="liyaofei_page-heading">${liyaofei_eyebrow?`<p class="liyaofei_eyebrow">${liyaofei_e(liyaofei_eyebrow)}</p>`:""}<h1 class="liyaofei_title">${liyaofei_e(liyaofei_title)}</h1>${liyaofei_sub?`<p class="liyaofei_muted">${liyaofei_e(liyaofei_sub)}</p>`:""}</div>`;export{liyaofei_heading};
       const liyaofei_back=(liyaofei_href,liyaofei_text="返回")=>
  `<a class="liyaofei_back" href="${liyaofei_e(liyaofei_href)}">${liyaofei_icon("back")}${liyaofei_e(liyaofei_text)}</a>`;export{liyaofei_back};
       const liyaofei_empty=(
  liyaofei_title,
  liyaofei_text,
  liyaofei_href="activities.html",
  liyaofei_button="去发现活动",
) =>
  `<section class="liyaofei_empty">${liyaofei_icon("run")}<h2>${liyaofei_e(liyaofei_title)}</h2><p>${liyaofei_e(liyaofei_text)}</p><a class="liyaofei_button liyaofei_button-secondary" href="${liyaofei_e(liyaofei_href)}">${liyaofei_e(liyaofei_button)}${liyaofei_icon("arrow")}</a></section>`;export{liyaofei_empty};
       const liyaofei_banner=(liyaofei_text)=>
  `<aside class="liyaofei_banner">${liyaofei_icon("info")}<p>${liyaofei_e(liyaofei_text)}</p></aside>`;export{liyaofei_banner};
       const liyaofei_section=(liyaofei_title,liyaofei_href,liyaofei_label="查看全部")=>
  `<div class="liyaofei_section-heading"><h2>${liyaofei_e(liyaofei_title)}</h2>${liyaofei_href?`<a href="${liyaofei_e(liyaofei_href)}">${liyaofei_e(liyaofei_label)} ↗</a>`:""}</div>`;export{liyaofei_section};
       const liyaofei_dateLabel=(liyaofei_date)=>{
  const liyaofei_p=liyaofei_date?.split("-");
  return liyaofei_p?.length===3?`${Number(liyaofei_p[1])}月${Number(liyaofei_p[2])}日`:"";
};export{liyaofei_dateLabel};
       function liyaofei_activityCard(liyaofei_a,liyaofei_store,liyaofei_idx=0){
  const liyaofei_s=liyaofei_store.state;
  const liyaofei_result=liyaofei_activityState(liyaofei_a,liyaofei_s);
  const liyaofei_places=liyaofei_activityPlaces(liyaofei_a);
  const liyaofei_enrolled=liyaofei_result.enrolled;
  const liyaofei_label=liyaofei_result.label;
  const liyaofei_location=liyaofei_places.area
    ? `集合地点 · ${liyaofei_e(liyaofei_places.meeting)}<br>活动场地 · ${liyaofei_e(liyaofei_places.area)}`
    : liyaofei_e(liyaofei_places.meeting);
  const liyaofei_imgHint=liyaofei_idx<6?'loading="eager" decoding="sync"':'loading="lazy" decoding="async"';
  return `<article class="liyaofei_card liyaofei_activity-card"><a href="activity-detail.html?id=${encodeURIComponent(liyaofei_a.id)}"><img class="liyaofei_card-image" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_a.image))}" alt="" width="840" height="420" ${liyaofei_imgHint}><div class="liyaofei_card-body"><div class="liyaofei_row"><span class="liyaofei_tag">${liyaofei_e(liyaofei_a.category)}</span><span class="liyaofei_tag ${liyaofei_result.canJoin?"liyaofei_tag-orange":"liyaofei_tag-grey"}">${liyaofei_label}</span></div><h3>${liyaofei_e(liyaofei_a.title)}</h3><p class="liyaofei_card-meta">${liyaofei_icon("clock")}${liyaofei_e(liyaofei_dateLabel(liyaofei_result.date))} · ${liyaofei_e(liyaofei_a.startTime)}–${liyaofei_e(liyaofei_a.endTime)}</p><p class="liyaofei_card-meta">${liyaofei_icon("pin")}<span>${liyaofei_location}</span></p><div class="liyaofei_card-foot"><span>${liyaofei_enrolled} / ${liyaofei_a.capacity} 人已报名</span><span class="liyaofei_card-link">查看活动 ${liyaofei_icon("arrow")}</span></div></div></a></article>`;
}export{liyaofei_activityCard};
       function liyaofei_venueCard(liyaofei_v,liyaofei_idx=0){
  const liyaofei_imgHint=liyaofei_idx<6?'loading="eager" decoding="sync"':'loading="lazy" decoding="async"';
  return `<article class="liyaofei_card liyaofei_venue-card"><a href="venue-detail.html?id=${encodeURIComponent(liyaofei_v.id)}"><img class="liyaofei_card-image" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_v.image))}" alt="${liyaofei_e(liyaofei_v.name)}运动插画" ${liyaofei_imgHint}></a><div class="liyaofei_card-body"><div class="liyaofei_row"><span class="liyaofei_tag">${liyaofei_e(liyaofei_v.category)}</span><span class="liyaofei_availability ${liyaofei_v.open?"":"liyaofei_is-closed"}">${liyaofei_v.open?"开放预约":"暂时关闭"}</span></div><h3><a href="venue-detail.html?id=${encodeURIComponent(liyaofei_v.id)}">${liyaofei_e(liyaofei_v.name)}</a></h3><p class="liyaofei_card-meta">${liyaofei_icon("pin")}${liyaofei_e(liyaofei_v.location)}</p><div class="liyaofei_card-foot"><span>${liyaofei_e(liyaofei_v.facilities.slice(0,2).join(" · "))}</span><a class="liyaofei_button liyaofei_button-secondary" href="venue-detail.html?id=${encodeURIComponent(liyaofei_v.id)}">查看场馆</a></div></div></article>`;
}export{liyaofei_venueCard};
let liyaofei_toastTimer;
       // 李垚飞 · 24001010723 · 2026-12-05 修改
// 默认封面从旧矢量图映射到无文字的 3D 渲染剧照；管理员后台上传的 /media/... 图片保持原样。
const liyaofei_COVER_RENDERS=Object.freeze({
  'images/track.svg':'images/liyaofei_render_track.webp',
  'images/basketball.svg':'images/liyaofei_render_basketball.webp',
  'images/badminton.svg':'images/liyaofei_render_badminton.webp',
  'images/gym.svg':'images/liyaofei_render_gym.webp',
  'images/running.svg':'images/liyaofei_render_running.webp',
});
function liyaofei_coverSrc(liyaofei_src){
  if(typeof liyaofei_src!=='string')return liyaofei_src;
  const liyaofei_key=liyaofei_src.replace(/^\.\//,'');
  // 默认旧 svg 映射新封面，上传的 /media/venues/... 地址原样返回
  return liyaofei_COVER_RENDERS[liyaofei_key]||liyaofei_src;
}
export{liyaofei_coverSrc};
function liyaofei_toast(liyaofei_message) {
  if (!liyaofei_message) return;
  const liyaofei_el = document.getElementById('liyaofei_toast');
  clearTimeout(liyaofei_toastTimer);
  if (typeof requestAnimationFrame === 'function') {
    if (liyaofei_el) liyaofei_el.hidden = true;
    liyaofei_sonner(liyaofei_message);
    return;
  }
  if (!liyaofei_el) return;
  liyaofei_el.hidden = false;
  liyaofei_el.textContent = liyaofei_message;
  liyaofei_toastTimer = setTimeout(() => { liyaofei_el.hidden = true; }, 4000);
}export{liyaofei_toast};
       const liyaofei_report=(liyaofei_result)=>{
  if (liyaofei_result?.login){location.assign(liyaofei_signInUrl());return;}
  liyaofei_toast(liyaofei_result.message);
  return liyaofei_result.ok;
};export{liyaofei_report};
       async function liyaofei_confirmAction(liyaofei_title,liyaofei_text,liyaofei_action="确认"){
  const liyaofei_d=document.querySelector("#liyaofei_dialog");
  liyaofei_d.querySelector("h2").textContent=liyaofei_title;
  liyaofei_d.querySelector("p").textContent=liyaofei_text;
  liyaofei_d.querySelector('button[value="yes"]').textContent=liyaofei_action;
  liyaofei_d.returnValue="";
  liyaofei_d.showModal();
  return new Promise((liyaofei_resolve)=>
    liyaofei_d.addEventListener("close",()=>liyaofei_resolve(liyaofei_d.returnValue==="yes"),{
      once: true,
    }),
  );
}export{liyaofei_confirmAction};
       const liyaofei_on=(liyaofei_selector,liyaofei_event,liyaofei_fn,liyaofei_root=document)=>{
  liyaofei_root
    .querySelectorAll(liyaofei_selector)
    .forEach((liyaofei_el)=>liyaofei_el.addEventListener(liyaofei_event,liyaofei_fn));
};export{liyaofei_on};
       function liyaofei_chips(liyaofei_values,liyaofei_selected,liyaofei_attribute="category"){
  return `<div class="liyaofei_chips">${liyaofei_values.map((liyaofei_x)=>`<button class="liyaofei_chip" type="button" data-${liyaofei_attribute}="${liyaofei_e(liyaofei_x)}" aria-pressed="${liyaofei_x===liyaofei_selected}">${liyaofei_e(liyaofei_x)}</button>`).join("")}</div>`;
}export{liyaofei_chips};
function liyaofei_storageNotice(liyaofei_store){
  if (liyaofei_store.problem)
    return `<aside class="liyaofei_storage-warning"><strong>本地存储需要处理</strong><p>${liyaofei_e(liyaofei_store.problem)}</p><div class="liyaofei_actions"><button class="liyaofei_button liyaofei_button-secondary" data-storage="temporary">确认使用临时演示</button><button class="liyaofei_button liyaofei_button-ghost" data-storage="reset">恢复初始数据</button></div></aside>`;
  return liyaofei_store.mode==="temporary"
    ? '<aside class="liyaofei_storage-warning">当前是临时演示模式，刷新后修改可能丢失。</aside>'
    : "";
}
// The existing four primary destinations stay in place on both screen sizes.
// This disclosure also works with the atlas header's extra AI action.
function liyaofei_siteNavigation(liyaofei_server) {
  const liyaofei_shell = document.querySelector('.liyaofei_header .liyaofei_shell');
  if (!liyaofei_shell || !liyaofei_server || liyaofei_shell.querySelector('.liyaofei_hub-menu')) return;
  if (!document.querySelector('link[href="css/liyaofei-areas.css"]')) {
    const liyaofei_style = document.createElement('link');
    liyaofei_style.rel = 'stylesheet'; liyaofei_style.href = 'css/liyaofei-areas.css'; document.head.append(liyaofei_style);
    const liyaofei_v8 = document.querySelector('link[href="css/liyaofei_v8.css"]');
    if (liyaofei_v8) document.head.append(liyaofei_v8);
  }
  const liyaofei_menu = document.createElement('details');
  liyaofei_menu.className = 'liyaofei_hub-menu';
  const liyaofei_links = [['venues.html','场馆与区域'],['bookings.html','我的预约'],['partners.html','运动搭子'],['space.html','个人运动空间'],['notices.html','站内消息'],['ai.html','AI 助手']];
  liyaofei_menu.innerHTML = `<summary><span aria-hidden="true">☰</span> 导航</summary><nav aria-label="运动服务">${liyaofei_links.map(([liyaofei_url,liyaofei_name]) => `<a href="${liyaofei_url}"${location.pathname.endsWith('/'+liyaofei_url) ? ' aria-current="page"' : ''}>${liyaofei_name}</a>`).join('')}</nav>`;
  liyaofei_shell.append(liyaofei_menu);
  document.addEventListener('click', liyaofei_ev => { if (!liyaofei_menu.contains(liyaofei_ev.target)) liyaofei_menu.open = false; });
  liyaofei_menu.addEventListener('keydown', liyaofei_ev => { if (liyaofei_ev.key === 'Escape') { liyaofei_menu.open = false; liyaofei_menu.querySelector('summary').focus(); } });
}
       function liyaofei_indicateMode(liyaofei_server){
  liyaofei_siteNavigation(liyaofei_server);
  document.body.dataset.mode = liyaofei_server?'server':'offline';
  const liyaofei_homeMode=document.querySelector('[data-home-mode]');
  const liyaofei_note=liyaofei_homeMode || document.createElement('p');
  liyaofei_note.innerHTML=liyaofei_server
    ? '<span>本机数据库</span> 课程演示，非学校服务'
    : '<span>离线演示</span> 模拟数据，仅保存在当前浏览器';
  if (liyaofei_homeMode) return;
  liyaofei_note.className='liyaofei_mode-strip';
  const liyaofei_previous=document.querySelector('.liyaofei_mode-strip');
  if(liyaofei_previous)liyaofei_previous.replaceWith(liyaofei_note);else document.querySelector('.liyaofei_header').after(liyaofei_note);
}export{liyaofei_indicateMode};
       async function liyaofei_boot(liyaofei_setup){
  const liyaofei_root=document.querySelector('#liyaofei_content');
  liyaofei_root.innerHTML='<div class="liyaofei_loading" role="status">正在加载校园运动数据…</div>';
  try {
    const liyaofei_config=await liyaofei_siteMode();
    liyaofei_indicateMode(Boolean(liyaofei_config));
    let liyaofei_data,liyaofei_store;
    if(liyaofei_config){
      liyaofei_store=await liyaofei_createServerStore(liyaofei_config);liyaofei_data=liyaofei_store.data;
      const liyaofei_page=document.body.dataset.page;
      const liyaofei_adminPage=liyaofei_adminDestination(liyaofei_page+'.html');
      if(!liyaofei_adminPage && liyaofei_store.user?.role==='STUDENT'){
        const liyaofei_badge=document.createElement('a');liyaofei_badge.className='liyaofei_student_badge';liyaofei_badge.href='profile.html';
        liyaofei_badge.textContent=liyaofei_store.user.displayName||'我的账号';liyaofei_badge.title='查看个人中心与退出登录';
        document.querySelector('.liyaofei_hub-menu')?.before(liyaofei_badge);
      }
      if(liyaofei_adminPage&&!liyaofei_store.user){location.replace(liyaofei_signInUrl());return;}
      if(['booking','bookings','settings','notices'].includes(liyaofei_page)&&!liyaofei_store.user){
        liyaofei_root.innerHTML=liyaofei_empty('请登录后继续','登录后可以查看并保存属于你的记录。',liyaofei_signInUrl(),'登录 / 注册');return;
      }
      if(liyaofei_adminPage&&liyaofei_store.user.role!=='ADMIN'){
        liyaofei_root.innerHTML=liyaofei_empty('仅管理员可访问','当前是普通账号，请切换到管理员账号。',liyaofei_signInUrl(),'管理员登录');return;
      }
    }else{
      liyaofei_data=await liyaofei_loadData();let liyaofei_storage;
      try{liyaofei_storage=window.localStorage;}catch{liyaofei_storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};}
      liyaofei_store=liyaofei_createStore({storage:liyaofei_storage,data:liyaofei_data});
    }
    const liyaofei_app={data:liyaofei_data,store:liyaofei_store,root:liyaofei_root,server:Boolean(liyaofei_config),refresh:null,mount(liyaofei_view,liyaofei_bind=()=>{},liyaofei_focusAttrs=[]){
      const liyaofei_draw=()=>{
        // 只跟踪页面指定的控件。异步返回时以当前焦点为准，不能抢走用户已移到别处的焦点。
        const liyaofei_previous=document.activeElement;
        const liyaofei_attr=liyaofei_root.contains(liyaofei_previous) &&
          liyaofei_focusAttrs.find(liyaofei_name=>liyaofei_previous.hasAttribute(liyaofei_name));
        liyaofei_root.innerHTML=(liyaofei_config?'':liyaofei_storageNotice(liyaofei_store))+liyaofei_view();
        if(!liyaofei_config){
          liyaofei_on('[data-storage="temporary"]','click',()=>liyaofei_store.acknowledgeTemporary());
          liyaofei_on('[data-storage="reset"]','click',async()=>{
            if(await liyaofei_confirmAction('恢复演示数据？','这会清除当前浏览器中的预约、报名、收藏和后台修改。'))liyaofei_report(liyaofei_store.reset());
          });
        }
        liyaofei_bind();
        if(liyaofei_attr && document.activeElement===document.body){
          const liyaofei_value=liyaofei_previous.getAttribute(liyaofei_attr);
          const liyaofei_match=Array.from(liyaofei_root.querySelectorAll('['+liyaofei_attr+']'))
            .find(liyaofei_el=>liyaofei_el.getAttribute(liyaofei_attr)===liyaofei_value);
          liyaofei_match?.focus({preventScroll:true});
        }
        liyaofei_initMotion(liyaofei_root);
        liyaofei_refreshReveals(liyaofei_root);
      };
      liyaofei_app.refresh=liyaofei_draw;liyaofei_store.subscribe(liyaofei_draw);liyaofei_draw();
    }};
    await liyaofei_setup(liyaofei_app);
    if(!liyaofei_config)window.addEventListener('storage',liyaofei_evt=>{
      if(liyaofei_evt.key==='liyaofei_campus-sports:v1')liyaofei_toast('另一个标签页修改了演示数据，请刷新后继续操作');
    });
  }catch(liyaofei_error){
    liyaofei_root.innerHTML=`<section class="liyaofei_empty liyaofei_error">${liyaofei_icon("info")}<h1>数据暂时无法加载</h1><p>${liyaofei_e(liyaofei_error.message)}</p><button class="liyaofei_button" id="liyaofei_retry">重新加载</button></section>`;
    document.querySelector('#liyaofei_retry').onclick=()=>liyaofei_boot(liyaofei_setup);
  }
}export{liyaofei_boot};
       const liyaofei_bookingLabels={
  upcoming: "待使用",
  completed: "已结束",
  cancelled: "已取消",
};export{liyaofei_bookingLabels};
export { liyaofei_businessDate,liyaofei_bookingStatus};
