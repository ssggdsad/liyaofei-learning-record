// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  heading,
  back,
  banner,
  e,
  on,
  report,
  icon,
  confirmAction,
} from "../ui.js";
boot(async (app) => {
  if(app.server){ await (await import("./manage.js")).mountManage(app);return; }
  let editing = null;
  app.mount(
    () => {
      const d = app.store.dataset,
        s = app.store.state;
      return `${back("profile.html", "返回我的")}${heading("场馆与活动管理", "管理活动内容和场馆开放状态。", "管理演示")}${banner("仅供课程展示：无登录鉴权，任何访问者均能操作。所有修改只影响当前浏览器；不得当作真实学校管理系统部署。")}<div class="li-stats li-admin-stats"><div class="li-stat"><strong>${d.activities.items.length}</strong><span>活动总数</span></div><div class="li-stat"><strong>${d.venues.items.filter((x) => x.open).length}</strong><span>开放场馆</span></div><div class="li-stat"><strong>${s.bookings.length}</strong><span>本地预约记录</span></div></div><div class="li-admin-grid"><section class="li-card"><div class="li-card-body"><h2>活动管理</h2><p class="li-note">编辑标题、地点、名额、时段和开放状态</p></div>${d.activities.items.map((a) => `<article class="li-admin-item"><div class="li-row"><div><span class="li-tag ${a.status === "open" ? "" : "li-tag-grey"}">${a.status === "open" ? "开放报名" : "已关闭"}</span><h3>${e(a.title)}</h3><p>${e(a.category)} · ${a.enrolled + (s.signedUpActivityIds.includes(a.id) ? 1 : 0)} / ${a.capacity} 人</p></div><button class="li-button li-button-secondary" data-edit="${e(a.id)}">${editing === a.id ? "收起" : "编辑"}</button></div>${editing === a.id ? `<form class="li-admin-editor" data-editor="${e(a.id)}"><label class="li-field">活动标题<input class="li-input" name="title" maxlength="40" value="${e(a.title)}" required></label><label class="li-field">集合地点<input class="li-input" name="location" maxlength="80" value="${e(a.location)}" required></label><div class="li-split"><label class="li-field">名额<input class="li-input" type="number" name="capacity" min="${a.enrolled + (s.signedUpActivityIds.includes(a.id) ? 1 : 0)}" max="999" value="${a.capacity}" required></label><label class="li-field">开放状态<select class="li-input" name="status"><option value="open" ${a.status === "open" ? "selected" : ""}>开放报名</option><option value="closed" ${a.status === "closed" ? "selected" : ""}>关闭报名</option></select></label></div><div class="li-split"><label class="li-field">开始时间<input class="li-input" type="time" name="startTime" value="${e(a.startTime)}" required></label><label class="li-field">结束时间<input class="li-input" type="time" name="endTime" value="${e(a.endTime)}" required></label></div><p class="li-form-error" data-editor-error role="alert"></p><button class="li-button" type="submit">${icon("check")}保存活动</button></form>` : ""}</article>`).join("")}</section><section class="li-card"><div class="li-card-body"><h2>场馆开放状态</h2><p class="li-note">关闭后停止新预约，不删除已有记录</p></div>${d.venues.items.map((v) => `<article class="li-admin-item"><h3>${e(v.name)}</h3><p>${v.open ? "当前开放预约" : "当前已关闭"}</p><button class="li-button ${v.open ? "li-button-ghost" : "li-button-secondary"} li-favorite-grid" data-venue="${e(v.id)}" data-open="${!v.open}">${v.open ? "关闭场馆" : "开放场馆"}</button></article>`).join("")}</section></div>`;
    },
    () => {
      on("[data-edit]", "click", (ev) => {
        editing =
          editing === ev.currentTarget.dataset.edit
            ? null
            : ev.currentTarget.dataset.edit;
        app.refresh();
      });
      on("[data-editor]", "submit", (ev) => {
        ev.preventDefault();
        const f = Object.fromEntries(new FormData(ev.currentTarget));
        const r = app.store.saveActivity(ev.currentTarget.dataset.editor, f);
        if (!r.ok)
          ev.currentTarget.querySelector("[data-editor-error]").textContent =
            r.message;
        report(r);
      });
      on("[data-venue]", "click", async (ev) => {
        const { venue, open } = ev.currentTarget.dataset;
        if (
          open === "false" &&
          !(await confirmAction(
            "暂时关闭场馆？",
            "新的预约会停止，已存在的记录不会删除。",
          ))
        )
          return;
        report(app.store.setVenueOpen(venue, open === "true"));
      });
    },
  );
});
