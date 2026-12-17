// 李垚飞 · 24001010723 · 2026-12-01 整理
import { liyaofei_businessDate,liyaofei_addDays,liyaofei_validateBooking}from"../domain.js";

export const liyaofei_days = (liyaofei_now=new Date())=>
  Array.from({ length: 7 }, (liyaofei__,liyaofei_index)=>liyaofei_addDays(liyaofei_businessDate(liyaofei_now),liyaofei_index));

export function liyaofei_slotRows(liyaofei_venue,liyaofei_date,liyaofei_state,liyaofei_occupancy,liyaofei_now=new Date()){
  return liyaofei_venue.slots.map((liyaofei_slot)=>{
    const liyaofei_result=liyaofei_validateBooking({
      venue:liyaofei_venue,date:liyaofei_date,slotId:liyaofei_slot.id,bookings:liyaofei_state.bookings,
      occupancy:liyaofei_occupancy,baseDate:liyaofei_state.demoBaseDate,now:liyaofei_now,
    });
    const liyaofei_message=liyaofei_result.message||"";
    return { ...liyaofei_slot,ok:liyaofei_result.ok,message:liyaofei_message,status:liyaofei_result.ok?"可预约":
      !liyaofei_venue.open?"关闭":/过期/.test(liyaofei_message)?"过期":
      /已满/.test(liyaofei_message)?"已满":/已有预约/.test(liyaofei_message)?"时间冲突":"不可约"};
  });
}

export function liyaofei_createSelection(liyaofei_venues,liyaofei_date){
  return {
    venueId: liyaofei_venues.find((liyaofei_venue)=>liyaofei_venue.open)?.id||liyaofei_venues[0]?.id||"",
    date:liyaofei_date,slotId:"",
    setVenue(liyaofei_id){
      if (!liyaofei_venues.some((liyaofei_venue)=>liyaofei_venue.id===liyaofei_id))return false;
      if (liyaofei_id!==this.venueId){this.venueId=liyaofei_id;this.slotId="";}
      return true;
    },
    setDate(liyaofei_next){if(liyaofei_next!==this.date){this.date=liyaofei_next;this.slotId="";}},
    setSlot(liyaofei_id){this.slotId=liyaofei_id;},
  };
}

export function liyaofei_bookingHref(liyaofei_venue,liyaofei_date,liyaofei_slot){
  return liyaofei_slot?.ok?"booking.html?"+new URLSearchParams({venueId:liyaofei_venue.id,date:liyaofei_date,slotId:liyaofei_slot.id}):null;
}
