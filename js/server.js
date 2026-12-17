// 李垚飞 | 24001010723 | 2026-12-15 | Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-01 整理；2026-12-05 扩展本地页面返回地址
// Same-origin transport. Offline is selected only by a static host or its explicit mode marker.
import { liyaofei_addDays,liyaofei_businessDate}from'./domain.js';
const liyaofei_SESSION='campus-motion.session';
const liyaofei_TAB_GROUP='campus-motion.tab-group';
const liyaofei_SIGNED_OUT='campus-motion.signed-out';
const liyaofei_ADMIN_PAGES=new Set(['admin.html','areas-admin.html','models-admin.html','events-admin.html','space-admin.html']);
const liyaofei_BASE_PAGES=new Set(['index.html','activities.html','activity-detail.html','venues.html','venue-detail.html','booking.html','bookings.html','profile.html','settings.html','ai.html','ai-kb.html','notices.html','arena.html','partners.html','space.html',...liyaofei_ADMIN_PAGES]);
let liyaofei_transient='';
       const liyaofei_token=()=>{try{return sessionStorage.getItem(liyaofei_SESSION)||liyaofei_transient;}catch{return liyaofei_transient;}};export{liyaofei_token};
// An opener can copy sessionStorage into a child tab. Share only a random logout marker,
// never the session itself, and never sign out a different, independently logged-in tab.
function liyaofei_clearTab(){
  liyaofei_transient='';
  try{sessionStorage.removeItem(liyaofei_SESSION);sessionStorage.removeItem(liyaofei_TAB_GROUP);}catch{}
}
function liyaofei_keepSession(liyaofei_value=''){
  let liyaofei_oldGroup;
  try { liyaofei_oldGroup=sessionStorage.getItem(liyaofei_TAB_GROUP); } catch {}
  liyaofei_clearTab();
  if(liyaofei_oldGroup){
    try{
      localStorage.setItem(liyaofei_SIGNED_OUT,liyaofei_oldGroup);
      localStorage.removeItem(liyaofei_SIGNED_OUT);
    }catch{}
  }
  if(!liyaofei_value)return;
  liyaofei_transient=liyaofei_value;
  try{
    const liyaofei_group=Array.from(crypto.getRandomValues(new Uint32Array(4)),liyaofei_n=>liyaofei_n.toString(16)).join('-');
    sessionStorage.setItem(liyaofei_TAB_GROUP,liyaofei_group);
    sessionStorage.setItem(liyaofei_SESSION,liyaofei_value);
  }catch{}
}export{liyaofei_keepSession};
       const liyaofei_safeReturn=(liyaofei_target)=>{
  if(!liyaofei_target||typeof liyaofei_target!=='string')return'profile.html';
  const liyaofei_leaf=liyaofei_target.split(/[?#]/,1)[0];
  return liyaofei_BASE_PAGES.has(liyaofei_leaf)?liyaofei_target:'profile.html';
};export{liyaofei_safeReturn};
export function liyaofei_adminDestination(liyaofei_target){
  return typeof liyaofei_target==='string' && liyaofei_ADMIN_PAGES.has(liyaofei_target.split(/[?#]/,1)[0]) ? liyaofei_target : null;
}
export function liyaofei_signInUrl(liyaofei_target=location.pathname.split('/').pop()+location.search+location.hash){
  const liyaofei_next=liyaofei_safeReturn(liyaofei_target);
  return (liyaofei_adminDestination(liyaofei_next)?'admin-login.html?':'login.html?')+new URLSearchParams({return:liyaofei_next});
}
// History can restore a document without re-running its login checks. Revalidate personal snapshots,
// and also recheck other pages if their tab switched accounts while the page was in the cache.
if (typeof window!=='undefined') {
  const liyaofei_recheck=new Set([...liyaofei_ADMIN_PAGES,'profile.html','settings.html','partners.html','activities.html','activity-detail.html','ai.html','ai-kb.html','booking.html','bookings.html','notices.html','space.html']);
  window.addEventListener('storage',liyaofei_ev=>{
    if(liyaofei_ev.key!==liyaofei_SIGNED_OUT||!liyaofei_ev.newValue)return;
    try{if(sessionStorage.getItem(liyaofei_TAB_GROUP)!==liyaofei_ev.newValue)return;}catch{return;}
    liyaofei_clearTab();
    if(liyaofei_privateView){
      const liyaofei_main=document.querySelector('main');
      if(liyaofei_main)liyaofei_main.hidden=true;
    }
    location.reload();
  });
  const liyaofei_privateView=liyaofei_recheck.has(location.pathname.split('/').pop()),liyaofei_initialSession=liyaofei_token();
  window.addEventListener('pagehide',liyaofei_ev=>{if(liyaofei_ev.persisted&&liyaofei_privateView){const liyaofei_main=document.querySelector('main');if(liyaofei_main)liyaofei_main.hidden=true;}});
  window.addEventListener('pageshow',liyaofei_ev=>{if(liyaofei_ev.persisted&&(liyaofei_privateView||liyaofei_initialSession!==liyaofei_token()))location.reload();});
}
       class liyaofei_apiError extends Error{
  constructor(liyaofei_status,liyaofei_message){super(liyaofei_message);this.status=liyaofei_status;}
}export{liyaofei_apiError};
// Console labels come from a fixed list. Query values, identifiers and server prose may be private.
const liyaofei_logRoots=new Set([
  'activities','admin','ai','area-slots','auth','availability','bookings','config',
  'game-scores','me','messages','partners','space','venues','watches',
]);
const liyaofei_logAuth=new Set(['login','register','admin-login']);
function liyaofei_consolePath(liyaofei_path){
  const [liyaofei_group,liyaofei_action]=String(liyaofei_path).split(/[?#]/,1)[0].split('/');
  if(!liyaofei_logRoots.has(liyaofei_group))return '/api/…';
  const liyaofei_base='/api/'+liyaofei_group;
  if(!liyaofei_action)return liyaofei_base;
  return liyaofei_base+'/'+(liyaofei_group==='auth'&&liyaofei_logAuth.has(liyaofei_action)?liyaofei_action:'…');
}
       async function liyaofei_call(liyaofei_path,{method:liyaofei_method='GET',body:liyaofei_body,privateRoute:liyaofei_privateRoute=false,signal:liyaofei_signal,idempotencyKey:liyaofei_key}={}){
  const liyaofei_headers={Accept:'application/json'};
  if (liyaofei_path==='game-scores' && liyaofei_method==='POST' && liyaofei_key) liyaofei_headers['Idempotency-Key']=liyaofei_key;
  const liyaofei_requestSession=liyaofei_privateRoute?liyaofei_token():'';
  if(liyaofei_requestSession)liyaofei_headers.Authorization='Bearer '+liyaofei_requestSession;
  // 设置 Content-Type: application/json，并用 JSON.stringify 序列化为 JSON 字符串
  if(liyaofei_body!==undefined&&!(liyaofei_body instanceof FormData)){liyaofei_headers['Content-Type']='application/json';liyaofei_body=JSON.stringify(liyaofei_body);}
  const liyaofei_logPath=liyaofei_consolePath(liyaofei_path);
  const liyaofei_logMethod=/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(liyaofei_method)?liyaofei_method:'OTHER';
  let liyaofei_response;
  // 通过 fetch 发送 HTTP 请求到后端 /api/... 接口
  try{liyaofei_response=await fetch('/api/'+liyaofei_path,{method:liyaofei_method,body:liyaofei_body,headers:liyaofei_headers,signal:liyaofei_signal,cache:'no-store',credentials:'same-origin'});}
  catch(liyaofei_error){
    if(liyaofei_error.name==='AbortError')throw liyaofei_error;
    console.error('[API]',liyaofei_logMethod,liyaofei_logPath,0,'连接失败');
    throw new liyaofei_apiError(0,'无法连接本机服务器，请检查全栈启动窗口。');
  }
  const liyaofei_result=await liyaofei_response.json().catch(()=>null);
  if(!liyaofei_response.ok||!liyaofei_result||liyaofei_result.code!==0){
    console.error('[API]',liyaofei_logMethod,liyaofei_logPath,liyaofei_response.status,'请求失败');
    if(liyaofei_response.status===401&&liyaofei_requestSession&&liyaofei_requestSession===liyaofei_token())liyaofei_keepSession();
    throw new liyaofei_apiError(liyaofei_response.status,liyaofei_result?.message||'接口暂不可用，请稍后重试。');
  }
  console.log('[API]',liyaofei_logMethod,liyaofei_logPath,liyaofei_response.status,{code:0,message:'ok'});
  return liyaofei_result.data;
}export{liyaofei_call};
       async function liyaofei_siteMode(){
  try{
    const liyaofei_config=await liyaofei_call('config');
    if(liyaofei_config?.mode==='offline')return null;
    if(liyaofei_config?.mode!=='server')throw new Error('服务器模式配置无效。');
    return liyaofei_config;
  }catch(liyaofei_error){if(liyaofei_error.status===404)return null;throw liyaofei_error;}
}export{liyaofei_siteMode};
const liyaofei_ORDER=['track','basketball-court','badminton-hall','fitness-center'];
const liyaofei_rank=liyaofei_id=>liyaofei_ORDER.includes(liyaofei_id)?liyaofei_ORDER.indexOf(liyaofei_id):99;
       const liyaofei_arrangeVenues=(liyaofei_items)=>[...liyaofei_items].sort((liyaofei_a,liyaofei_b)=>liyaofei_rank(liyaofei_a.id)-liyaofei_rank(liyaofei_b.id));export{liyaofei_arrangeVenues};
       const liyaofei_venueQuery=({q:liyaofei_q='',category:liyaofei_category='全部',open:liyaofei_open=''}={},liyaofei_signal)=>{
  const liyaofei_p=new URLSearchParams();if(liyaofei_q.trim())liyaofei_p.set('q',liyaofei_q.trim());if(liyaofei_category!=='全部')liyaofei_p.set('category',liyaofei_category);if(liyaofei_open!=='')liyaofei_p.set('open',liyaofei_open);
  return liyaofei_call('venues'+(liyaofei_p.toString()?'?'+liyaofei_p:''),{signal:liyaofei_signal}).then(liyaofei_arrangeVenues);
};export{liyaofei_venueQuery};
const liyaofei_ok=(liyaofei_message,liyaofei_record)=>({ok:true,message:liyaofei_message,record:liyaofei_record});
const liyaofei_daysBetween=(liyaofei_start,liyaofei_end)=>(Date.parse(liyaofei_end)-Date.parse(liyaofei_start))/86400000;
       async function liyaofei_createServerStore(liyaofei_config){
  const liyaofei_dateBase=liyaofei_config.date||liyaofei_businessDate();
  const liyaofei_membersDefault={joined:[],favorites:[]};
  let liyaofei_account=null,liyaofei_bookings=[],liyaofei_members=liyaofei_membersDefault,liyaofei_rawActivities=[],liyaofei_fires=new Set();
  const liyaofei_state={demoBaseDate:liyaofei_dateBase,profile:{displayName:'访客',studentId:'',preferredSports:[],notifications:false,weeklyRecords:[],summary:{weeklyMinutes:0,activeDays:0}},bookings:[],signedUpActivityIds:[],favoriteActivityIds:[]};
  const liyaofei_data={venues:{items:[]},activities:{items:[]},seedBookings:{slotOccupancy:[]}};
  const [liyaofei_venues,liyaofei_activities,liyaofei_occupancy]=await Promise.all([liyaofei_venueQuery(),liyaofei_call('activities'),liyaofei_call('availability')]);
  liyaofei_data.venues.items=liyaofei_venues;liyaofei_rawActivities=liyaofei_activities;
  if(liyaofei_token())try{
    [liyaofei_account,liyaofei_bookings,liyaofei_members]=await Promise.all([liyaofei_call('me',{privateRoute:true}),liyaofei_call('bookings',{privateRoute:true}),liyaofei_call('me/activities',{privateRoute:true})]);
  }catch(liyaofei_error){if(liyaofei_error.status!==401)throw liyaofei_error;liyaofei_account=null;liyaofei_bookings=[];liyaofei_members=liyaofei_membersDefault;}
  const liyaofei_sync=()=>{
    if(liyaofei_account)liyaofei_state.profile={...liyaofei_state.profile,...liyaofei_account};
    liyaofei_state.bookings=liyaofei_bookings;
    liyaofei_state.signedUpActivityIds=liyaofei_members.joined;liyaofei_state.favoriteActivityIds=liyaofei_members.favorites;
    liyaofei_data.activities.items=liyaofei_rawActivities.map((liyaofei_a                                                                                                   )=>({...liyaofei_a,dayOffset:liyaofei_daysBetween(liyaofei_dateBase,liyaofei_a.scheduledDate),enrolled:Math.max(0,liyaofei_a.enrolled-Number(liyaofei_members.joined.includes(liyaofei_a.id)))}));
  };
  const liyaofei_ownSlots=new Map();
  for(const liyaofei_b of liyaofei_bookings)if(liyaofei_b.status==='confirmed'){
    const liyaofei_key=[liyaofei_b.venueId,liyaofei_b.slotId,liyaofei_b.date].join('/');liyaofei_ownSlots.set(liyaofei_key,1+(liyaofei_ownSlots.get(liyaofei_key)||0));
  }
  liyaofei_data.seedBookings.slotOccupancy=liyaofei_occupancy.map((liyaofei_s                                                                                                             )=>({...liyaofei_s,dayOffset:liyaofei_daysBetween(liyaofei_dateBase,liyaofei_s.date),reserved:Math.max(0,liyaofei_s.reserved-(liyaofei_ownSlots.get([liyaofei_s.venueId,liyaofei_s.slotId,liyaofei_s.date].join('/'))||0))}));
  liyaofei_sync();
  const liyaofei_emit=()=>{liyaofei_sync();for(const liyaofei_fire of liyaofei_fires)liyaofei_fire();};
  const liyaofei_perform=async liyaofei_task=>{try{return await liyaofei_task();}catch(liyaofei_e){if(liyaofei_e.status===401&&!liyaofei_token()){
    return {ok:false,message:'请登录或重新登录后继续。',login:true};
  }return {ok:false,message:liyaofei_e.message||'操作未完成。'};}};
  const liyaofei_changeActivity=(liyaofei_id,liyaofei_key,liyaofei_selected)=>liyaofei_perform(async()=>{
    if(!liyaofei_account)return{ok:false,message:'请先登录。',login:true};
    liyaofei_members=await liyaofei_call('activities/'+encodeURIComponent(liyaofei_id)+'/'+liyaofei_key,{method:'PUT',privateRoute:true,body:{enabled:liyaofei_selected}});
    try{const liyaofei_fresh=await liyaofei_call('activities/'+encodeURIComponent(liyaofei_id));liyaofei_rawActivities=liyaofei_rawActivities.map(liyaofei_a=>liyaofei_a.id===liyaofei_id?liyaofei_fresh:liyaofei_a);}catch{
      if(liyaofei_key==='signup')liyaofei_rawActivities=liyaofei_rawActivities.map(liyaofei_a=>liyaofei_a.id===liyaofei_id?{...liyaofei_a,enrolled:liyaofei_a.enrolled+(liyaofei_selected?1:-1)}:liyaofei_a);
    }
    liyaofei_emit();return liyaofei_ok(liyaofei_key==='signup'?(liyaofei_selected?'报名成功':'已取消报名'):(liyaofei_selected?'已收藏':'已取消收藏'));
  });
  return {
    mode:'server',data:liyaofei_data,get dataset(){return liyaofei_data;},get state(){return liyaofei_state;},get user(){return liyaofei_account;},
    subscribe(liyaofei_fn){liyaofei_fires.add(liyaofei_fn);return()=>liyaofei_fires.delete(liyaofei_fn);},
    venueQuery:liyaofei_venueQuery,
    async liyaofeiLoadDetail(liyaofei_kind,liyaofei_id){
      if(!/^[a-z0-9][a-z0-9-]{1,41}$/.test(liyaofei_id||''))return false;
      try{
        const liyaofei_item=await liyaofei_call(liyaofei_kind+'/'+encodeURIComponent(liyaofei_id));
        if(liyaofei_kind==='activities'){
          liyaofei_rawActivities=[...liyaofei_rawActivities.filter(liyaofei_x=>liyaofei_x.id!==liyaofei_id),liyaofei_item];liyaofei_sync();
        }else{
          liyaofei_data.venues.items=[...liyaofei_data.venues.items.filter(liyaofei_x=>liyaofei_x.id!==liyaofei_id),liyaofei_item];
        }
        return true;
      }catch(liyaofei_error){if(liyaofei_error.status===404)return false;throw liyaofei_error;}
    },
    book(liyaofei_input){return liyaofei_perform(async()=>{
      const liyaofei_record=await liyaofei_call('bookings',{method:'POST',body:liyaofei_input,privateRoute:true});
      liyaofei_bookings=[liyaofei_record,...liyaofei_bookings];liyaofei_sync();return liyaofei_ok('预约已保存到本机数据库',liyaofei_record);
    });},
    cancelBooking(liyaofei_id){return liyaofei_perform(async()=>{
      const liyaofei_record=await liyaofei_call('bookings/'+encodeURIComponent(liyaofei_id)+'/cancel',{method:'PATCH',privateRoute:true});
      liyaofei_bookings=liyaofei_bookings.map(liyaofei_x=>liyaofei_x.id===liyaofei_id?liyaofei_record:liyaofei_x);liyaofei_emit();return liyaofei_ok('预约已取消',liyaofei_record);
    });},
    saveProfile(liyaofei_input){return liyaofei_perform(async()=>{
      liyaofei_account=await liyaofei_call('me',{method:'PUT',body:liyaofei_input,privateRoute:true});liyaofei_emit();return liyaofei_ok('设置已保存');
    });},
    changePassword(liyaofei_input){return liyaofei_perform(async()=>{
      await liyaofei_call('me/password',{method:'PUT',body:liyaofei_input,privateRoute:true});liyaofei_keepSession();return liyaofei_ok('密码已更新，请重新登录');
    });},
    toggleFavorite(liyaofei_id){return liyaofei_changeActivity(liyaofei_id,'favorite',!liyaofei_members.favorites.includes(liyaofei_id));},
    toggleSignup(liyaofei_id){return liyaofei_changeActivity(liyaofei_id,'signup',!liyaofei_members.joined.includes(liyaofei_id));},
  };
}export{liyaofei_createServerStore};
