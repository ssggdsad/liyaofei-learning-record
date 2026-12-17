// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  liyaofei_businessDate,
  liyaofei_parseBusinessTime,
  liyaofei_validateProfile,
  liyaofei_validateActivity,
  liyaofei_validateBooking,
  liyaofei_bookingStatus,
} from "./domain.js";
import { liyaofei_validateData,liyaofei_hasObjectShape,liyaofei_validProfileData,liyaofei_validBookingRecord}from"./api.js";
       const liyaofei_STORAGE_KEY="liyaofei_campus-sports:v1";export{liyaofei_STORAGE_KEY};
const liyaofei_copy=(liyaofei_value)=>JSON.parse(JSON.stringify(liyaofei_value));
       function liyaofei_createStore({storage:liyaofei_storage,now:liyaofei_now=()=>new Date(),data:liyaofei_data}){
  liyaofei_validateData(liyaofei_data);
  const liyaofei_fresh=()=>({
    schemaVersion: 1,
    demoBaseDate: liyaofei_businessDate(liyaofei_now()),
    profile: liyaofei_copy(liyaofei_data.profile),
    signedUpActivityIds: [],
    favoriteActivityIds: [],
    bookings: liyaofei_copy(liyaofei_data.seedBookings.records),
    adminOverrides: { activities: {}, venues: {} },
  });
  let liyaofei_state=liyaofei_fresh(),
    liyaofei_mode="persistent",
    liyaofei_problem=null;
  const liyaofei_listeners=new Set();
  const liyaofei_validIds=(liyaofei_ids,liyaofei_list)=>
    Array.isArray(liyaofei_ids)&&
    new Set(liyaofei_ids).size===liyaofei_ids.length&&
    liyaofei_ids.every((liyaofei_id)=>typeof liyaofei_id==="string"&&liyaofei_list.some((liyaofei_x)=>liyaofei_x.id===liyaofei_id));
  const liyaofei_activityFields=["title","location","capacity","status","startTime","endTime"];
  function liyaofei_validActivityOverride(liyaofei_p,liyaofei_enrolled){
    return(
      liyaofei_hasObjectShape(liyaofei_p,liyaofei_activityFields)&&
      typeof liyaofei_p.title==="string"&&liyaofei_p.title.trim().length>0&&liyaofei_p.title.length<=40&&
      typeof liyaofei_p.location==="string"&&liyaofei_p.location.trim().length>0&&liyaofei_p.location.length<=80&&
      Number.isInteger(liyaofei_p.capacity)&&liyaofei_p.capacity>=liyaofei_enrolled&&liyaofei_p.capacity<=999&&
      ["open", "closed"].includes(liyaofei_p.status)&&
      typeof liyaofei_p.startTime==="string"&&typeof liyaofei_p.endTime==="string"&&
      !!liyaofei_parseBusinessTime("2026-01-01",liyaofei_p.startTime)&&
      !!liyaofei_parseBusinessTime("2026-01-01",liyaofei_p.endTime)&&liyaofei_p.startTime<liyaofei_p.endTime)
     ;
  }
  function liyaofei_valid(liyaofei_value){
    if (
      !liyaofei_hasObjectShape(liyaofei_value,["schemaVersion","demoBaseDate","profile","signedUpActivityIds","favoriteActivityIds","bookings","adminOverrides"])||
      liyaofei_value.schemaVersion!==1||typeof liyaofei_value.demoBaseDate!=="string"||
      !liyaofei_parseBusinessTime(liyaofei_value.demoBaseDate,"00:00")||!liyaofei_validProfileData(liyaofei_value.profile)||
      !liyaofei_validIds(liyaofei_value.signedUpActivityIds,liyaofei_data.activities.items)||
      !liyaofei_validIds(liyaofei_value.favoriteActivityIds,liyaofei_data.activities.items)||
      !Array.isArray(liyaofei_value.bookings)||
      !liyaofei_hasObjectShape(liyaofei_value.adminOverrides,["activities","venues"])||
      !liyaofei_hasObjectShape(liyaofei_value.adminOverrides.activities,[],liyaofei_data.activities.items.map((liyaofei_a)=>liyaofei_a.id))||
      !liyaofei_hasObjectShape(liyaofei_value.adminOverrides.venues,[],liyaofei_data.venues.items.map((liyaofei_v)=>liyaofei_v.id))
    ) return false;
    const liyaofei_ids=new Set();
    for (const liyaofei_b of liyaofei_value.bookings){
      if (!liyaofei_validBookingRecord(liyaofei_b,liyaofei_data.venues.items)||liyaofei_ids.has(liyaofei_b.id))return false;
      liyaofei_ids.add(liyaofei_b.id);
    }
    for (const [liyaofei_id,liyaofei_p]of Object.entries(liyaofei_value.adminOverrides.activities)){
      const liyaofei_a=liyaofei_data.activities.items.find((liyaofei_x)=>liyaofei_x.id===liyaofei_id);
      if (!liyaofei_validActivityOverride(liyaofei_p,liyaofei_a.enrolled+(liyaofei_value.signedUpActivityIds.includes(liyaofei_id)?1:0)))return false;
    }
    for (const liyaofei_p of Object.values(liyaofei_value.adminOverrides.venues)){
      if (!liyaofei_hasObjectShape(liyaofei_p,["open"])||typeof liyaofei_p.open!=="boolean")return false;
    }
    return true;
  }
  try {
    const liyaofei_raw=liyaofei_storage.getItem(liyaofei_STORAGE_KEY);
    if (liyaofei_raw!==null){
      const liyaofei_parsed=JSON.parse(liyaofei_raw);
      if (!liyaofei_valid(liyaofei_parsed))throw Error("invalid");
      liyaofei_state=liyaofei_parsed;
    } else liyaofei_storage.setItem(liyaofei_STORAGE_KEY,JSON.stringify(liyaofei_state));
  } catch {
    liyaofei_problem=
      "浏览器存储不可用、内容损坏或版本不匹配。原数据未自动覆盖；请确认恢复或使用临时演示。";
    liyaofei_mode="blocked";
  }
  const liyaofei_dataset=()=>({
    ...liyaofei_data,
    activities: {
      items: liyaofei_data.activities.items.map((liyaofei_a)=>{
        const liyaofei_overrides=liyaofei_state.adminOverrides.activities;
        const liyaofei_p=Object.hasOwn(liyaofei_overrides,liyaofei_a.id)?liyaofei_overrides[liyaofei_a.id]:null;
        // Never merge arbitrary persisted fields into read-only Mock properties.
        return liyaofei_p?{...liyaofei_a,title:liyaofei_p.title,location:liyaofei_p.location,capacity:liyaofei_p.capacity,
          status: liyaofei_p.status,startTime:liyaofei_p.startTime,endTime:liyaofei_p.endTime}:{...liyaofei_a};
      }),
    },
    venues: {
      items: liyaofei_data.venues.items.map((liyaofei_v)=>{
        const liyaofei_overrides=liyaofei_state.adminOverrides.venues;
        const liyaofei_p=Object.hasOwn(liyaofei_overrides,liyaofei_v.id)?liyaofei_overrides[liyaofei_v.id]:null;
        return liyaofei_p?{...liyaofei_v,open:liyaofei_p.open}:{...liyaofei_v};
      }),
    },
  });
  const liyaofei_notify=()=>liyaofei_listeners.forEach((liyaofei_fn)=>liyaofei_fn());
  function liyaofei_commit(liyaofei_next,liyaofei_message="操作成功"){
    if (liyaofei_mode==="blocked")
      return {
        ok: false,
        message: "请先处理存储提示：恢复数据或确认使用临时演示",
      };
    if (!liyaofei_valid(liyaofei_next))return{ok:false,message:"数据校验失败，此次操作没有保存"};
    if (liyaofei_mode==="persistent"){
      try {
        liyaofei_storage.setItem(liyaofei_STORAGE_KEY,JSON.stringify(liyaofei_next));
      } catch {
        liyaofei_problem="保存失败，浏览器存储空间不足或被禁用。此次操作没有保存。";
        liyaofei_mode="blocked";
        liyaofei_notify();
        return { ok: false, message: liyaofei_problem};
      }
    }
    liyaofei_state=liyaofei_next;
    liyaofei_notify();
    return {
      ok: true,
      message:
        liyaofei_mode==="temporary"
          ? `${liyaofei_message}（临时模式，刷新后可能丢失）`
          : liyaofei_message,
    };
  }
  const liyaofei_api={
    get state() {
      return liyaofei_copy(liyaofei_state);
    },
    get dataset() {
      return liyaofei_copy(liyaofei_dataset());
    },
    get mode() {
      return liyaofei_mode;
    },
    get problem() {
      return liyaofei_problem;
    },
    subscribe(liyaofei_fn){
      liyaofei_listeners.add(liyaofei_fn);
      return () => liyaofei_listeners.delete(liyaofei_fn);
    },
    acknowledgeTemporary() {
      liyaofei_mode="temporary";
      liyaofei_problem=null;
      liyaofei_notify();
      return { ok: true };
    },
    reset() {
      const liyaofei_next=liyaofei_fresh();
      try {
        liyaofei_storage.setItem(liyaofei_STORAGE_KEY,JSON.stringify(liyaofei_next));
        liyaofei_state=liyaofei_next;
        liyaofei_mode="persistent";
        liyaofei_problem=null;
        liyaofei_notify();
        return { ok: true, message: "演示数据已恢复" };
      } catch {
        liyaofei_problem="无法写入浏览器存储，请确认使用临时模式";
        liyaofei_mode="blocked";
        liyaofei_notify();
        return { ok: false, message: liyaofei_problem};
      }
    },
    toggleFavorite(liyaofei_id){
      if (!liyaofei_data.activities.items.some((liyaofei_a)=>liyaofei_a.id===liyaofei_id))
        return { ok: false, message: "活动不存在" };
      const liyaofei_next=liyaofei_copy(liyaofei_state),
        liyaofei_i=liyaofei_next.favoriteActivityIds.indexOf(liyaofei_id);
      if (liyaofei_i<0)liyaofei_next.favoriteActivityIds.push(liyaofei_id);
      else liyaofei_next.favoriteActivityIds.splice(liyaofei_i,1);
      return liyaofei_commit(liyaofei_next,liyaofei_i<0?"已收藏活动":"已取消收藏");
    },
    toggleSignup(liyaofei_id){
      const liyaofei_next=liyaofei_copy(liyaofei_state);
      const liyaofei_i=liyaofei_next.signedUpActivityIds.indexOf(liyaofei_id);
      if (liyaofei_i>=0){
        liyaofei_next.signedUpActivityIds.splice(liyaofei_i,1);
        return liyaofei_commit(liyaofei_next,"已取消报名");
      }
      const liyaofei_result=liyaofei_validateActivity(
        liyaofei_dataset().activities.items.find((liyaofei_a)=>liyaofei_a.id===liyaofei_id),
        liyaofei_state,
        liyaofei_now(),
      );
      if (!liyaofei_result.ok)return liyaofei_result;
      liyaofei_next.signedUpActivityIds.push(liyaofei_id);
      return liyaofei_commit(liyaofei_next,"报名成功，期待与你一起运动");
    },
    book(liyaofei_input){
      const liyaofei_venue=liyaofei_dataset().venues.items.find((liyaofei_v)=>liyaofei_v.id===liyaofei_input.venueId);
      const liyaofei_result=liyaofei_validateBooking({
        venue:liyaofei_venue,
        date: liyaofei_input.date,
        slotId: liyaofei_input.slotId,
        bookings: liyaofei_state.bookings,
        occupancy: liyaofei_data.seedBookings.slotOccupancy,
        now: liyaofei_now(),
        baseDate: liyaofei_state.demoBaseDate,
      });
      if (!liyaofei_result.ok)return liyaofei_result;
      const liyaofei_next=liyaofei_copy(liyaofei_state);
      liyaofei_next.bookings.push({
        id:
          globalThis.crypto?.randomUUID?.() ??
          `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        venueId: liyaofei_venue.id,
        venueName: liyaofei_venue.name,
        date: liyaofei_input.date,
        slotId: liyaofei_input.slotId,
        start: liyaofei_result.slot.start,
        end: liyaofei_result.slot.end,
        status: "confirmed",
        createdAt: liyaofei_now().toISOString(),
      });
      return liyaofei_commit(liyaofei_next,"预约成功，可在我的预约查看");
    },
    cancelBooking(liyaofei_id){
      const liyaofei_next=liyaofei_copy(liyaofei_state),
        liyaofei_b=liyaofei_next.bookings.find((liyaofei_b)=>liyaofei_b.id===liyaofei_id);
      if (!liyaofei_b||liyaofei_bookingStatus(liyaofei_b,liyaofei_now())!=="upcoming")
        return { ok: false, message: "该预约不存在、已取消或已结束" };
      liyaofei_b.status="cancelled";
      return liyaofei_commit(liyaofei_next,"预约已取消，时段已释放");
    },
    saveProfile(liyaofei_input){
      const liyaofei_result=liyaofei_validateProfile(liyaofei_input);
      if (!liyaofei_result.ok)return liyaofei_result;
      const liyaofei_next=liyaofei_copy(liyaofei_state);
      liyaofei_next.profile={...liyaofei_next.profile,...liyaofei_result.value};
      if (typeof liyaofei_input.notifications==="boolean")
        liyaofei_next.profile.notifications=liyaofei_input.notifications;
      return liyaofei_commit(liyaofei_next,"个人设置已保存");
    },
    saveActivity(liyaofei_id,liyaofei_patch){
      const liyaofei_current=liyaofei_dataset().activities.items.find((liyaofei_a)=>liyaofei_a.id===liyaofei_id);
      if (!liyaofei_current)return{ok:false,message:"活动不存在"};
      if (!liyaofei_hasObjectShape(liyaofei_patch,[],liyaofei_activityFields))
        return { ok: false, message: "活动编辑字段无效" };
      const liyaofei_value=(liyaofei_key)=>Object.hasOwn(liyaofei_patch,liyaofei_key)?liyaofei_patch[liyaofei_key]:liyaofei_current[liyaofei_key];
      const liyaofei_capacity=liyaofei_value("capacity");
      const liyaofei_override={
        title: typeof liyaofei_value("title")==="string"?liyaofei_value("title").trim():liyaofei_value("title"),
        location: typeof liyaofei_value("location")==="string"?liyaofei_value("location").trim():liyaofei_value("location"),
        // Native FormData supplies strings; do not coerce booleans/arrays/objects.
        capacity: typeof liyaofei_capacity==="string"&&liyaofei_capacity.trim()!==""?Number(liyaofei_capacity):liyaofei_capacity,
        status: liyaofei_value("status"),startTime:liyaofei_value("startTime"),endTime:liyaofei_value("endTime"),
      };
      const liyaofei_enrolled=liyaofei_current.enrolled+(liyaofei_state.signedUpActivityIds.includes(liyaofei_id)?1:0);
      if (!liyaofei_validActivityOverride(liyaofei_override,liyaofei_enrolled))
        return { ok: false, message: "标题需 1–40 字，地点需 1–80 字；名额必须为不低于报名人数且不超过 999 的整数；结束时间须晚于开始时间" };
      const liyaofei_next=liyaofei_copy(liyaofei_state);
      liyaofei_next.adminOverrides.activities={...liyaofei_next.adminOverrides.activities,[liyaofei_id]:liyaofei_override};
      return liyaofei_commit(liyaofei_next,"活动已更新（当前浏览器演示）");
    },
    setVenueOpen(liyaofei_id,liyaofei_open){
      if (
        !liyaofei_data.venues.items.some((liyaofei_v)=>liyaofei_v.id===liyaofei_id)||
        typeof liyaofei_open!=="boolean"
      )
        return { ok: false, message: "无效场馆" };
      const liyaofei_next=liyaofei_copy(liyaofei_state);
      liyaofei_next.adminOverrides.venues={...liyaofei_next.adminOverrides.venues,[liyaofei_id]:{open:liyaofei_open}};
      return liyaofei_commit(liyaofei_next,liyaofei_open?"场馆已开放":"场馆已关闭，新预约已停止");
    },
  };
  return liyaofei_api;
}export{liyaofei_createStore};
