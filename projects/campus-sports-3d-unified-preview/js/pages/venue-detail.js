// 李垚飞 · 24001010723 · 2026-12-01 整理
import { boot, back, icon, dateLabel, banner, e, on, empty } from "../ui.js";
import { businessDate, addDays, validateBooking } from "../domain.js";
boot(async (app) => {
  const id = new URLSearchParams(location.search).get("id");
  const liyaofeiFound = !app.server || await app.store.liyaofeiLoadDetail("venues",id);
  let date = businessDate(),
    slotId = "";
  app.mount(
    () => {
      const v = app.store.dataset.venues.items.find((x) => x.id === id);
      if (!liyaofeiFound || !v)
        return empty(
          "场馆不存在",
          "请从场馆列表重新选择。",
          "venues.html",
          "查看场馆",
        );
      const s = app.store.state,
        today = businessDate();
      const check = (slot) =>
        validateBooking({
          venue: v,
          date,
          slotId: slot,
          bookings: s.bookings,
          occupancy: app.data.seedBookings.slotOccupancy,
          baseDate: s.demoBaseDate,
        });
      const selected = v.slots.find((x) => x.id === slotId),
        ready = selected && check(slotId).ok;
      return `${back("venues.html", "全部场馆")}<div class="li-detail-grid li-venue-detail"><div><img class="li-detail-cover" src="${e(v.image)}" alt="${e(v.name)}原创插画"><div class="li-detail-content"><h2>场馆概况</h2><p>${e(v.description)}</p><h2>场馆设施</h2><div class="li-chips">${v.facilities.map((x) => `<span class="li-tag">${e(x)}</span>`).join("")}</div><h2>使用须知</h2><ul>${v.rules.map((x) => `<li>${e(x)}</li>`).join("")}</ul></div></div><section class="li-detail-copy"><span class="li-tag ${v.open ? "" : "li-tag-grey"}">${v.open ? "开放预约" : "暂时关闭"}</span><h1>${e(v.name)}</h1><p class="li-card-meta">${icon("pin")}${e(v.location)}</p><h2 class="li-section-heading">选择日期</h2><div class="li-date-grid" aria-label="预约日期">${Array.from(
        { length: 7 },
        (_, i) => {
          const d = addDays(today, i);
          return `<button class="li-date" data-date="${d}" aria-pressed="${d === date}"><span>${i === 0 ? "今天" : i === 1 ? "明天" : new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: "Asia/Shanghai" }).format(new Date(d + "T12:00:00+08:00"))}</span><strong>${Number(d.slice(-2))}</strong><span>${Number(d.slice(5, 7))}月</span></button>`;
        },
      ).join(
        "",
      )}</div><h2 class="li-section-heading">选择时段</h2><div class="li-slots">${v.slots
        .map((slot) => {
          const r = check(slot.id);
          return `<button class="li-slot" data-slot="${e(slot.id)}" aria-pressed="${slot.id === slotId}" ${r.ok ? "" : "disabled"}><strong>${e(slot.start)}–${e(slot.end)}</strong><small>${r.ok ? `${slot.capacity} 人容量 · 可预约` : e(r.message)}</small></button>`;
        })
        .join(
          "",
        )}</div>${banner(!v.open ? "场馆暂时关闭，已停止新预约。" : ready ? `已选 ${dateLabel(date)} ${selected.start}–${selected.end}` : "选择一个可用时段，开始你的运动计划。")}<a class="li-button li-button-wide" ${ready ? `href="booking.html?venueId=${encodeURIComponent(id)}&amp;date=${date}&amp;slotId=${encodeURIComponent(slotId)}"` : 'aria-disabled="true" tabindex="-1"'}>确认选择${icon("arrow")}</a><p class="li-notice">未来 7 天可选；已满、过期或与你其他预约冲突的时段不可选择。${app.server ? "名额按本机数据库记录计算，以提交结果为准。" : "名额为本地模拟数据。"}</p></section></div>`;
    },
    () => {
      on("[data-date]", "click", (ev) => {
        date = ev.currentTarget.dataset.date;
        slotId = "";
        app.refresh();
      });
      on("[data-slot]", "click", (ev) => {
        slotId = ev.currentTarget.dataset.slot;
        app.refresh();
      });
    },
  );
});
