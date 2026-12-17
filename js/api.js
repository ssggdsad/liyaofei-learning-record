// 李垚飞 · 24001010723 · 2026-12-01 整理
import { liyaofei_CATEGORIES,liyaofei_parseBusinessTime,liyaofei_addDays}from"./domain.js";
       async function liyaofei_fetchJSON(
  liyaofei_path,
  { fetcher:liyaofei_fetcher=globalThis.fetch,timeout:liyaofei_timeout=8000}={},
) {
  const liyaofei_controller=new AbortController();
  let liyaofei_timer;
  try {
    return await Promise.race([
             (async()=>{
        const liyaofei_response=await liyaofei_fetcher(liyaofei_path,{
          signal: liyaofei_controller.signal,
          cache: "no-cache",
        });
        if (!liyaofei_response.ok)
          throw Error(`数据请求失败（HTTP ${liyaofei_response.status}）`);
        try {
          return await liyaofei_response.json();
        } catch {
          throw Error("数据格式异常，请检查本地 JSON 文件");
        }
      }       )(),
      new Promise((liyaofei__,liyaofei_reject)=>{
        liyaofei_timer=setTimeout(()=>{
          liyaofei_controller.abort();
          liyaofei_reject(Error("请求超时，请检查本地服务并重试"));
        }, liyaofei_timeout);
      }),
    ]);
  } finally {
    clearTimeout(liyaofei_timer);
  }
}
// Both fetched JSON and persisted state cross the same untrusted-data boundary.
export{liyaofei_fetchJSON};function liyaofei_hasObjectShape(liyaofei_value,liyaofei_required,liyaofei_optional=[]){
  return(
    liyaofei_value!==null&&
    typeof liyaofei_value==="object"&&
    Object.getPrototypeOf(liyaofei_value)===Object.prototype&&
    liyaofei_required.every((liyaofei_key)=>Object.hasOwn(liyaofei_value,liyaofei_key))&&
    Reflect.ownKeys(liyaofei_value).every(
      (liyaofei_key)=>typeof liyaofei_key==="string"&&[...liyaofei_required,...liyaofei_optional].includes(liyaofei_key),
    ))
   ;
}export{liyaofei_hasObjectShape};
const liyaofei_text=(liyaofei_value)=>typeof liyaofei_value==="string"&&liyaofei_value.trim().length>0;
const liyaofei_strings=(liyaofei_value)=>Array.isArray(liyaofei_value)&&Array.from(liyaofei_value).every(liyaofei_text);
const liyaofei_unique=(liyaofei_values)=>new Set(liyaofei_values).size===liyaofei_values.length;
const liyaofei_nonnegative=(liyaofei_value)=>
  typeof liyaofei_value==="number"&&Number.isFinite(liyaofei_value)&&liyaofei_value>=0;
