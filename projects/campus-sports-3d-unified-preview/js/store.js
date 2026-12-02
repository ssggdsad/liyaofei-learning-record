// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  businessDate,
  parseBusinessTime,
  validateProfile,
  validateActivity,
  validateBooking,
  bookingStatus,
} from "./domain.js";
import { validateData, hasObjectShape, validProfileData, validBookingRecord } from "./api.js";
export const STORAGE_KEY = "li-campus-sports:v1";
const copy = (value) => JSON.parse(JSON.stringify(value));
export function createStore({ storage, now = () => new Date(), data }) {
  validateData(data);
  const fresh = () => ({
    schemaVersion: 1,
    demoBaseDate: businessDate(now()),
    profile: copy(data.profile),
    signedUpActivityIds: [],
    favoriteActivityIds: [],
    bookings: copy(data.seedBookings.records),
    adminOverrides: { activities: {}, venues: {} },
  });
  let state = fresh(),
    mode = "persistent",
    problem = null;
  const listeners = new Set();
  const validIds = (ids, list) =>
    Array.isArray(ids) &&
    new Set(ids).size === ids.length &&
    ids.every((id) => typeof id === "string" && list.some((x) => x.id === id));
  const activityFields = ["title", "location", "capacity", "status", "startTime", "endTime"];
  function validActivityOverride(p, enrolled) {
    return (
      hasObjectShape(p, activityFields) &&
      typeof p.title === "string" && p.title.trim().length > 0 && p.title.length <= 40 &&
      typeof p.location === "string" && p.location.trim().length > 0 && p.location.length <= 80 &&
      Number.isInteger(p.capacity) && p.capacity >= enrolled && p.capacity <= 999 &&
      ["open", "closed"].includes(p.status) &&
      typeof p.startTime === "string" && typeof p.endTime === "string" &&
      !!parseBusinessTime("2026-01-01", p.startTime) &&
      !!parseBusinessTime("2026-01-01", p.endTime) && p.startTime < p.endTime
    );
  }
  function valid(value) {
    if (
      !hasObjectShape(value, ["schemaVersion", "demoBaseDate", "profile", "signedUpActivityIds", "favoriteActivityIds", "bookings", "adminOverrides"]) ||
      value.schemaVersion !== 1 || typeof value.demoBaseDate !== "string" ||
      !parseBusinessTime(value.demoBaseDate, "00:00") || !validProfileData(value.profile) ||
      !validIds(value.signedUpActivityIds, data.activities.items) ||
      !validIds(value.favoriteActivityIds, data.activities.items) ||
      !Array.isArray(value.bookings) ||
      !hasObjectShape(value.adminOverrides, ["activities", "venues"]) ||
      !hasObjectShape(value.adminOverrides.activities, [], data.activities.items.map((a) => a.id)) ||
      !hasObjectShape(value.adminOverrides.venues, [], data.venues.items.map((v) => v.id))
    ) return false;
    const ids = new Set();
    for (const b of value.bookings) {
      if (!validBookingRecord(b, data.venues.items) || ids.has(b.id)) return false;
      ids.add(b.id);
    }
    for (const [id, p] of Object.entries(value.adminOverrides.activities)) {
      const a = data.activities.items.find((x) => x.id === id);
      if (!validActivityOverride(p, a.enrolled + (value.signedUpActivityIds.includes(id) ? 1 : 0))) return false;
    }
    for (const p of Object.values(value.adminOverrides.venues)) {
      if (!hasObjectShape(p, ["open"]) || typeof p.open !== "boolean") return false;
    }
    return true;
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (!valid(parsed)) throw Error("invalid");
      state = parsed;
    } else storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    problem =
      "浏览器存储不可用、内容损坏或版本不匹配。原数据未自动覆盖；请确认恢复或使用临时演示。";
    mode = "blocked";
  }
  const dataset = () => ({
    ...data,
    activities: {
      items: data.activities.items.map((a) => {
        const overrides = state.adminOverrides.activities;
        const p = Object.hasOwn(overrides, a.id) ? overrides[a.id] : null;
        // Never merge arbitrary persisted fields into read-only Mock properties.
        return p ? { ...a, title: p.title, location: p.location, capacity: p.capacity,
          status: p.status, startTime: p.startTime, endTime: p.endTime } : { ...a };
      }),
    },
    venues: {
      items: data.venues.items.map((v) => {
        const overrides = state.adminOverrides.venues;
        const p = Object.hasOwn(overrides, v.id) ? overrides[v.id] : null;
        return p ? { ...v, open: p.open } : { ...v };
      }),
    },
  });
  const notify = () => listeners.forEach((fn) => fn());
  function commit(next, message = "操作成功") {
    if (mode === "blocked")
      return {
        ok: false,
        message: "请先处理存储提示：恢复数据或确认使用临时演示",
      };
    if (!valid(next)) return { ok: false, message: "数据校验失败，此次操作没有保存" };
    if (mode === "persistent") {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        problem = "保存失败，浏览器存储空间不足或被禁用。此次操作没有保存。";
        mode = "blocked";
        notify();
        return { ok: false, message: problem };
      }
    }
    state = next;
    notify();
    return {
      ok: true,
      message:
        mode === "temporary"
          ? `${message}（临时模式，刷新后可能丢失）`
          : message,
    };
  }
  const api = {
    get state() {
      return copy(state);
    },
    get dataset() {
      return copy(dataset());
    },
    get mode() {
      return mode;
    },
    get problem() {
      return problem;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    acknowledgeTemporary() {
      mode = "temporary";
      problem = null;
      notify();
      return { ok: true };
    },
    reset() {
      const next = fresh();
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(next));
        state = next;
        mode = "persistent";
        problem = null;
        notify();
        return { ok: true, message: "演示数据已恢复" };
      } catch {
        problem = "无法写入浏览器存储，请确认使用临时模式";
        mode = "blocked";
        notify();
        return { ok: false, message: problem };
      }
    },
    toggleFavorite(id) {
      if (!data.activities.items.some((a) => a.id === id))
        return { ok: false, message: "活动不存在" };
      const next = copy(state),
        i = next.favoriteActivityIds.indexOf(id);
      if (i < 0) next.favoriteActivityIds.push(id);
      else next.favoriteActivityIds.splice(i, 1);
      return commit(next, i < 0 ? "已收藏活动" : "已取消收藏");
    },
    toggleSignup(id) {
      const next = copy(state);
      const i = next.signedUpActivityIds.indexOf(id);
      if (i >= 0) {
        next.signedUpActivityIds.splice(i, 1);
        return commit(next, "已取消报名");
      }
      const result = validateActivity(
        dataset().activities.items.find((a) => a.id === id),
        state,
        now(),
      );
      if (!result.ok) return result;
      next.signedUpActivityIds.push(id);
      return commit(next, "报名成功，期待与你一起运动");
    },
    book(input) {
      const venue = dataset().venues.items.find((v) => v.id === input.venueId);
      const result = validateBooking({
        venue,
        date: input.date,
        slotId: input.slotId,
        bookings: state.bookings,
        occupancy: data.seedBookings.slotOccupancy,
        now: now(),
        baseDate: state.demoBaseDate,
      });
      if (!result.ok) return result;
      const next = copy(state);
      next.bookings.push({
        id:
          globalThis.crypto?.randomUUID?.() ??
          `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        venueId: venue.id,
        venueName: venue.name,
        date: input.date,
        slotId: input.slotId,
        start: result.slot.start,
        end: result.slot.end,
        status: "confirmed",
        createdAt: now().toISOString(),
      });
      return commit(next, "预约成功，可在我的预约查看");
    },
    cancelBooking(id) {
      const next = copy(state),
        b = next.bookings.find((b) => b.id === id);
      if (!b || bookingStatus(b, now()) !== "upcoming")
        return { ok: false, message: "该预约不存在、已取消或已结束" };
      b.status = "cancelled";
      return commit(next, "预约已取消，时段已释放");
    },
    saveProfile(input) {
      const result = validateProfile(input);
      if (!result.ok) return result;
      const next = copy(state);
      next.profile = { ...next.profile, ...result.value };
      if (typeof input.notifications === "boolean")
        next.profile.notifications = input.notifications;
      return commit(next, "个人设置已保存");
    },
    saveActivity(id, patch) {
      const current = dataset().activities.items.find((a) => a.id === id);
      if (!current) return { ok: false, message: "活动不存在" };
      if (!hasObjectShape(patch, [], activityFields))
        return { ok: false, message: "活动编辑字段无效" };
      const value = (key) => Object.hasOwn(patch, key) ? patch[key] : current[key];
      const capacity = value("capacity");
      const override = {
        title: typeof value("title") === "string" ? value("title").trim() : value("title"),
        location: typeof value("location") === "string" ? value("location").trim() : value("location"),
        // Native FormData supplies strings; do not coerce booleans/arrays/objects.
        capacity: typeof capacity === "string" && capacity.trim() !== "" ? Number(capacity) : capacity,
        status: value("status"), startTime: value("startTime"), endTime: value("endTime"),
      };
      const enrolled = current.enrolled + (state.signedUpActivityIds.includes(id) ? 1 : 0);
      if (!validActivityOverride(override, enrolled))
        return { ok: false, message: "标题需 1–40 字，地点需 1–80 字；名额必须为不低于报名人数且不超过 999 的整数；结束时间须晚于开始时间" };
      const next = copy(state);
      next.adminOverrides.activities = { ...next.adminOverrides.activities, [id]: override };
      return commit(next, "活动已更新（当前浏览器演示）");
    },
    setVenueOpen(id, open) {
      if (
        !data.venues.items.some((v) => v.id === id) ||
        typeof open !== "boolean"
      )
        return { ok: false, message: "无效场馆" };
      const next = copy(state);
      next.adminOverrides.venues = { ...next.adminOverrides.venues, [id]: { open } };
      return commit(next, open ? "场馆已开放" : "场馆已关闭，新预约已停止");
    },
  };
  return api;
}
