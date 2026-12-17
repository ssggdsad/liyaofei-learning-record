// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-01 整理
import { liyaofei_coverSrc } from "../ui.js";
import {
  liyaofei_boot,
  liyaofei_back,
  liyaofei_icon,
  liyaofei_dateLabel,
  liyaofei_banner,
  liyaofei_e,
  liyaofei_on,
  liyaofei_report,
  liyaofei_confirmAction,
  liyaofei_empty,
} from "../ui.js";
import { liyaofei_signInUrl}from"../server.js";
import { liyaofei_activityState, liyaofei_activityPlaces } from "../domain.js";
liyaofei_boot(async(liyaofei_app)=>{
  const liyaofei_id=new URLSearchParams(location.search).get("id");
  const liyaofei_found= !liyaofei_app.server||(await liyaofei_app.store.liyaofeiLoadDetail("activities",liyaofei_id));
  let liyaofei_timer;
  const liyaofei_getActivity=()=>liyaofei_app.store.dataset.activities.items.find(liyaofei_a=>liyaofei_a.id===liyaofei_id);
  window.addEventListener('pagehide',()=>clearTimeout(liyaofei_timer));
  window.addEventListener('pageshow',liyaofei_event=>{ if(liyaofei_event.persisted)liyaofei_app.refresh(); });
  liyaofei_app.mount(
    () => {
      clearTimeout(liyaofei_timer);
      const liyaofei_a=liyaofei_getActivity();
      if (!liyaofei_found|| !liyaofei_a)return liyaofei_empty("活动不存在","活动链接可能无效，请返回活动列表。");
      const liyaofei_s=liyaofei_app.store.state;
      const liyaofei_state=liyaofei_activityState(liyaofei_a,liyaofei_s);
      const liyaofei_places=liyaofei_activityPlaces(liyaofei_a);
      const liyaofei_favorite=liyaofei_s.favoriteActivityIds.includes(liyaofei_id);
      const liyaofei_boundary=[liyaofei_state.start,liyaofei_state.end].find(liyaofei_time=>liyaofei_time>Date.now());
      if (liyaofei_boundary) liyaofei_timer=setTimeout(()=>liyaofei_app.refresh(),Math.min(2147483647,liyaofei_boundary-Date.now()+50));
      const liyaofei_actionLabel=liyaofei_state.canLeave?'取消报名':liyaofei_state.canJoin?'立即报名':liyaofei_state.label;
      return `${liyaofei_back("activities.html","全部活动")}<div class="liyaofei_detail-grid liyaofei_activity-detail"><div><img class="liyaofei_detail-cover" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_a.image))}" alt="${liyaofei_e(liyaofei_a.category)}原创运动插画"><div class="liyaofei_detail-content">${liyaofei_a.kind==="competition"?`<section aria-label="比赛结果"><h2>比赛结果</h2><p>${liyaofei_a.resultText?liyaofei_e(liyaofei_a.resultText).split("\n").join("<br>"):"结果尚未公布"}</p></section>`:""}<h2>活动介绍</h2><p>${liyaofei_e(liyaofei_a.description)}</p><h2>参加前，请看这里</h2><ul>${liyaofei_a.rules.map((liyaofei_rule)=>`<li>${liyaofei_e(liyaofei_rule)}</li>`).join("")}</ul></div></div><section class="liyaofei_detail-copy"><div class="liyaofei_row"><span class="liyaofei_tag">${liyaofei_e(liyaofei_a.category)}</span><span class="liyaofei_demo-pill">${liyaofei_a.kind==="competition"?"校园比赛":liyaofei_app.server?"校园活动":"离线演示"}</span></div><h1>${liyaofei_e(liyaofei_a.title)}</h1><p class="liyaofei_muted liyaofei_detail-content">${liyaofei_state.label}${liyaofei_state.joined&&!liyaofei_state.canLeave?' · 已报名':''}</p>
        <dl class="liyaofei_detail-meta">
          <div><dt>活动日期</dt><dd>${liyaofei_e(liyaofei_dateLabel(liyaofei_state.date))}</dd></div>
          <div><dt>活动时间</dt><dd>${liyaofei_e(liyaofei_a.startTime)}–${liyaofei_e(liyaofei_a.endTime)}</dd></div>
          <div><dt>集合地点</dt><dd>${liyaofei_e(liyaofei_places.meeting)}</dd></div>
          ${liyaofei_places.area?`<div><dt>活动场地</dt><dd>${liyaofei_e(liyaofei_places.area)}</dd></div>`:''}
          <div><dt>报名名额</dt><dd>${liyaofei_state.enrolled} / ${liyaofei_a.capacity} 人${liyaofei_a.sampleEnrolled?`（含 ${liyaofei_a.sampleEnrolled} 个课程示例名额）`:""}</dd></div>
        </dl>
        ${liyaofei_banner(liyaofei_state.message)}
        <div class="liyaofei_actions liyaofei_action-primary">${liyaofei_app.server&&!liyaofei_app.store.user?
          `<a class="liyaofei_button" href="${liyaofei_e(liyaofei_signInUrl())}">${liyaofei_state.canJoin?'登录后报名或收藏':'登录后收藏'}</a>`:
          `<button class="liyaofei_button liyaofei_button-ghost" id="liyaofei_favorite" aria-pressed="${liyaofei_favorite}">${liyaofei_icon('heart')}${liyaofei_favorite?'已收藏':'收藏'}</button>
           <button class="liyaofei_button" id="liyaofei_signup" ${liyaofei_state.canJoin||liyaofei_state.canLeave?'':'disabled'}>${liyaofei_e(liyaofei_actionLabel)}${liyaofei_state.canLeave?liyaofei_icon('back'):liyaofei_state.canJoin?liyaofei_icon('arrow'):''}</button>`}</div>
        <p class="liyaofei_notice">${liyaofei_app.server?"报名和普通场地预约分别计数。":"报名仅保存到当前浏览器，不代表向学校或活动组织者提交。"}</p>${liyaofei_app.store.user?.role==="ADMIN"?`<a class="liyaofei_button liyaofei_button-ghost" href="events-admin.html?id=${encodeURIComponent(liyaofei_id)}">管理本场活动</a>`:""}</section></div>`;
    },
    () => {
      liyaofei_on("#liyaofei_favorite","click",async()=>liyaofei_report(await liyaofei_app.store.toggleFavorite(liyaofei_id)));
      liyaofei_on("#liyaofei_signup","click",async()=>{
        if (
          liyaofei_app.store.state.signedUpActivityIds.includes(liyaofei_id)&&
          !(await liyaofei_confirmAction(
            "取消活动报名？",
            "《"+liyaofei_getActivity().title+"》将释放你的报名名额。活动仍开放且有余位时可以重新报名。",
            "确认退报",
          ))
        )
          return;
        const liyaofei_latest=liyaofei_getActivity();
        if(!liyaofei_latest)return liyaofei_app.refresh();
        const liyaofei_state=liyaofei_activityState(liyaofei_latest,liyaofei_app.store.state);
        if(!liyaofei_state.canJoin&&!liyaofei_state.canLeave)return liyaofei_app.refresh();
        liyaofei_report(await liyaofei_app.store.toggleSignup(liyaofei_id));
      });
    },
  );
});