const liyaofei_count=(liyaofei_value)=>Number.isSafeInteger(liyaofei_value)&&liyaofei_value>=0;
const liyaofei_dayOffset=(liyaofei_value)=>{
  if (!Number.isSafeInteger(liyaofei_value))return false;
  try {
    return !!liyaofei_parseBusinessTime(liyaofei_addDays("2026-01-01",liyaofei_value),"00:00");
  } catch {
    return false;
  }
};
const liyaofei_timeRange=(liyaofei_start,liyaofei_end)=>
  typeof liyaofei_start==="string"&&typeof liyaofei_end==="string"&&
  !!liyaofei_parseBusinessTime("2026-01-01",liyaofei_start)&&
  !!liyaofei_parseBusinessTime("2026-01-01",liyaofei_end)&&liyaofei_start<liyaofei_end;

       function liyaofei_validProfileData(liyaofei_profile){
  return(
    liyaofei_hasObjectShape(liyaofei_profile,
      ["displayName", "studentId", "preferredSports", "weeklyRecords", "summary"],
      ["notifications"],
    ) &&
    liyaofei_text(liyaofei_profile.displayName)&&[...liyaofei_profile.displayName.trim()].length<=16&&
    liyaofei_profile.studentId==="24001010723"&&
    liyaofei_strings(liyaofei_profile.preferredSports)&&liyaofei_unique(liyaofei_profile.preferredSports)&&
    liyaofei_profile.preferredSports.every((liyaofei_sport)=>liyaofei_CATEGORIES.includes(liyaofei_sport))&&(
     !Object.hasOwn(liyaofei_profile,"notifications")||typeof liyaofei_profile.notifications==="boolean")&&
    Array.isArray(liyaofei_profile.weeklyRecords)&&liyaofei_profile.weeklyRecords.length===7&&
    Array.from(liyaofei_profile.weeklyRecords).every((liyaofei_record)=>
      liyaofei_hasObjectShape(liyaofei_record,["label","minutes"])&&
      liyaofei_text(liyaofei_record.label)&&liyaofei_nonnegative(liyaofei_record.minutes),
    ) &&
    liyaofei_hasObjectShape(liyaofei_profile.summary,["weeklyMinutes","activeDays"])&&
    liyaofei_nonnegative(liyaofei_profile.summary.weeklyMinutes)&&
    liyaofei_count(liyaofei_profile.summary.activeDays)&&liyaofei_profile.summary.activeDays<=7)
   ;
}export{liyaofei_validProfileData};

       function liyaofei_validBookingRecord(liyaofei_record,liyaofei_venues){
  if (!liyaofei_hasObjectShape(liyaofei_record,
    ["id", "venueId", "date", "slotId", "start", "end", "status"],
    ["venueName", "createdAt"],
  )) return false;
  const liyaofei_venue=liyaofei_venues.find((liyaofei_v)=>liyaofei_v.id===liyaofei_record.venueId);
  const liyaofei_slot=liyaofei_venue?.slots.find((liyaofei_s)=>liyaofei_s.id===liyaofei_record.slotId);
  return(
    liyaofei_text(liyaofei_record.id)&&liyaofei_text(liyaofei_record.venueId)&&liyaofei_text(liyaofei_record.slotId)&&!!liyaofei_slot&&
    typeof liyaofei_record.date==="string"&&!!liyaofei_parseBusinessTime(liyaofei_record.date,"00:00")&&
    liyaofei_record.start===liyaofei_slot.start&&liyaofei_record.end===liyaofei_slot.end&&
    ["confirmed", "cancelled"].includes(liyaofei_record.status)&&(
     !Object.hasOwn(liyaofei_record,"venueName")||liyaofei_text(liyaofei_record.venueName))&&

      (!Object.hasOwn(liyaofei_record,"createdAt")||(typeof liyaofei_record.createdAt==="string"&&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(liyaofei_record.createdAt)&&
        Number.isFinite(Date.parse(liyaofei_record.createdAt))&&
        new Date(liyaofei_record.createdAt).toISOString()===liyaofei_record.createdAt)))
   ;
}export{liyaofei_validBookingRecord};

       function liyaofei_validateData(liyaofei_d){
  const liyaofei_fail=()=>{
    throw Error("演示数据结构或关联异常，请检查 mock 文件");
  };
  if (
    !liyaofei_hasObjectShape(liyaofei_d,["home","activities","venues","seedBookings","profile"])||
    !liyaofei_hasObjectShape(liyaofei_d.home,["recommendedActivityIds","featuredVenueIds","announcement"])||
    !liyaofei_text(liyaofei_d.home.announcement)||
    !liyaofei_hasObjectShape(liyaofei_d.activities,["items"])||!Array.isArray(liyaofei_d.activities.items)||
    !liyaofei_hasObjectShape(liyaofei_d.venues,["items"])||!Array.isArray(liyaofei_d.venues.items)||
    !liyaofei_hasObjectShape(liyaofei_d.seedBookings,["records","slotOccupancy"])||
    !Array.isArray(liyaofei_d.seedBookings.records)||!Array.isArray(liyaofei_d.seedBookings.slotOccupancy)||
    !liyaofei_validProfileData(liyaofei_d.profile)
  ) liyaofei_fail();
  const liyaofei_aids=new Set(),liyaofei_vids=new Set();
  const liyaofei_image=(liyaofei_p)=>typeof liyaofei_p==="string"&&/^images\/[a-z-]+\.svg$/.test(liyaofei_p);
  for (const liyaofei_v of liyaofei_d.venues.items){
    if (
      !liyaofei_hasObjectShape(liyaofei_v,["id","name","category","image","location","open","description","facilities","rules","slots"])||
      !liyaofei_text(liyaofei_v.id)||liyaofei_vids.has(liyaofei_v.id)||!liyaofei_text(liyaofei_v.name)||
      !liyaofei_text(liyaofei_v.location)||!liyaofei_text(liyaofei_v.description)||typeof liyaofei_v.open!=="boolean"||
      !liyaofei_CATEGORIES.includes(liyaofei_v.category)||!liyaofei_image(liyaofei_v.image)||
      !Array.isArray(liyaofei_v.slots)||!liyaofei_strings(liyaofei_v.facilities)||!liyaofei_strings(liyaofei_v.rules)
    ) liyaofei_fail();
    liyaofei_vids.add(liyaofei_v.id);
    const liyaofei_slots=new Set();
    for (const liyaofei_s of liyaofei_v.slots){
      if (
        !liyaofei_hasObjectShape(liyaofei_s,["id","label","start","end","capacity"])||
        !liyaofei_text(liyaofei_s.id)||liyaofei_slots.has(liyaofei_s.id)||!liyaofei_text(liyaofei_s.label)||
        !liyaofei_timeRange(liyaofei_s.start,liyaofei_s.end)||!liyaofei_count(liyaofei_s.capacity)||liyaofei_s.capacity<1
      ) liyaofei_fail();
      liyaofei_slots.add(liyaofei_s.id);
    }
  }
  for (const liyaofei_a of liyaofei_d.activities.items){
    if (
      !liyaofei_hasObjectShape(liyaofei_a,["id","title","category","image","venueId","location","dayOffset","startTime","endTime","capacity","enrolled","status","description","rules"])||
      !liyaofei_text(liyaofei_a.id)||liyaofei_aids.has(liyaofei_a.id)||!liyaofei_text(liyaofei_a.title)||!liyaofei_text(liyaofei_a.location)||
      !liyaofei_text(liyaofei_a.description)||!liyaofei_vids.has(liyaofei_a.venueId)||
      !liyaofei_CATEGORIES.includes(liyaofei_a.category)||!liyaofei_image(liyaofei_a.image)||
      !liyaofei_dayOffset(liyaofei_a.dayOffset)||!liyaofei_timeRange(liyaofei_a.startTime,liyaofei_a.endTime)||
      !liyaofei_count(liyaofei_a.capacity)||!liyaofei_count(liyaofei_a.enrolled)||liyaofei_a.capacity<liyaofei_a.enrolled||
      !["open", "closed"].includes(liyaofei_a.status)||!liyaofei_strings(liyaofei_a.rules)
    ) liyaofei_fail();
    liyaofei_aids.add(liyaofei_a.id);
  }
  if (
    !liyaofei_strings(liyaofei_d.home.recommendedActivityIds)||!liyaofei_unique(liyaofei_d.home.recommendedActivityIds)||
    !liyaofei_d.home.recommendedActivityIds.every((liyaofei_id)=>liyaofei_aids.has(liyaofei_id))||
    !liyaofei_strings(liyaofei_d.home.featuredVenueIds)||!liyaofei_unique(liyaofei_d.home.featuredVenueIds)||
    !liyaofei_d.home.featuredVenueIds.every((liyaofei_id)=>liyaofei_vids.has(liyaofei_id))
  ) liyaofei_fail();
  const liyaofei_bookingIds=new Set();
  for (const liyaofei_record of liyaofei_d.seedBookings.records){
    if (!liyaofei_validBookingRecord(liyaofei_record,liyaofei_d.venues.items)||liyaofei_bookingIds.has(liyaofei_record.id))liyaofei_fail();
    liyaofei_bookingIds.add(liyaofei_record.id);
  }
  const liyaofei_occupancy=new Set();
  for (const liyaofei_o of liyaofei_d.seedBookings.slotOccupancy){
    if (!liyaofei_hasObjectShape(liyaofei_o,["venueId","dayOffset","slotId","reserved"]))liyaofei_fail();
    const liyaofei_v=liyaofei_d.venues.items.find((liyaofei_v)=>liyaofei_v.id===liyaofei_o.venueId),
      liyaofei_slot=liyaofei_v?.slots.find((liyaofei_s)=>liyaofei_s.id===liyaofei_o.slotId),
      liyaofei_key=JSON.stringify([liyaofei_o.venueId,liyaofei_o.dayOffset,liyaofei_o.slotId]);
    if (!liyaofei_slot||!liyaofei_dayOffset(liyaofei_o.dayOffset)||!liyaofei_count(liyaofei_o.reserved)||
      liyaofei_o.reserved>liyaofei_slot.capacity||liyaofei_occupancy.has(liyaofei_key))liyaofei_fail();
    liyaofei_occupancy.add(liyaofei_key);
  }
  return liyaofei_d;
}export{liyaofei_validateData};
       async function liyaofei_loadData(){
  const [liyaofei_home,liyaofei_activities,liyaofei_venues,liyaofei_seedBookings,liyaofei_profile]=await Promise.all(
    ["home", "activities", "venues", "bookings", "profile"].map((liyaofei_name)=>
      liyaofei_fetchJSON(`mock/${liyaofei_name}.json`),
    ),
  );
  return liyaofei_validateData({home:liyaofei_home,activities:liyaofei_activities,venues:liyaofei_venues,seedBookings:liyaofei_seedBookings,profile:liyaofei_profile});
}export{liyaofei_loadData};
