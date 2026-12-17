// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_mountAdminShell } from "./liyaofei_admin_shell.js";
import {
  liyaofei_boot,
  liyaofei_heading,
  liyaofei_back,
  liyaofei_banner,
  liyaofei_e,
  liyaofei_on,
  liyaofei_report,
  liyaofei_icon,
  liyaofei_confirmAction,
} from "../ui.js";
liyaofei_boot(async(liyaofei_app)=>{
  if (liyaofei_app.server) {
    liyaofei_mountAdminShell(liyaofei_app.store.user);
    await (await import('./manage.js')).liyaofei_mountManage(liyaofei_app);
    return;
  }
  let liyaofei_editing=null;
  liyaofei_app.mount(
    () => {
      const liyaofei_d=liyaofei_app.store.dataset,
        liyaofei_s=liyaofei_app.store.state;
      return `${liyaofei_back("profile.html","返回我的")}${liyaofei_heading("场馆与活动管理","管理活动内容和场馆开放状态。","管理演示")}${liyaofei_banner("仅供课程展示：无登录鉴权，任何访问者均能操作。所有修改只影响当前浏览器；不得当作真实学校管理系统部署。")}<div class="liyaofei_stats liyaofei_admin-stats"><div class="liyaofei_stat"><strong>${liyaofei_d.activities.items.length}</strong><span>活动总数</span></div><div class="liyaofei_stat"><strong>${liyaofei_d.venues.items.filter((liyaofei_x)=>liyaofei_x.open).length}</strong><span>开放场馆</span></div><div class="liyaofei_stat"><strong>${liyaofei_s.bookings.length}</strong><span>本地预约记录</span></div></div><div class="liyaofei_admin-grid"><section class="liyaofei_card"><div class="liyaofei_card-body"><h2>活动管理</h2><p class="liyaofei_note">编辑标题、地点、名额、时段和开放状态</p></div>${liyaofei_d.activities.items.map((liyaofei_a)=>`<article class="liyaofei_admin-item"><div class="liyaofei_row"><div><span class="liyaofei_tag ${liyaofei_a.status==="open"?"":"liyaofei_tag-grey"}">${liyaofei_a.status==="open"?"开放报名":"已关闭"}</span><h3>${liyaofei_e(liyaofei_a.title)}</h3><p>${liyaofei_e(liyaofei_a.category)} · ${liyaofei_a.enrolled+(liyaofei_s.signedUpActivityIds.includes(liyaofei_a.id)?1:0)} / ${liyaofei_a.capacity} 人</p></div><button class="liyaofei_button liyaofei_button-secondary" data-edit="${liyaofei_e(liyaofei_a.id)}">${liyaofei_editing===liyaofei_a.id?"收起":"编辑"}</button></div>${liyaofei_editing===liyaofei_a.id?`<form class="liyaofei_admin-editor" data-editor="${liyaofei_e(liyaofei_a.id)}"><label class="liyaofei_field">活动标题<input class="liyaofei_input" name="title" maxlength="40" value="${liyaofei_e(liyaofei_a.title)}" required></label><label class="liyaofei_field">集合地点<input class="liyaofei_input" name="location" maxlength="80" value="${liyaofei_e(liyaofei_a.location)}" required></label><div class="liyaofei_split"><label class="liyaofei_field">名额<input class="liyaofei_input" type="number" name="capacity" min="${liyaofei_a.enrolled+(liyaofei_s.signedUpActivityIds.includes(liyaofei_a.id)?1:0)}" max="999" value="${liyaofei_a.capacity}" required></label><label class="liyaofei_field">开放状态<select class="liyaofei_input" name="status"><option value="open" ${liyaofei_a.status==="open"?"selected":""}>开放报名</option><option value="closed" ${liyaofei_a.status==="closed"?"selected":""}>关闭报名</option></select></label></div><div class="liyaofei_split"><label class="liyaofei_field">开始时间<input class="liyaofei_input" type="time" name="startTime" value="${liyaofei_e(liyaofei_a.startTime)}" required></label><label class="liyaofei_field">结束时间<input class="liyaofei_input" type="time" name="endTime" value="${liyaofei_e(liyaofei_a.endTime)}" required></label></div><p class="liyaofei_form-error" data-editor-error role="alert"></p><button class="liyaofei_button" type="submit">${liyaofei_icon("check")}保存活动</button></form>`:""}</article>`).join("")}</section><section class="liyaofei_card"><div class="liyaofei_card-body"><h2>场馆开放状态</h2><p class="liyaofei_note">关闭后停止新预约，不删除已有记录</p></div>${liyaofei_d.venues.items.map((liyaofei_v)=>`<article class="liyaofei_admin-item"><h3>${liyaofei_e(liyaofei_v.name)}</h3><p>${liyaofei_v.open?"当前开放预约":"当前已关闭"}</p><button class="liyaofei_button ${liyaofei_v.open?"liyaofei_button-ghost":"liyaofei_button-secondary"} liyaofei_favorite-grid" data-venue="${liyaofei_e(liyaofei_v.id)}" data-open="${!liyaofei_v.open}">${liyaofei_v.open?"关闭场馆":"开放场馆"}</button></article>`).join("")}</section></div>`;
    },
    () => {
      liyaofei_on("[data-edit]","click",(liyaofei_ev)=>{
        liyaofei_editing=
          liyaofei_editing===liyaofei_ev.currentTarget.dataset.edit
            ? null
            : liyaofei_ev.currentTarget.dataset.edit;
        liyaofei_app.refresh();
      });
      liyaofei_on("[data-editor]","submit",(liyaofei_ev)=>{
        liyaofei_ev.preventDefault();
        const liyaofei_f=Object.fromEntries(new FormData(liyaofei_ev.currentTarget));
        const liyaofei_r=liyaofei_app.store.saveActivity(liyaofei_ev.currentTarget.dataset.editor,liyaofei_f);
        if (!liyaofei_r.ok)
          liyaofei_ev.currentTarget.querySelector("[data-editor-error]").textContent=
            liyaofei_r.message;
        liyaofei_report(liyaofei_r);
      });
      liyaofei_on("[data-venue]","click",async(liyaofei_ev)=>{
        const { venue:liyaofei_venue,open:liyaofei_open}=liyaofei_ev.currentTarget.dataset;
        if (
          liyaofei_open==="false"&&
          !(await liyaofei_confirmAction(
            "暂时关闭场馆？",
            "新的预约会停止，已存在的记录不会删除。",
          ))
        )
          return;
        liyaofei_report(liyaofei_app.store.setVenueOpen(liyaofei_venue,liyaofei_open==="true"));
      });
    },
  );
});
