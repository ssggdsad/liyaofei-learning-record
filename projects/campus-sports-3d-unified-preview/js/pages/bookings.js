// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  heading,
  icon,
  dateLabel,
  banner,
  e,
  on,
  report,
  confirmAction,
  empty,
  chips,
  bookingLabels,
  bookingStatus,
} from "../ui.js";
import { parseBusinessTime } from "../domain.js";
boot((app) => {
  let filter = "全部";
  const labels = {
    全部: "all",
    待使用: "upcoming",
    已结束: "completed",
    已取消: "cancelled",
  };
  app.mount(
    () => {
      const s = app.store.state,
        venues = app.store.dataset.venues.items,
        records = (app.server ? [...s.bookings] : [...s.bookings].reverse())
          .filter(
            (b) => filter === "全部" || bookingStatus(b) === labels[filter],
          );
      return `${heading("我的预约", "查看待使用、已结束和已取消的记录。")}${app.store.mode !== "temporary" && s.bookings.some((b) => b.id === new URLSearchParams(location.search).get("created")) ? banner(app.server ? "预约已保存到本机数据库。这是课程记录，不是真实入场凭证。" : "预约已保存到当前浏览器。这里是演示记录，不是真实入场凭证。") : ""}${chips(Object.keys(labels), filter, "filter")}<div class="li-stack li-favorite-grid">${
        records.length
          ? records
              .map((b) => {
                const v = venues.find((x) => x.id === b.venueId),
                  status = bookingStatus(b), canCancel = status === "upcoming" && (!app.server || parseBusinessTime(b.date,b.start)>new Date());
                return `<article class="li-card li-booking-card"><div class="li-card-body"><div class="li-row"><span class="li-tag ${status === "upcoming" ? "" : "li-tag-grey"}">${bookingLabels[status]}</span><span class="li-note">${app.server ? "数据库记录" : "本地演示记录"}</span></div><h2>${e(b.venueName ?? v?.name ?? "场馆不可用")}</h2><p class="li-card-meta">${icon("clock")}${e(b.date)} · ${e(b.start)}–${e(b.end)}</p><p class="li-card-meta">${icon("pin")}${e(v?.location ?? "")}</p><div class="li-card-foot"><span>编号 ${e(b.id.slice(0, 8))}</span>${canCancel ? `<button class="li-button li-button-ghost" data-cancel="${e(b.id)}">取消预约</button>` : `<a href="venues.html" class="li-button li-button-secondary">再约一次</a>`}</div></div></article>`;
              })
              .join("")
          : empty(
              "这里还没有预约",
              filter === "全部"
                ? "挑一个喜欢的场馆，给运动留点时间。"
                : "这个分类下暂无记录。",
              "venues.html",
              "去预约场馆",
            )
      }</div><p class="li-notice">预约按结束时间归入“已结束”；取消后释放本地名额。演示不提供扫码核销或真实场馆服务。</p>`;
    },
    () =>
      on("[data-cancel]", "click", async (ev) => {
        const id = ev.currentTarget.dataset.cancel;
        if (
          await confirmAction(
            "取消这次预约？",
            "取消后释放本地演示名额，已取消的记录会保留。",
          )
        )
          report(await app.store.cancelBooking(id));
      }),
  );
  app.root.addEventListener("click", (ev) => {
    const button = ev.target.closest("[data-filter]");
    if (button) {
      filter = button.dataset.filter;
      app.refresh();
    }
  });
});
