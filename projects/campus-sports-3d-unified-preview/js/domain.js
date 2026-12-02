// 李垚飞 · 24001010723 · 2026-12-01 整理
/** 无 DOM 和存储副作用的业务规则，日期统一按上海时区解释。 */
export const CATEGORIES = ["跑步", "篮球", "羽毛球", "健身"];
const fail = (message) => ({ ok: false, message });
export const businessDate = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
export function parseBusinessTime(date, time) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time ?? "")
  )
    return null;
  const value = new Date(`${date}T${time}:00+08:00`);
  return Number.isFinite(+value) && businessDate(value) === date ? value : null;
}
export function addDays(date, offset) {
  const d = parseBusinessTime(date, "12:00");
  return d && Number.isInteger(offset)
    ? businessDate(new Date(+d + offset * 86400000))
    : null;
}
export const activityDate = (activity, baseDate) =>
  addDays(baseDate, activity.dayOffset);
export function filterActivities(items, query = "", category = "全部") {
  const q = String(query).trim().toLowerCase();
  return items.filter(
    (x) =>
      (category === "全部" || x.category === category) &&
      [x.title, x.location, x.category].join(" ").toLowerCase().includes(q),
  );
}
export function validateProfile(input) {
  const name =
    typeof input?.displayName === "string" ? input.displayName.trim() : "";
  if ([...name].length < 1 || [...name].length > 16)
    return fail("昵称需要 1–16 个字符");
  if (
    !Array.isArray(input.preferredSports) ||
    input.preferredSports.some((x) => !CATEGORIES.includes(x))
  )
    return fail("请选择有效的运动偏好");
  return {
    ok: true,
    value: {
      displayName: name,
      preferredSports: [...new Set(input.preferredSports)],
    },
  };
}
export function validateActivity(activity, state, now = new Date()) {
  if (!activity) return fail("活动不存在");
  if (state.signedUpActivityIds.includes(activity.id))
    return fail("你已报名此活动");
  if (activity.status !== "open") return fail("活动暂未开放");
  const start = parseBusinessTime(
    activityDate(activity, state.demoBaseDate),
    activity.startTime,
  );
  if (!start || start <= now) return fail("活动报名已截止");
  if (
    !Number.isInteger(activity.capacity) ||
    activity.capacity <= activity.enrolled
  )
    return fail("活动名额已满");
  return { ok: true };
}
export function bookingStatus(booking, now = new Date()) {
  if (booking.status === "cancelled") return "cancelled";
  const end = parseBusinessTime(booking.date, booking.end);
  return end && end <= now ? "completed" : "upcoming";
}
export function validateBooking({
  venue,
  date,
  slotId,
  bookings = [],
  occupancy = [],
  now = new Date(),
  baseDate,
}) {
  if (!venue || !venue.open) return fail("场馆不存在或已关闭");
  const day = parseBusinessTime(date, "00:00");
  const today = businessDate(now);
  if (!day || date < today || date > addDays(today, 6))
    return fail("请选择未来 7 天内的有效日期");
  const slot = venue.slots.find((x) => x.id === slotId);
  if (!slot) return fail("预约时段不存在");
  const start = parseBusinessTime(date, slot.start),
    end = parseBusinessTime(date, slot.end);
  if (!start || !end || end <= start || start <= now)
    return fail("此时段已开始或已过期");
  const occupied = occupancy
    .filter(
      (x) =>
        x.venueId === venue.id &&
        x.slotId === slotId &&
        addDays(baseDate, x.dayOffset) === date,
    )
    .reduce((s, x) => s + x.reserved, 0);
  const active = bookings.filter(
    (x) => x.status !== "cancelled" && x.date === date,
  );
  const localCount = active.filter(
    (x) => x.venueId === venue.id && x.slotId === slotId,
  ).length;
  if (occupied + localCount >= slot.capacity) return fail("此时段名额已满");
  if (
    active.some((x) => {
      const s = parseBusinessTime(x.date, x.start),
        e = parseBusinessTime(x.date, x.end);
      return s && e && start < e && end > s;
    })
  )
    return fail("你在此时段已有预约，请选择其他时间");
  return { ok: true, slot };
}
