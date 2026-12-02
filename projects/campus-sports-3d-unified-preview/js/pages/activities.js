// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  heading,
  icon,
  chips,
  activityCard,
  empty,
  on,
  e,
} from "../ui.js";
import { CATEGORIES, filterActivities, validateActivity } from "../domain.js";
boot((app) => {
  let query = "",
    category = new URLSearchParams(location.search).get("category") ?? "全部";
  if (!CATEGORIES.includes(category)) category = "全部";
  const results = () => {
    const list = filterActivities(
      app.store.dataset.activities.items,
      query,
      category,
    );
    const feature = !query.trim() && category === '全部' ? list.find(a => validateActivity(a, app.store.state).ok) : undefined;
    const order = feature ? [feature, ...list.filter(a => a.id !== feature.id)] : list;
    return `<p class="li-results-count">${list.length} 场活动</p>${list.length ? `<div class="li-grid li-activity-grid${feature ? " li-featured" : ""}">${order.map((a) => activityCard(a, app.store)).join("")}</div>` : empty("暂时没有找到活动", "试试其他关键词或运动分类。") }`;
  };
  app.mount(
    () =>
      `<section class="li-activity-intro">${heading("校园运动活动", "看看校园里有哪些运动活动，找到合适的时间和搭档。")}${icon("run")}</section><div class="li-toolbar"><label class="li-search">${icon("search")}<input class="li-input" id="li-search" type="search" placeholder="搜索活动、地点或运动" aria-label="搜索活动" value="${e(query)}"></label>${chips(["全部", ...CATEGORIES], category)}</div><section id="li-results" aria-live="polite">${results()}</section>`,
    () => {
      on("#li-search", "input", (ev) => {
        query = ev.target.value;
        document.querySelector("#li-results").innerHTML = results();
      });
      on("[data-category]", "click", (ev) => {
        category = ev.currentTarget.dataset.category;
        app.refresh();
      });
    },
  );
});
