// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  back,
  icon,
  dateLabel,
  banner,
  e,
  on,
  report,
  confirmAction,
  empty,
} from "../ui.js";
import { signInUrl } from "../server.js";
import { activityDate, validateActivity } from "../domain.js";
boot(async (app) => {
  const id = new URLSearchParams(location.search).get("id");
  const liyaofeiFound = !app.server || await app.store.liyaofeiLoadDetail("activities",id);
  app.mount(
    () => {
      const a = app.store.dataset.activities.items.find((a) => a.id === id);
      if (!liyaofeiFound || !a) return empty("活动不存在", "活动链接可能无效，请返回活动列表。");
      const s = app.store.state,
        joined = s.signedUpActivityIds.includes(id),
        favorite = s.favoriteActivityIds.includes(id),
        eligible = validateActivity(a, s);
      return `${back("activities.html", "全部活动")}<div class="li-detail-grid li-activity-detail"><div><img class="li-detail-cover" src="${e(a.image)}" alt="${e(a.category)}原创运动插画"><div class="li-detail-content"><h2>活动介绍</h2><p>${e(a.description)}</p><h2>参加前，请看这里</h2><ul>${a.rules.map((rule) => `<li>${e(rule)}</li>`).join("")}</ul></div></div><section class="li-detail-copy"><div class="li-row"><span class="li-tag">${e(a.category)}</span><span class="li-demo-pill">校园活动 · 演示</span></div><h1>${e(a.title)}</h1><p class="li-muted li-detail-content">查看集合地点和开场时间，报名后可在“我的”查看。</p><dl class="li-detail-meta"><div><dt>活动日期</dt><dd>${e(dateLabel(activityDate(a, s.demoBaseDate)))}</dd></div><div><dt>活动时间</dt><dd>${e(a.startTime)}–${e(a.endTime)}</dd></div><div><dt>集合地点</dt><dd>${e(a.location)}</dd></div><div><dt>报名名额</dt><dd>${a.enrolled + (joined ? 1 : 0)} / ${a.capacity} 人</dd></div></dl>${banner(joined ? "你已报名。请按时参加，临时有事记得取消。" : eligible.ok ? "活动免费参加，报名后可在“我的”中查看。" : eligible.message)}<div class="li-actions">${app.server && !app.store.user ? `<a class="li-button" href="${e(signInUrl())}">登录后报名或收藏</a>` : `<button class="li-button li-button-ghost" id="li-favorite" aria-pressed="${favorite}">${icon("heart")}${favorite ? "已收藏" : "收藏"}</button><button class="li-button" id="li-signup" ${!joined && !eligible.ok ? "disabled" : ""}>${joined ? "取消报名" : eligible.ok ? "立即报名" : e(eligible.message)}${icon(joined ? "back" : "arrow")}</button>`}</div><p class="li-notice">${app.server ? "样例活动和报名保存在本机数据库；不向学校提交。" : "报名仅保存到当前浏览器，不代表向学校或活动组织者提交。"}</p></section></div>`;
    },
    () => {
      on("#li-favorite", "click", async () => report(await app.store.toggleFavorite(id)));
      on("#li-signup", "click", async () => {
        if (
          app.store.state.signedUpActivityIds.includes(id) &&
          !(await confirmAction(
            "取消活动报名？",
            "取消后将释放本地演示名额，可在活动开放时重新报名。",
          ))
        )
          return;
        report(await app.store.toggleSignup(id));
      });
    },
  );
});
