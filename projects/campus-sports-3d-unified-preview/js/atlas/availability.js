// 李垚飞 · 24001010723 · 2026-12-01 整理
import { businessDate, addDays, validateBooking } from "../domain.js";

export const lyf_days = (now = new Date()) =>
  Array.from({ length: 7 }, (_, index) => addDays(businessDate(now), index));

export function lyf_slotRows(venue, date, state, occupancy, now = new Date()) {
  return venue.slots.map((slot) => {
    const result = validateBooking({
      venue, date, slotId: slot.id, bookings: state.bookings,
      occupancy, baseDate: state.demoBaseDate, now,
    });
    const message = result.message || "";
    return { ...slot, ok: result.ok, message, status: result.ok ? "可预约" :
      !venue.open ? "关闭" : /过期/.test(message) ? "过期" :
      /已满/.test(message) ? "已满" : /已有预约/.test(message) ? "时间冲突" : "不可约" };
  });
}

export function lyf_createSelection(venues, date) {
  return {
    venueId: venues.find((venue) => venue.open)?.id || venues[0]?.id || "",
    date, slotId: "",
    setVenue(id) {
      if (!venues.some((venue) => venue.id === id)) return false;
      if (id !== this.venueId) { this.venueId = id; this.slotId = ""; }
      return true;
    },
    setDate(next) { if (next !== this.date) { this.date = next; this.slotId = ""; } },
    setSlot(id) { this.slotId = id; },
  };
}

export function lyf_bookingHref(venue, date, slot) {
  return slot?.ok ? "booking.html?" + new URLSearchParams({venueId: venue.id, date, slotId: slot.id}) : null;
}
