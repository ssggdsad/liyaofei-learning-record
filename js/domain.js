// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-01 整理
/** 无 DOM 和存储副作用的业务规则，日期统一按上海时区解释。 */
       const liyaofei_CATEGORIES=["跑步","篮球","羽毛球","健身"];export{liyaofei_CATEGORIES};
const liyaofei_fail=(liyaofei_message)=>({ok:false,message:liyaofei_message});
       const liyaofei_businessDate=(liyaofei_now=new Date())=>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(liyaofei_now);export{liyaofei_businessDate};
       function liyaofei_parseBusinessTime(liyaofei_date,liyaofei_time){
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(liyaofei_date??"")||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(liyaofei_time??"")
  )
    return null;
  const liyaofei_value=new Date(`${liyaofei_date}T${liyaofei_time}:00+08:00`);
  return Number.isFinite(+liyaofei_value)&&liyaofei_businessDate(liyaofei_value)===liyaofei_date?liyaofei_value:null;
}export{liyaofei_parseBusinessTime};
       function liyaofei_addDays(liyaofei_date,liyaofei_offset){
  const liyaofei_d=liyaofei_parseBusinessTime(liyaofei_date,"12:00");
  return liyaofei_d&&Number.isInteger(liyaofei_offset)
    ? liyaofei_businessDate(new Date(+liyaofei_d+liyaofei_offset*86400000))
    : null;
}export{liyaofei_addDays};
       const liyaofei_activityDate=(liyaofei_activity,liyaofei_baseDate)=>
  liyaofei_activity.scheduledDate || liyaofei_addDays(liyaofei_baseDate,liyaofei_activity.dayOffset);export{liyaofei_activityDate};
       function liyaofei_filterActivities(liyaofei_items,liyaofei_query="",liyaofei_category="全部"){
  const liyaofei_q=String(liyaofei_query).trim().toLowerCase();
  return liyaofei_items.filter(
    (liyaofei_x)=>
      (liyaofei_category==="全部"||liyaofei_x.category===liyaofei_category)&&
      [liyaofei_x.title,liyaofei_x.location,liyaofei_x.areaName,liyaofei_x.category].join(" ").toLowerCase().includes(liyaofei_q),
  );
}export{liyaofei_filterActivities};
       function liyaofei_validateProfile(liyaofei_input){
  const liyaofei_name=
    typeof liyaofei_input?.displayName==="string"?liyaofei_input.displayName.trim():"";
  if ([...liyaofei_name].length<1||[...liyaofei_name].length>16)
    return liyaofei_fail("昵称需要 1–16 个字符");
  if (
    !Array.isArray(liyaofei_input.preferredSports)||
    liyaofei_input.preferredSports.some((liyaofei_x)=>!liyaofei_CATEGORIES.includes(liyaofei_x))
  )
    return liyaofei_fail("请选择有效的运动偏好");
  return {
    ok: true,
    value: {
      displayName: liyaofei_name,
      preferredSports: [...new Set(liyaofei_input.preferredSports)],
    },
  };
}export{liyaofei_validateProfile};
// Keep server calendar dates stable even when a tab stays open overnight. Offline data uses relative days.
export function liyaofei_activityState(liyaofei_a, liyaofei_s, liyaofei_now = new Date()) {
  const liyaofei_joined = liyaofei_s.signedUpActivityIds.includes(liyaofei_a.id);
  const liyaofei_date = liyaofei_activityDate(liyaofei_a, liyaofei_s.demoBaseDate);
  const liyaofei_start = liyaofei_parseBusinessTime(liyaofei_date, liyaofei_a.startTime);
  const liyaofei_end = liyaofei_parseBusinessTime(liyaofei_date, liyaofei_a.endTime);
  const liyaofei_enrolled = liyaofei_a.enrolled + Number(liyaofei_joined);
  const liyaofei_cancelled = liyaofei_a.status === 'cancelled';
  const liyaofei_result = Boolean(liyaofei_a.resultAt || liyaofei_a.resultText);
  const liyaofei_finished = liyaofei_result || Boolean(liyaofei_end && liyaofei_end <= liyaofei_now);
  const liyaofei_started = Boolean(liyaofei_start && liyaofei_start <= liyaofei_now);
  const liyaofei_canLeave = Boolean(liyaofei_joined && liyaofei_start && !liyaofei_started && !liyaofei_finished && !liyaofei_cancelled);
  let liyaofei_label, liyaofei_message, liyaofei_canJoin=false;
  if (liyaofei_cancelled) {
    liyaofei_label = '已取消'; liyaofei_message = '活动已取消，无需到场。';
  } else if (liyaofei_finished) {
    liyaofei_label = '已结束'; liyaofei_message = liyaofei_joined ? '活动已结束，报名记录已保留。' : '活动已结束，可查看活动资料。';
  } else if (liyaofei_started) {
    liyaofei_label = '进行中'; liyaofei_message = '活动已开始，报名已截止。';
  } else if (liyaofei_joined) {
    liyaofei_label = '已报名'; liyaofei_message = '你已报名。请按时参加，临时有事请在开场前取消。';
  } else if (!liyaofei_start || liyaofei_a.needsArea || liyaofei_a.status !== 'open') {
    liyaofei_label = '未开放'; liyaofei_message = '活动暂未开放报名。';
  } else if (!Number.isInteger(liyaofei_a.capacity) || liyaofei_a.capacity <= liyaofei_enrolled) {
    liyaofei_label = '已满员'; liyaofei_message = '活动名额已满';
  } else {
    liyaofei_canJoin = true;
    liyaofei_label = '报名中'; liyaofei_message = '活动免费参加，报名后可在“我的”中查看。';
  }
  return { date:liyaofei_date, start:liyaofei_start, end:liyaofei_end, enrolled:liyaofei_enrolled, joined:liyaofei_joined,
    label:liyaofei_label, message:liyaofei_message, canJoin:liyaofei_canJoin, canLeave:liyaofei_canLeave,
    history:liyaofei_cancelled || liyaofei_finished };
}
export function liyaofei_activityPlaces(liyaofei_a) {
  const liyaofei_place = String(liyaofei_a.location || '').trim();
  const liyaofei_area = String(liyaofei_a.areaName || '').trim();
  const liyaofei_normalize = liyaofei_text => liyaofei_text.replace(/\s+/g,'');
  const liyaofei_repeated = liyaofei_place.split(/[·，,、]/).some(liyaofei_part =>
    liyaofei_normalize(liyaofei_part) === liyaofei_normalize(liyaofei_area));
  return { meeting:liyaofei_place, area:liyaofei_repeated ? '' : liyaofei_area };
}
export function liyaofei_validateActivity(liyaofei_activity, liyaofei_state, liyaofei_now = new Date()) {
  if (!liyaofei_activity) return liyaofei_fail('活动不存在');
  const liyaofei_result = liyaofei_activityState(liyaofei_activity, liyaofei_state, liyaofei_now);
  if (liyaofei_result.joined) return liyaofei_fail('你已报名此活动');
  return liyaofei_result.canJoin ? { ok:true } : liyaofei_fail(liyaofei_result.message);
}
       function liyaofei_bookingStatus(liyaofei_booking,liyaofei_now=new Date()){
  if (liyaofei_booking.status==="cancelled")return"cancelled";
  const liyaofei_end=liyaofei_parseBusinessTime(liyaofei_booking.date,liyaofei_booking.end);
  return liyaofei_end&&liyaofei_end<=liyaofei_now?"completed":"upcoming";
}export{liyaofei_bookingStatus};
       function liyaofei_validateBooking({
  venue:liyaofei_venue,
  date:liyaofei_date,
  slotId:liyaofei_slotId,
  bookings:liyaofei_bookings=[],
  occupancy:liyaofei_occupancy=[],
  now:liyaofei_now=new Date(),
  baseDate:liyaofei_baseDate,
}) {
  if (!liyaofei_venue||!liyaofei_venue.open)return liyaofei_fail("场馆不存在或已关闭");
  const liyaofei_day=liyaofei_parseBusinessTime(liyaofei_date,"00:00");
  const liyaofei_today=liyaofei_businessDate(liyaofei_now);
  if (!liyaofei_day||liyaofei_date<liyaofei_today||liyaofei_date>liyaofei_addDays(liyaofei_today,6))
    return liyaofei_fail("请选择未来 7 天内的有效日期");
  const liyaofei_slot=liyaofei_venue.slots.find((liyaofei_x)=>liyaofei_x.id===liyaofei_slotId);
  if (!liyaofei_slot)return liyaofei_fail("预约时段不存在");
  const liyaofei_start=liyaofei_parseBusinessTime(liyaofei_date,liyaofei_slot.start),
    liyaofei_end=liyaofei_parseBusinessTime(liyaofei_date,liyaofei_slot.end);
  if (!liyaofei_start||!liyaofei_end||liyaofei_end<=liyaofei_start||liyaofei_start<=liyaofei_now)
    return liyaofei_fail("此时段已开始或已过期");
  const liyaofei_occupied=liyaofei_occupancy
    .filter(
      (liyaofei_x)=>
        liyaofei_x.venueId===liyaofei_venue.id&&
        liyaofei_x.slotId===liyaofei_slotId&&
        liyaofei_addDays(liyaofei_baseDate,liyaofei_x.dayOffset)===liyaofei_date,
    )
    .reduce((liyaofei_s,liyaofei_x)=>liyaofei_s+liyaofei_x.reserved,0);
  const liyaofei_active=liyaofei_bookings.filter(
    (liyaofei_x)=>liyaofei_x.status!=="cancelled"&&liyaofei_x.date===liyaofei_date,
  );
  const liyaofei_localCount=liyaofei_active.filter(
    (liyaofei_x)=>liyaofei_x.venueId===liyaofei_venue.id&&liyaofei_x.slotId===liyaofei_slotId,
  ).length;
  if (liyaofei_occupied+liyaofei_localCount>=liyaofei_slot.capacity)return liyaofei_fail("此时段名额已满");
  if (
    liyaofei_active.some((liyaofei_x)=>{
      const liyaofei_s=liyaofei_parseBusinessTime(liyaofei_x.date,liyaofei_x.start),
        liyaofei_e=liyaofei_parseBusinessTime(liyaofei_x.date,liyaofei_x.end);
      return liyaofei_s&&liyaofei_e&&liyaofei_start<liyaofei_e&&liyaofei_end>liyaofei_s;
    })
  )
    return liyaofei_fail("你在此时段已有预约，请选择其他时间");
  return { ok: true, slot:liyaofei_slot};
}export{liyaofei_validateBooking};
