// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  heading,
  back,
  icon,
  dateLabel,
  banner,
  e,
  on,
  report,
  empty,
} from "../ui.js";
import { validateBooking } from "../domain.js";
boot((app) => {
  const q = new URLSearchParams(location.search),
    venueId = q.get("venueId"),
    date = q.get("date"),
    slotId = q.get("slotId");
  let submitting = false,
    receipt = null;
  app.mount(
    () => {
      const v = app.store.dataset.venues.items.find((x) => x.id === venueId),
        slot = v?.slots.find((x) => x.id === slotId);
      if (!v || !slot)
        return empty(
          "预约信息不完整",
          "请先选择场馆、日期和时段。",
          "venues.html",
          "选择场馆",
        );
      if (receipt)
        return `<div class="li-confirm-layout">${heading("临时预约已生成", "此结果只保留在本页内存，没有写入浏览器存储。")}<section class="li-card li-form-card"><span class="li-tag">本页临时演示</span><h2>${e(v.name)}</h2><p>${e(receipt.date)} · ${e(receipt.start)}–${e(receipt.end)}</p><p class="li-note">临时编号 ${e(receipt.id)}</p>${banner("刷新或离开此页后，此预约将丢失。为保留刚生成的结果，页面没有自动跳转；这不是已保存的预约或真实入场凭证。")}<a href="settings.html" class="li-button li-button-secondary">离开本页并处理存储</a></section></div>`;
      const s = app.store.state,
        r = validateBooking({
          venue: v,
          date,
          slotId,
          bookings: s.bookings,
          occupancy: app.data.seedBookings.slotOccupancy,
          baseDate: s.demoBaseDate,
        });
      return `<div class="li-confirm-layout">${back("venue-detail.html?id=" + encodeURIComponent(venueId), "返回选择时段")}${heading("核对预约", "确认场馆和时段后提交。")}<section class="li-card"><div class="li-card-body"><div class="li-booking-summary"><img src="${e(v.image)}" alt="${e(v.name)}插画"><div><span class="li-tag">场馆预约</span><h2>${e(v.name)}</h2><p class="li-card-meta">${icon("pin")}${e(v.location)}</p></div></div><dl class="li-detail-meta"><div><dt>预约日期</dt><dd>${e(date)} · ${e(dateLabel(date))}</dd></div><div><dt>预约时段</dt><dd>${e(slot.start)}–${e(slot.end)}</dd></div><div><dt>预约同学</dt><dd>${e(s.profile.displayName)}</dd></div><div><dt>费用</dt><dd>免费 · 课程演示</dd></div></dl>${banner(r.ok ? "时段当前可用，提交时会再次检查。" : r.message)}<form id="li-booking-form"><label class="li-check"><input type="checkbox" name="agreed" required ${r.ok ? "" : "disabled"}><span>我已阅读场馆规则，知晓这只是本地预约演示。</span></label><p class="li-form-error" id="li-booking-error" role="alert"></p><button class="li-button li-button-wide" type="submit" ${r.ok ? "" : "disabled"}>确认预约${icon("check")}</button></form><p class="li-notice">不收取费用，不向学校发送请求，不生成真实入场凭证。请勿填写手机号等额外个人信息。</p></div></section></div>`;
    },
    () =>
      on("#li-booking-form", "submit", async (ev) => {
        ev.preventDefault();
        if (submitting) return;
        submitting = true;
        const submit = ev.currentTarget.querySelector('[type="submit"]');
        submit.disabled = true;
        const result = await app.store.book({ venueId, date, slotId });
        if (result.ok) {
          report(result);
          const booked = result.record ?? app.store.state.bookings.at(-1);
          if (app.store.mode === "temporary") {
            receipt = booked;
            app.refresh();
          } else
            location.assign(
              "bookings.html?created=" + encodeURIComponent(booked.id),
            );
        } else {
          const el = document.querySelector("#li-booking-error");
          if (el) el.textContent = result.message;
          report(result);
          submitting = false; submit.disabled = false;
        }
      }),
  );
});
