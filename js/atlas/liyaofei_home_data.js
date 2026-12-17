// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05 修改
import { liyaofei_getSlots,liyaofei_canBook,liyaofei_stateFor,liyaofei_aggregate } from './liyaofei_area.js';

// Keep the public area-slot snapshot separate from the legacy offline demo occupancy.
export function liyaofei_homeData(){
  let liyaofei_snapshot=new Map(),liyaofei_day='',liyaofei_request;
  async function liyaofei_load(liyaofei_venues,liyaofei_date,liyaofei_notify){
    if(liyaofei_date===liyaofei_day)return;
    liyaofei_request?.abort();liyaofei_request=new AbortController();
    const {signal:liyaofei_signal}=liyaofei_request;
    liyaofei_day=liyaofei_date;liyaofei_snapshot=new Map();
    try {
      // The public catalog accepts date alone. One snapshot colors all map pins, rather than two requests per venue.
      const liyaofei_rows=await liyaofei_getSlots('',liyaofei_date,liyaofei_signal);if(liyaofei_signal.aborted)return;
      for(const liyaofei_v of liyaofei_venues)liyaofei_snapshot.set(liyaofei_v.id,{areas:[],rows:[]});
      for(const liyaofei_r of liyaofei_rows){
        const liyaofei_site=liyaofei_snapshot.get(liyaofei_r.venueId);if(!liyaofei_site)continue;
        if(!liyaofei_site.rows.length||!liyaofei_site.areas.some(liyaofei_a=>liyaofei_a.id===liyaofei_r.areaId))liyaofei_site.areas.push({id:liyaofei_r.areaId,name:liyaofei_r.areaName});
        liyaofei_site.rows.push(liyaofei_r);
      }
    }catch{
      if(liyaofei_signal.aborted)return;
      for(const liyaofei_v of liyaofei_venues)liyaofei_snapshot.set(liyaofei_v.id,{areas:[],rows:[],error:true});
    }
    liyaofei_notify();
  }
  function liyaofei_selectArea(liyaofei_sel){const liyaofei_data=liyaofei_snapshot.get(liyaofei_sel.venueId);if(!liyaofei_data||liyaofei_data.error)return;
    if(!liyaofei_data.areas.some(liyaofei_a=>String(liyaofei_a.id)===liyaofei_sel.areaId))liyaofei_sel.areaId=String(liyaofei_data.areas[0]?.id??'');
  }
  function liyaofei_rows(liyaofei_sel){
    const liyaofei_data=liyaofei_snapshot.get(liyaofei_sel.venueId);if(!liyaofei_data)return [];
    const liyaofei_area=liyaofei_data.areas.find(liyaofei_a=>String(liyaofei_a.id)===liyaofei_sel.areaId);
    return liyaofei_data.rows.filter(liyaofei_r=>String(liyaofei_r.areaId)===liyaofei_sel.areaId).map(liyaofei_r=>{
      const liyaofei_state=liyaofei_area?.open===false?'closed':liyaofei_stateFor(liyaofei_r);
      return {...liyaofei_r,id:String(liyaofei_r.slotId),ok:liyaofei_area?.open!==false && liyaofei_canBook(liyaofei_r),state:liyaofei_state};
    });
  }
  function liyaofei_state(liyaofei_id,liyaofei_slot){
    const liyaofei_data=liyaofei_snapshot.get(liyaofei_id);if(!liyaofei_data)return 'unknown';
    return liyaofei_aggregate(liyaofei_data.rows.filter(liyaofei_r=>!liyaofei_slot||String(liyaofei_r.slotId)===liyaofei_slot));
  }
  function liyaofei_radar(liyaofei_venues){
    const liyaofei_out=[];
    for(const liyaofei_v of liyaofei_venues){
      const liyaofei_data=liyaofei_snapshot.get(liyaofei_v.id);
      if(!liyaofei_data||liyaofei_data.error||liyaofei_v.open===false)continue;
      const liyaofei_summary=liyaofei_radarSummary(liyaofei_data.rows);
      if(liyaofei_summary)liyaofei_out.push({venueId:liyaofei_v.id,name:liyaofei_v.name,...liyaofei_summary});
    }
    return liyaofei_out.sort((liyaofei_a,liyaofei_b)=>liyaofei_b.remaining-liyaofei_a.remaining);
  }
  return {load:liyaofei_load,selectArea:liyaofei_selectArea,rows:liyaofei_rows,state:liyaofei_state,radar:liyaofei_radar,get(liyaofei_id){return liyaofei_snapshot.get(liyaofei_id);},clear(){liyaofei_request?.abort();liyaofei_day='';liyaofei_snapshot.clear();}};
}

// Group by the actual time interval. Slot codes may differ between areas in the same venue.
export function liyaofei_radarSummary(liyaofei_rows) {
  const liyaofei_open = liyaofei_rows.filter(liyaofei_canBook)
    .sort((liyaofei_a,liyaofei_b)=>liyaofei_a.start.localeCompare(liyaofei_b.start) || liyaofei_a.end.localeCompare(liyaofei_b.end));
  if(!liyaofei_open.length) return null;
  const {start:liyaofei_start,end:liyaofei_end,state:liyaofei_state}=liyaofei_open[0];
  const liyaofei_choices = liyaofei_open.filter(liyaofei_r=>liyaofei_r.start===liyaofei_start && liyaofei_r.end===liyaofei_end);
  const liyaofei_total = liyaofei_list => liyaofei_list.reduce((liyaofei_sum,liyaofei_r)=>liyaofei_sum+Number(liyaofei_r.remaining),0);
  return { start:liyaofei_start, end:liyaofei_end, state:liyaofei_state, choices:liyaofei_choices,
    remaining:liyaofei_total(liyaofei_choices), dayRemaining:liyaofei_total(liyaofei_open) };
}
