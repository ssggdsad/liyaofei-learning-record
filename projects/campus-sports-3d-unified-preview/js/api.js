// 李垚飞 · 24001010723 · 2026-12-01 整理
import { CATEGORIES, parseBusinessTime, addDays } from "./domain.js";
export async function fetchJSON(
  path,
  { fetcher = globalThis.fetch, timeout = 8000 } = {},
) {
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([
      (async () => {
        const response = await fetcher(path, {
          signal: controller.signal,
          cache: "no-cache",
        });
        if (!response.ok)
          throw Error(`数据请求失败（HTTP ${response.status}）`);
        try {
          return await response.json();
        } catch {
          throw Error("数据格式异常，请检查本地 JSON 文件");
        }
      })(),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(Error("请求超时，请检查本地服务并重试"));
        }, timeout);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
// Both fetched JSON and persisted state cross the same untrusted-data boundary.
export function hasObjectShape(value, required, optional = []) {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype &&
    required.every((key) => Object.hasOwn(value, key)) &&
    Reflect.ownKeys(value).every(
      (key) => typeof key === "string" && [...required, ...optional].includes(key),
    )
  );
}
const text = (value) => typeof value === "string" && value.trim().length > 0;
const strings = (value) => Array.isArray(value) && Array.from(value).every(text);
const unique = (values) => new Set(values).size === values.length;
const nonnegative = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const dayOffset = (value) => {
  if (!Number.isSafeInteger(value)) return false;
  try {
    return !!parseBusinessTime(addDays("2026-01-01", value), "00:00");
  } catch {
    return false;
  }
};
const timeRange = (start, end) =>
  typeof start === "string" && typeof end === "string" &&
  !!parseBusinessTime("2026-01-01", start) &&
  !!parseBusinessTime("2026-01-01", end) && start < end;

export function validProfileData(profile) {
  return (
    hasObjectShape(profile,
      ["displayName", "studentId", "preferredSports", "weeklyRecords", "summary"],
      ["notifications"],
    ) &&
    text(profile.displayName) && [...profile.displayName.trim()].length <= 16 &&
    profile.studentId === "24001010723" &&
    strings(profile.preferredSports) && unique(profile.preferredSports) &&
    profile.preferredSports.every((sport) => CATEGORIES.includes(sport)) &&
    (!Object.hasOwn(profile, "notifications") || typeof profile.notifications === "boolean") &&
    Array.isArray(profile.weeklyRecords) && profile.weeklyRecords.length === 7 &&
    Array.from(profile.weeklyRecords).every((record) =>
      hasObjectShape(record, ["label", "minutes"]) &&
      text(record.label) && nonnegative(record.minutes),
    ) &&
    hasObjectShape(profile.summary, ["weeklyMinutes", "activeDays"]) &&
    nonnegative(profile.summary.weeklyMinutes) &&
    count(profile.summary.activeDays) && profile.summary.activeDays <= 7
  );
}

export function validBookingRecord(record, venues) {
  if (!hasObjectShape(record,
    ["id", "venueId", "date", "slotId", "start", "end", "status"],
    ["venueName", "createdAt"],
  )) return false;
  const venue = venues.find((v) => v.id === record.venueId);
  const slot = venue?.slots.find((s) => s.id === record.slotId);
  return (
    text(record.id) && text(record.venueId) && text(record.slotId) && !!slot &&
    typeof record.date === "string" && !!parseBusinessTime(record.date, "00:00") &&
    record.start === slot.start && record.end === slot.end &&
    ["confirmed", "cancelled"].includes(record.status) &&
    (!Object.hasOwn(record, "venueName") || text(record.venueName)) &&
    (!Object.hasOwn(record, "createdAt") ||
      (typeof record.createdAt === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(record.createdAt) &&
        Number.isFinite(Date.parse(record.createdAt)) &&
        new Date(record.createdAt).toISOString() === record.createdAt))
  );
}

