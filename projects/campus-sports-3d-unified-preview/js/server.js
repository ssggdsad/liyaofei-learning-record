// 李垚飞 · 24001010723 · 2026-12-01 整理
// Same-origin transport. Offline is selected only by a static host or its explicit mode marker.
import { addDays, businessDate } from './domain.js';
const SESSION='campus-motion.session';
const BASE_PAGES=new Set(['index.html','activities.html','activity-detail.html','venues.html','venue-detail.html','booking.html','bookings.html','profile.html','settings.html','admin.html','ai.html','ai-kb.html']);
let transient='';
export const token=()=>{try{return sessionStorage.getItem(SESSION)||transient;}catch{return transient;}};
export function keepSession(value=''){
  transient=value;
  try{value ? sessionStorage.setItem(SESSION,value) : sessionStorage.removeItem(SESSION);}catch{}
}
export const safeReturn=(target)=>{
  if(!target || typeof target!=='string') return 'profile.html';
  const leaf=target.split(/[?#]/,1)[0];
  return BASE_PAGES.has(leaf) ? target : 'profile.html';
};
export const signInUrl=()=> 'login.html?'+new URLSearchParams({return:safeReturn(location.pathname.split('/').pop()+location.search+location.hash)});
export class ApiError extends Error {
  constructor(status,message){super(message);this.status=status;}
}
export async function call(path,{method='GET',body,privateRoute=false,signal}={}){
  const headers={Accept:'application/json'};
  if(privateRoute && token()) headers.Authorization='Bearer '+token();
  if(body!==undefined && !(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body);}
  let response;
  try{response=await fetch('/api/'+path,{method,body,headers,signal,cache:'no-store',credentials:'same-origin'});}
  catch(error){if(error.name==='AbortError')throw error;throw new ApiError(0,'无法连接本机服务器，请检查全栈启动窗口。');}
  const result=await response.json().catch(()=>null);
  if(!response.ok || !result || result.code!==response.status) {
    if(response.status===401 && privateRoute)keepSession();
    throw new ApiError(response.status,result?.message||'接口暂不可用，请稍后重试。');
  }
  return result.data;
}
export async function siteMode(){
  try{
    const config=await call('config');
    if(config?.mode==='offline')return null;
    if(config?.mode!=='server')throw new Error('服务器模式配置无效。');
    return config;
  }catch(error){if(error.status===404)return null;throw error;}
}
const ORDER=['track','basketball-court','badminton-hall','fitness-center'];
const rank=id=>ORDER.includes(id)?ORDER.indexOf(id):99;
export const arrangeVenues=(items)=>[...items].sort((a,b)=>rank(a.id)-rank(b.id));
export const venueQuery=({q='',category='全部',open=''}={},signal)=>{
  const p=new URLSearchParams(); if(q.trim())p.set('q',q.trim());if(category!=='全部')p.set('category',category);if(open!=='')p.set('open',open);
  return call('venues'+(p.size?'?'+p:''),{signal}).then(arrangeVenues);
};
const ok=(message,record)=>({ok:true,message,record});
const daysBetween=(start,end)=>(Date.parse(end)-Date.parse(start))/86400000;
export async function createServerStore(config){
  const dateBase=config.date || businessDate();
  const membersDefault={joined:[],favorites:[]};
  let account=null, bookings=[], members=membersDefault, rawActivities=[], fires=new Set();
  const state={demoBaseDate:dateBase,profile:{displayName:'访客',studentId:'',preferredSports:[],notifications:false,weeklyRecords:[],summary:{weeklyMinutes:0,activeDays:0}},bookings:[],signedUpActivityIds:[],favoriteActivityIds:[]};
  const data={venues:{items:[]},activities:{items:[]},seedBookings:{slotOccupancy:[]}};
  const [venues,activities,occupancy]=await Promise.all([venueQuery(),call('activities'),call('availability')]);
  data.venues.items=venues;rawActivities=activities;
  if(token())try{
    [account,bookings,members]=await Promise.all([call('me',{privateRoute:true}),call('bookings',{privateRoute:true}),call('me/activities',{privateRoute:true})]);
  }catch(error){if(error.status!==401)throw error; account=null;bookings=[];members=membersDefault;}
  const sync=()=>{
    if(account)state.profile={...state.profile,...account};
    state.bookings=bookings;
    state.signedUpActivityIds=members.joined;state.favoriteActivityIds=members.favorites;
    data.activities.items=rawActivities.map(a=>({...a,dayOffset:daysBetween(dateBase,a.scheduledDate),enrolled:Math.max(0,a.enrolled-Number(members.joined.includes(a.id)))}));
  };
  const ownSlots=new Map();
  for(const b of bookings)if(b.status==='confirmed'){
    const key=[b.venueId,b.slotId,b.date].join('/');ownSlots.set(key,1+(ownSlots.get(key)||0));
  }
  data.seedBookings.slotOccupancy=occupancy.map(s=>({...s,dayOffset:daysBetween(dateBase,s.date),reserved:Math.max(0,s.reserved-(ownSlots.get([s.venueId,s.slotId,s.date].join('/'))||0))}));
  sync();
  const emit=()=>{sync();for(const fire of fires)fire();};
  const perform=async task=>{try{return await task();}catch(e){if(e.status===401 && !token()){
    return {ok:false,message:'请登录或重新登录后继续。',login:true};
  }return {ok:false,message:e.message||'操作未完成。'};}};
  const changeActivity=(id,key,selected)=>perform(async()=>{
    if(!account)return {ok:false,message:'请先登录。',login:true};
    members=await call('activities/'+encodeURIComponent(id)+'/'+key,{method:'PUT',privateRoute:true,body:{enabled:selected}});
    try{const fresh=await call('activities/'+encodeURIComponent(id));rawActivities=rawActivities.map(a=>a.id===id?fresh:a);}catch{
      if(key==='signup')rawActivities=rawActivities.map(a=>a.id===id?{...a,enrolled:a.enrolled+(selected?1:-1)}:a);
    }
    emit();return ok(key==='signup'?(selected?'报名成功':'已取消报名'):(selected?'已收藏':'已取消收藏'));
  });
  return {
    mode:'server',data,get dataset(){return data;},get state(){return state;},get user(){return account;},
    subscribe(fn){fires.add(fn);return ()=>fires.delete(fn);},
    venueQuery,
    async liyaofeiLoadDetail(liyaofeiKind,liyaofeiId){
      if(!/^[a-z0-9][a-z0-9-]{1,41}$/.test(liyaofeiId||''))return false;
      try{
        const liyaofeiItem=await call(liyaofeiKind+'/'+encodeURIComponent(liyaofeiId));
        if(liyaofeiKind==='activities'){
          rawActivities=[...rawActivities.filter(x=>x.id!==liyaofeiId),liyaofeiItem];sync();
        }else{
          data.venues.items=[...data.venues.items.filter(x=>x.id!==liyaofeiId),liyaofeiItem];
        }
        return true;
      }catch(liyaofeiError){if(liyaofeiError.status===404)return false;throw liyaofeiError;}
    },
    book(input){return perform(async()=>{
      const record=await call('bookings',{method:'POST',body:input,privateRoute:true});
      bookings=[record,...bookings];sync();return ok('预约已保存到本机数据库',record);
    });},
    cancelBooking(id){return perform(async()=>{
      const record=await call('bookings/'+encodeURIComponent(id)+'/cancel',{method:'PATCH',privateRoute:true});
      bookings=bookings.map(x=>x.id===id?record:x);emit();return ok('预约已取消',record);
    });},
    saveProfile(input){return perform(async()=>{
      account=await call('me',{method:'PUT',body:input,privateRoute:true});emit();return ok('设置已保存');
    });},
    changePassword(input){return perform(async()=>{
      await call('me/password',{method:'PUT',body:input,privateRoute:true});keepSession();return ok('密码已更新，请重新登录');
    });},
    toggleFavorite(id){return changeActivity(id,'favorite',!members.favorites.includes(id));},
    toggleSignup(id){return changeActivity(id,'signup',!members.joined.includes(id));},
  };
}