export function validateData(d) {
  const fail = () => {
    throw Error("演示数据结构或关联异常，请检查 mock 文件");
  };
  if (
    !hasObjectShape(d, ["home", "activities", "venues", "seedBookings", "profile"]) ||
    !hasObjectShape(d.home, ["recommendedActivityIds", "featuredVenueIds", "announcement"]) ||
    !text(d.home.announcement) ||
    !hasObjectShape(d.activities, ["items"]) || !Array.isArray(d.activities.items) ||
    !hasObjectShape(d.venues, ["items"]) || !Array.isArray(d.venues.items) ||
    !hasObjectShape(d.seedBookings, ["records", "slotOccupancy"]) ||
    !Array.isArray(d.seedBookings.records) || !Array.isArray(d.seedBookings.slotOccupancy) ||
    !validProfileData(d.profile)
  ) fail();
  const aids = new Set(), vids = new Set();
  const image = (p) => typeof p === "string" && /^images\/[a-z-]+\.svg$/.test(p);
  for (const v of d.venues.items) {
    if (
      !hasObjectShape(v, ["id", "name", "category", "image", "location", "open", "description", "facilities", "rules", "slots"]) ||
      !text(v.id) || vids.has(v.id) || !text(v.name) ||
      !text(v.location) || !text(v.description) || typeof v.open !== "boolean" ||
      !CATEGORIES.includes(v.category) || !image(v.image) ||
      !Array.isArray(v.slots) || !strings(v.facilities) || !strings(v.rules)
    ) fail();
    vids.add(v.id);
    const slots = new Set();
    for (const s of v.slots) {
      if (
        !hasObjectShape(s, ["id", "label", "start", "end", "capacity"]) ||
        !text(s.id) || slots.has(s.id) || !text(s.label) ||
        !timeRange(s.start, s.end) || !count(s.capacity) || s.capacity < 1
      ) fail();
      slots.add(s.id);
    }
  }
  for (const a of d.activities.items) {
    if (
      !hasObjectShape(a, ["id", "title", "category", "image", "venueId", "location", "dayOffset", "startTime", "endTime", "capacity", "enrolled", "status", "description", "rules"]) ||
      !text(a.id) || aids.has(a.id) || !text(a.title) || !text(a.location) ||
      !text(a.description) || !vids.has(a.venueId) ||
      !CATEGORIES.includes(a.category) || !image(a.image) ||
      !dayOffset(a.dayOffset) || !timeRange(a.startTime, a.endTime) ||
      !count(a.capacity) || !count(a.enrolled) || a.capacity < a.enrolled ||
      !["open", "closed"].includes(a.status) || !strings(a.rules)
    ) fail();
    aids.add(a.id);
  }
  if (
    !strings(d.home.recommendedActivityIds) || !unique(d.home.recommendedActivityIds) ||
    !d.home.recommendedActivityIds.every((id) => aids.has(id)) ||
    !strings(d.home.featuredVenueIds) || !unique(d.home.featuredVenueIds) ||
    !d.home.featuredVenueIds.every((id) => vids.has(id))
  ) fail();
  const bookingIds = new Set();
  for (const record of d.seedBookings.records) {
    if (!validBookingRecord(record, d.venues.items) || bookingIds.has(record.id)) fail();
    bookingIds.add(record.id);
  }
  const occupancy = new Set();
  for (const o of d.seedBookings.slotOccupancy) {
    if (!hasObjectShape(o, ["venueId", "dayOffset", "slotId", "reserved"])) fail();
    const v = d.venues.items.find((v) => v.id === o.venueId),
      slot = v?.slots.find((s) => s.id === o.slotId),
      key = JSON.stringify([o.venueId, o.dayOffset, o.slotId]);
    if (!slot || !dayOffset(o.dayOffset) || !count(o.reserved) ||
      o.reserved > slot.capacity || occupancy.has(key)) fail();
    occupancy.add(key);
  }
  return d;
}
export async function loadData() {
  const [home, activities, venues, seedBookings, profile] = await Promise.all(
    ["home", "activities", "venues", "bookings", "profile"].map((name) =>
      fetchJSON(`mock/${name}.json`),
    ),
  );
  return validateData({ home, activities, venues, seedBookings, profile });
}
