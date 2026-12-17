// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
import { liyaofei_call, liyaofei_token, liyaofei_siteMode } from '../server.js';
import { liyaofei_equipment, liyaofei_examples, liyaofei_gameFor, liyaofei_readLocation, liyaofei_link, liyaofei_getSlots, liyaofei_getVenuePart, liyaofei_canBook, liyaofei_aggregate, liyaofei_states, liyaofei_colors } from '../atlas/liyaofei_area.js';
import { liyaofei_href } from './area-schedule.js';
import { liyaofei_addDays } from '../domain.js';
import { liyaofei_games, liyaofei_round, liyaofei_roundId, liyaofei_saveable } from '../atlas/liyaofei_games.js';
import { liyaofei_basketBand } from '../atlas/liyaofei_basket.js';
import { liyaofei_gymBand } from '../atlas/liyaofei_athletics.js';
import {liyaofei_createArcadeSurface} from '../atlas/liyaofei_arcade.js';
import { liyaofei_readAtmosphere, liyaofei_readLightState, liyaofei_syncDocumentLight, liyaofei_writeAtmosphere, liyaofei_writeLightState } from '../atlas/liyaofei_lighting.js';
import { liyaofei_initMotion } from '../liyaofei_motion.js';

const liyaofei_find = liyaofei_key => document.querySelector(`[data-${liyaofei_key}]`);
const liyaofei_text = (liyaofei_key,liyaofei_value) => {const liyaofei_el=liyaofei_find(liyaofei_key); if(liyaofei_el.textContent!==liyaofei_value)liyaofei_el.textContent=liyaofei_value;};
const liyaofei_stage=liyaofei_find('stage'), liyaofei_select=liyaofei_find('venue-select'), liyaofei_slot=liyaofei_find('slot');
const liyaofei_surface = liyaofei_createArcadeSurface(liyaofei_find('arcade-surface'));
const liyaofei_sel=liyaofei_readLocation(location.search);
let liyaofei_venues=[],liyaofei_venue,liyaofei_code='',liyaofei_live=false;
let liyaofei_partnerPosts=[];
let liyaofei_areas=[],liyaofei_rows=[],liyaofei_busy=false,liyaofei_error='',liyaofei_view='overhead',liyaofei_modelMode='course',liyaofei_scene=null;
let liyaofei_venueRequest,liyaofei_slotRequest,liyaofei_frameId=0,liyaofei_roundNow=null,liyaofei_result=null,liyaofei_saving=false;
let liyaofei_roundSeq=0,liyaofei_saveDone=false,liyaofei_eq='',liyaofei_badSelection=false;
let liyaofei_roundKey='';
const liyaofei_canPlay=()=>Boolean(liyaofei_venue && liyaofei_code &&
  (liyaofei_code==='basket' ? liyaofei_scene && liyaofei_stage.dataset.renderer==='three' :
    liyaofei_stage.dataset.renderer!=='loading' && liyaofei_surface.supports(liyaofei_code)));
const liyaofei_facilities=()=>liyaofei_equipment[liyaofei_code]||[];
function liyaofei_btn(liyaofei_key,liyaofei_value,liyaofei_name) {
  const liyaofei_b=document.createElement('button');liyaofei_b.type='button';liyaofei_b.dataset[liyaofei_key]=liyaofei_value;liyaofei_b.textContent=liyaofei_name;return liyaofei_b;
}
function liyaofei_syncLinks(){
  history.replaceState(null,'',liyaofei_link('arena',liyaofei_sel) + (new URLSearchParams(location.search).get('view')==='flat'?'&view=flat':''));
  liyaofei_find('campus').href=liyaofei_link('index',liyaofei_sel)+'#liyaofei_reserve';
  liyaofei_find('venue-detail').href=liyaofei_sel.venueId?liyaofei_href('venue-detail.html',liyaofei_sel):'venues.html';
}
function liyaofei_refreshControls(){
  const liyaofei_three=liyaofei_stage.dataset.renderer==='three', liyaofei_playing=Boolean(liyaofei_roundNow || liyaofei_result);
  for(const liyaofei_b of document.querySelectorAll('[data-view]')){liyaofei_b.disabled=!liyaofei_three || liyaofei_playing;liyaofei_b.setAttribute('aria-pressed',String(liyaofei_b.dataset.view===liyaofei_view));}
  liyaofei_find('walkbar').hidden=!liyaofei_three||liyaofei_playing;
  liyaofei_find('start-game').disabled=!liyaofei_canPlay() || liyaofei_saving;
  liyaofei_find('retry-game').disabled=!liyaofei_canPlay() || liyaofei_saving;
  liyaofei_find('game-panel').hidden=!liyaofei_code;
  liyaofei_find('two-player-label').hidden=liyaofei_code!=='badminton'||liyaofei_playing;
  liyaofei_find('facilities-panel').hidden=liyaofei_modelMode==='model' || !liyaofei_facilities().length || liyaofei_playing;
  liyaofei_stage.dataset.viewMode=liyaofei_playing?'game':liyaofei_view;
  liyaofei_text('camera-help',liyaofei_view==='walk'?'横拖转向，用箭头或 WASD 行走。':'横拖旋转，竖滑页面。');
  liyaofei_text('model-label',liyaofei_playing?'挑战专用课程场景':liyaofei_modelMode==='model'?'管理员上传模型':'课程示意场景');
  liyaofei_select.disabled=liyaofei_saving;
  const liyaofei_lightBox=liyaofei_find('arena-lighting');
  if(liyaofei_lightBox)liyaofei_lightBox.hidden=!liyaofei_three;
  liyaofei_syncLightUi();
  liyaofei_stage.querySelector('canvas').tabIndex=liyaofei_three&&!liyaofei_playing?0:-1;
}
function liyaofei_syncLightUi(){
  const liyaofei_mode=liyaofei_scene?.atmosphere || liyaofei_readAtmosphere();
  const liyaofei_saved=liyaofei_readLightState();
  const liyaofei_on=liyaofei_scene ? liyaofei_scene.lightsEnabled : liyaofei_saved.on;
  const liyaofei_lvl=liyaofei_scene ? liyaofei_scene.lightLevel : liyaofei_saved.level;
  const liyaofei_shown=liyaofei_on ? liyaofei_lvl : 0;
  for(const liyaofei_b of document.querySelectorAll('[data-arena-atmo]'))liyaofei_b.setAttribute('aria-pressed',String(liyaofei_b.dataset.arenaAtmo===liyaofei_mode));
  const liyaofei_toggle=liyaofei_find('light-toggle');
  if(liyaofei_toggle){liyaofei_toggle.setAttribute('aria-pressed',String(liyaofei_on));liyaofei_toggle.textContent=liyaofei_on?'灯光 · 开':'灯光 · 关';}
  const liyaofei_range=liyaofei_find('light-range');
  if(liyaofei_range){liyaofei_range.value=String(liyaofei_shown);liyaofei_range.style.setProperty('--liyaofei_pct',liyaofei_shown+'%');}
  const liyaofei_pct=liyaofei_find('light-pct');
  if(liyaofei_pct)liyaofei_pct.textContent=liyaofei_shown+'%';
  liyaofei_syncDocumentLight(liyaofei_mode,liyaofei_on,liyaofei_lvl);
}
function liyaofei_rebuildFields(){
  const liyaofei_options=new Map();
  for(const liyaofei_r of liyaofei_rows) if(!liyaofei_options.has(String(liyaofei_r.slotId)))liyaofei_options.set(String(liyaofei_r.slotId),liyaofei_r);
  const liyaofei_choices=[...liyaofei_options.values()].sort((liyaofei_a,liyaofei_b)=>liyaofei_a.start.localeCompare(liyaofei_b.start));
  const liyaofei_missingSlot=Boolean(liyaofei_sel.slotId && liyaofei_choices.length && !liyaofei_options.has(liyaofei_sel.slotId));
  if(liyaofei_missingSlot)liyaofei_badSelection=true;
  if(!liyaofei_sel.slotId && liyaofei_choices.length)liyaofei_sel.slotId=String(liyaofei_choices[0].slotId);
  liyaofei_slot.replaceChildren(...liyaofei_choices.map(liyaofei_r=>new Option(`${liyaofei_r.start}–${liyaofei_r.end} ${liyaofei_r.label||''}`,String(liyaofei_r.slotId))));
  if(!liyaofei_options.size)liyaofei_slot.add(new Option(liyaofei_busy?'正在读取':'暂无时段',''));
  if(liyaofei_missingSlot)liyaofei_slot.add(new Option('原时段已失效，请重选',liyaofei_sel.slotId),0);
  liyaofei_slot.disabled=!liyaofei_options.size;liyaofei_slot.value=liyaofei_sel.slotId;
  if(!liyaofei_sel.areaId && liyaofei_areas.length)liyaofei_sel.areaId=String(liyaofei_areas[0].id);
  if(!liyaofei_busy && !liyaofei_error && liyaofei_areas.length && !liyaofei_areas.some(liyaofei_a=>String(liyaofei_a.id)===liyaofei_sel.areaId)){
    liyaofei_sel.areaId='';liyaofei_badSelection=true;
  }
}
function liyaofei_partnerCard(){
  if(!liyaofei_live || !liyaofei_venue)return null;
  const liyaofei_match=liyaofei_p=>liyaofei_p.status==='open' && Number(liyaofei_p.guestRemaining)>0 && String(liyaofei_p.venueId)===String(liyaofei_venue.id);
  const liyaofei_hit=liyaofei_partnerPosts.find(liyaofei_p=>liyaofei_match(liyaofei_p) && (!liyaofei_sel.areaId || String(liyaofei_p.areaId)===String(liyaofei_sel.areaId)) && (!liyaofei_sel.date || String(liyaofei_p.date)===String(liyaofei_sel.date)))
    || liyaofei_partnerPosts.find(liyaofei_p=>liyaofei_match(liyaofei_p) && (!liyaofei_sel.areaId || String(liyaofei_p.areaId)===String(liyaofei_sel.areaId)))
    || liyaofei_partnerPosts.find(liyaofei_match);
  if(!liyaofei_hit)return null;
  const liyaofei_card=document.createElement('div');
  liyaofei_card.className='liyaofei_partner-card';
  liyaofei_card.dataset.partnerCard='';
  const liyaofei_glow=document.createElement('span');
  liyaofei_glow.className='liyaofei_partner-glow';
  liyaofei_glow.setAttribute('aria-hidden','true');
  const liyaofei_copy=document.createElement('div');
  const liyaofei_title=document.createElement('strong');
  liyaofei_title.textContent=`缺人拼场 · ${liyaofei_hit.sport||'同场运动'}`;
  const liyaofei_meta=document.createElement('p');
  liyaofei_meta.textContent=`${liyaofei_hit.areaName||''} · ${liyaofei_hit.start||''}–${liyaofei_hit.end||''} · 还差 ${Number(liyaofei_hit.guestRemaining)} 人`;
  liyaofei_copy.append(liyaofei_title,liyaofei_meta);
  const liyaofei_join=document.createElement('a');
  liyaofei_join.className='liyaofei_button liyaofei_button-secondary';
  liyaofei_join.href=liyaofei_link('partners',liyaofei_sel);
  liyaofei_join.textContent='查看 / 加入';
  liyaofei_card.append(liyaofei_glow,liyaofei_copy,liyaofei_join);
  return liyaofei_card;
}

function liyaofei_renderAreas(){
  const liyaofei_status=new Map(), liyaofei_list=liyaofei_find('areas');
  const liyaofei_current=liyaofei_rows.filter(liyaofei_r=>String(liyaofei_r.slotId)===liyaofei_sel.slotId);
  const liyaofei_focus=document.activeElement?.dataset.listArea;
  liyaofei_list.replaceChildren(...liyaofei_areas.map((liyaofei_a,liyaofei_i)=>{
    const liyaofei_id=String(liyaofei_a.id),liyaofei_state=liyaofei_a.open===false?'closed':liyaofei_aggregate(liyaofei_current.filter(liyaofei_r=>String(liyaofei_r.areaId)===liyaofei_id));
    liyaofei_status.set(liyaofei_id,liyaofei_state);
    const liyaofei_b=liyaofei_btn('listArea',liyaofei_id,`${liyaofei_i+1} · ${liyaofei_a.name}`),liyaofei_small=document.createElement('small'),liyaofei_name=document.createElement('span');
    liyaofei_name.textContent=liyaofei_b.textContent;liyaofei_small.textContent=liyaofei_states[liyaofei_state];liyaofei_b.replaceChildren(liyaofei_name,liyaofei_small);
    liyaofei_b.setAttribute('aria-pressed',String(liyaofei_sel.areaId===liyaofei_id));liyaofei_b.style.setProperty('--liyaofei_pin',liyaofei_colors[liyaofei_state]);return liyaofei_b;
  }));
  if(liyaofei_focus)[...liyaofei_list.children].find(liyaofei_el=>liyaofei_el.dataset.listArea===liyaofei_focus)?.focus({preventScroll:true});
  const liyaofei_area=liyaofei_areas.find(liyaofei_a=>String(liyaofei_a.id)===liyaofei_sel.areaId),liyaofei_row=liyaofei_current.find(liyaofei_r=>String(liyaofei_r.areaId)===liyaofei_sel.areaId);
  const liyaofei_detail=liyaofei_find('area-detail');liyaofei_detail.replaceChildren();
  if(liyaofei_area){
    const liyaofei_h=document.createElement('strong'),liyaofei_p=document.createElement('p');liyaofei_h.textContent=liyaofei_area.name+' · 编号 '+liyaofei_area.id;
    liyaofei_p.textContent=liyaofei_row?`${liyaofei_row.start}–${liyaofei_row.end} · ${liyaofei_states[liyaofei_status.get(liyaofei_sel.areaId)]} · 剩余 ${liyaofei_row.remaining} / ${liyaofei_row.capacity}`:'所选日期和时段暂无名额记录。';liyaofei_detail.append(liyaofei_h,liyaofei_p);
  }
  const liyaofei_partner=liyaofei_partnerCard();
  if(liyaofei_partner)liyaofei_detail.append(liyaofei_partner);
  const liyaofei_book=liyaofei_find('book');liyaofei_book.hidden=liyaofei_busy||Boolean(liyaofei_error)||!liyaofei_area||liyaofei_area.open===false||!liyaofei_canBook(liyaofei_row);
  liyaofei_book.textContent=liyaofei_row?.state==='late'?'核对补约与签到 →':'核对区域预约 →';
  if(liyaofei_book.hidden)liyaofei_book.removeAttribute('href');else liyaofei_book.href=liyaofei_link('booking',liyaofei_sel);
  liyaofei_text('data-status',liyaofei_error || (liyaofei_busy?'正在读取区域时段…':!liyaofei_live?'离线课程示意。连接业务服务后可查看区域名额。':liyaofei_badSelection?'链接中的区域或时段已无记录，请重新选择。':liyaofei_areas.length?'课程数据库 · 当前日期与时段':'该场馆尚未配置可预约区域。'));
  liyaofei_scene?.setAreas(liyaofei_areas,liyaofei_status,liyaofei_sel.areaId);liyaofei_syncLinks();
}
async function liyaofei_loadAvailability(){
  liyaofei_slotRequest?.abort();const liyaofei_request=new AbortController();liyaofei_slotRequest=liyaofei_request;
  liyaofei_rows=[];liyaofei_busy=Boolean(liyaofei_live&&liyaofei_venue);liyaofei_error='';liyaofei_badSelection=false;liyaofei_rebuildFields();liyaofei_renderAreas();
  if(!liyaofei_live||!liyaofei_venue)return;
  const [liyaofei_as,liyaofei_ss,liyaofei_ps]=await Promise.allSettled([liyaofei_getVenuePart(liyaofei_venue.id,'areas',liyaofei_request.signal),liyaofei_getSlots(liyaofei_venue.id,liyaofei_sel.date,liyaofei_request.signal),liyaofei_call('partners',{privateRoute:Boolean(liyaofei_token())})]);
  if(liyaofei_request.signal.aborted)return;
  liyaofei_busy=false;
  liyaofei_areas=liyaofei_as.status==='fulfilled' && Array.isArray(liyaofei_as.value)?liyaofei_as.value:[];
  liyaofei_rows=liyaofei_ss.status==='fulfilled' && Array.isArray(liyaofei_ss.value)?liyaofei_ss.value:[];
  liyaofei_partnerPosts=liyaofei_ps.status==='fulfilled' && Array.isArray(liyaofei_ps.value)?liyaofei_ps.value:[];
  if(liyaofei_as.status==='rejected'||liyaofei_ss.status==='rejected')liyaofei_error='区域或时段读取失败，请刷新名额重试。';
  liyaofei_rebuildFields();liyaofei_renderAreas();
}
function liyaofei_pick(liyaofei_kind,liyaofei_id){
  if(liyaofei_kind==='area'){
    if(!liyaofei_areas.some(liyaofei_x=>String(liyaofei_x.id)===liyaofei_id))return;
    liyaofei_badSelection=false;liyaofei_sel.areaId=liyaofei_id;liyaofei_renderAreas();
    if(matchMedia('(max-width:780px)').matches)liyaofei_find('area-detail').scrollIntoView({block:'nearest'});
  }else{
    const liyaofei_item=liyaofei_facilities().find(liyaofei_x=>liyaofei_x[0]===liyaofei_id);if(!liyaofei_item)return;
    liyaofei_eq=liyaofei_id;liyaofei_text('facility-info',liyaofei_item[1]+' · '+liyaofei_item[2]);
    liyaofei_find('demo').hidden=liyaofei_code===''||liyaofei_id!==liyaofei_facilities()[0][0]||!liyaofei_scene;
    for(const liyaofei_b of liyaofei_find('facilities').children)liyaofei_b.setAttribute('aria-pressed',String(liyaofei_b.dataset.facility===liyaofei_eq));
    if(matchMedia('(max-width:780px)').matches)liyaofei_find('facility-info').scrollIntoView({block:'nearest'});
  }
}
function liyaofei_fallback(liyaofei_message){
  if(liyaofei_code==='basket' && (liyaofei_roundNow || liyaofei_result)){
    if(liyaofei_roundNow)liyaofei_end();
    liyaofei_focusGame(false);
  }
  liyaofei_scene?.dispose();liyaofei_scene=null;liyaofei_stage.dataset.renderer='flat';
  if(liyaofei_code==='basket')liyaofei_text('game-instructions','投篮需要 3D 显示支持。可切换到田径场、羽毛球馆或健身房进行平面挑战。');
  else if(liyaofei_code && !liyaofei_surface.supports(liyaofei_code))liyaofei_text('game-instructions','此浏览器无法绘制挑战画面，请换用支持 Canvas 的浏览器。');
  liyaofei_text('model-note',liyaofei_message+' 仍可使用区域列表和预约入口。');liyaofei_refreshControls();
}
async function liyaofei_openVenue(liyaofei_id){
  liyaofei_venueRequest?.abort();liyaofei_slotRequest?.abort();liyaofei_exit();liyaofei_scene?.dispose();liyaofei_scene=null;
  const liyaofei_request=new AbortController();liyaofei_venueRequest=liyaofei_request;
  liyaofei_venue=liyaofei_venues.find(liyaofei_x=>String(liyaofei_x.id)===liyaofei_id);
  liyaofei_code=liyaofei_gameFor(liyaofei_venue);liyaofei_select.value=liyaofei_id;liyaofei_areas=[];liyaofei_partnerPosts=[];liyaofei_modelMode='course';liyaofei_view='overhead';liyaofei_eq='';
  liyaofei_stage.dataset.renderer='loading';liyaofei_find('date').value=liyaofei_sel.date;
  liyaofei_text('venue-title',liyaofei_venue?.name||'未找到场馆');liyaofei_text('location',liyaofei_venue?.location||'');liyaofei_text('model-note','正在准备场馆…');liyaofei_text('facility-info','选择一处设施查看介绍。');liyaofei_find('demo').hidden=true;
  liyaofei_find('facilities').replaceChildren(...liyaofei_facilities().map(([liyaofei_k,liyaofei_name])=>liyaofei_btn('facility',liyaofei_k,liyaofei_name)));
  const liyaofei_game=liyaofei_games[liyaofei_code];
  if(liyaofei_game){liyaofei_text('game-title',liyaofei_game.title);liyaofei_text('game-instructions', liyaofei_handheld.matches ? {
      basket:'在场内左右滑动瞄准，按住投篮键蓄力再松开。绿区为建议力度。',
      badminton:'左右移动，跳起挥拍扣杀。双人模式可横屏分侧操作，先得 7 分获胜。',
      run:'交替点按左右脚加速，靠近栏架时点跨栏。',
      gym:'点一下下蹲，左右调整重心，在绿色区间内点顶起。'
    }[liyaofei_code] : liyaofei_game.instructions);liyaofei_text('game-note',liyaofei_live?'游戏成绩与现实运动记录分开保存。':'离线试玩，成绩只在本轮显示。');}
  liyaofei_refreshControls();liyaofei_loadAvailability();
  if(!liyaofei_venue){liyaofei_error='所选场馆不存在，请从场馆列表重新选择。';liyaofei_renderAreas();liyaofei_fallback('所选场馆不存在或已移除。');return;}
  if(new URLSearchParams(location.search).get('view')==='flat'){liyaofei_fallback('已切换为平面导览。');return;}
  // A slow model service never delays area availability or the built-in course scene.
  const liyaofei_cfg=liyaofei_live?liyaofei_getVenuePart(liyaofei_id,'model',liyaofei_request.signal).then(liyaofei_value=>({value:liyaofei_value}),()=>({failed:true})):Promise.resolve({value:null});
  try{
    const {liyaofei_makeArena}=await import('../atlas/liyaofei_arena_scene.js');if(liyaofei_request.signal.aborted)return;
    liyaofei_scene=liyaofei_makeArena(liyaofei_stage,liyaofei_code,{facilities:liyaofei_facilities(),onPick:liyaofei_pick,onLost:()=>liyaofei_fallback('WebGL 连接中断。')});
    liyaofei_stage.dataset.renderer='three';liyaofei_refreshControls();liyaofei_renderAreas();
  }catch{if(!liyaofei_request.signal.aborted)liyaofei_fallback('此浏览器暂时无法显示 3D。');return;}
  const liyaofei_meta=await liyaofei_cfg;if(liyaofei_request.signal.aborted||!liyaofei_scene)return;
  if(!liyaofei_meta.value){
    liyaofei_text('model-note',liyaofei_meta.failed?'模型配置读取失败。当前显示课程示意，可继续查看区域。':liyaofei_code?'当前展示课程设计的场地与设施；区域标记用于定位业务记录。':'该场馆暂无模型，可在区域列表中选择时段。');
    if(!liyaofei_code)liyaofei_fallback('暂无可浏览的模型。');return;
  }
  try{await liyaofei_scene.load(liyaofei_meta.value,liyaofei_request.signal);if(liyaofei_request.signal.aborted||!liyaofei_scene)return;
    liyaofei_modelMode='model';liyaofei_text('model-note','管理员上传的场馆模型。点击已映射的模型部件可定位业务区域；内部结构取决于上传文件。');liyaofei_refreshControls();
  }catch{if(liyaofei_request.signal.aborted)return;
    if(!liyaofei_code){liyaofei_fallback('上传模型加载失败，请联系管理员检查 GLB。');return;}
    liyaofei_text('model-note','上传模型加载失败，请联系管理员检查 GLB。当前显示独立的课程示意场景，区域预约仍可使用。');
  }
}
function liyaofei_updateGame(liyaofei_now){
  if(!liyaofei_roundNow || liyaofei_roundNow.paused)return;
  const liyaofei_f=liyaofei_roundNow.frame(liyaofei_now);
  liyaofei_text('score',String(liyaofei_f.score));liyaofei_text('time',String(Math.ceil(liyaofei_f.remaining/1000)));
  if (liyaofei_handheld.matches && (liyaofei_code === 'run' || liyaofei_code === 'gym')) {
    liyaofei_f.cue = liyaofei_f.cue.replace('W / 空格','点跨栏').replace('空格 / ↑','点顶起')
      .replace('按 A 向左','点重心左移').replace('按 D 向右','点重心右移')
      .replace('A / D', liyaofei_code === 'run' ? '左右脚' : '左右键');
  }
  liyaofei_text('cue',liyaofei_f.cue);
  if (liyaofei_code === 'basket' || liyaofei_code === 'gym') {
    liyaofei_find('needle').style.left = (100 * (liyaofei_f.charge || 0)) + '%';
  }
  if(liyaofei_code==='basket')liyaofei_scene?.gameFrame(liyaofei_f);
  else liyaofei_surface.draw(liyaofei_f);
  if(liyaofei_f.over){liyaofei_end();return;}
  liyaofei_frameId=requestAnimationFrame(liyaofei_updateGame);
}
const liyaofei_handheld = matchMedia('(max-width: 780px), (pointer: coarse) and (max-width: 1100px)');
let liyaofei_returnY = 0;
function liyaofei_focusGame(liyaofei_enabled) {
  const liyaofei_body = document.body;
  if (liyaofei_enabled === liyaofei_body.hasAttribute('data-challenge')) return;
  if (liyaofei_enabled) liyaofei_returnY = scrollY;
  liyaofei_body.toggleAttribute('data-challenge', liyaofei_enabled);
  for (const liyaofei_node of document.querySelectorAll('body > header,body > footer,.liyaofei_arena_head,.liyaofei_arena_booking,.liyaofei_copilot')) {
    liyaofei_node.inert = liyaofei_enabled;
  }
  if (!liyaofei_enabled) window.scrollTo({top: liyaofei_returnY, behavior: 'instant'});
}
function liyaofei_pauseGame(liyaofei_pause) {
  if(!liyaofei_roundNow || liyaofei_roundNow.paused===liyaofei_pause)return;
  if(liyaofei_pause){
    liyaofei_clearControls();
    liyaofei_roundNow.pause(performance.now());
    cancelAnimationFrame(liyaofei_frameId);
  }else{
    liyaofei_roundNow.resume(performance.now());
  }
  liyaofei_stage.toggleAttribute('data-paused',liyaofei_pause);
  liyaofei_text('pause-game',liyaofei_pause?'继续':'暂停');
  for(const liyaofei_b of liyaofei_find('inputs').querySelectorAll('button'))liyaofei_b.disabled=liyaofei_pause;
  if(liyaofei_pause)liyaofei_text('cue','已暂停，点继续返回本轮');
  else {
    liyaofei_updateGame(performance.now());
    if(liyaofei_roundNow)liyaofei_find('inputs').firstElementChild?.focus({preventScroll:true});
  }
}
function liyaofei_start(){
  if(!liyaofei_canPlay()||liyaofei_saving||liyaofei_roundNow)return;
  liyaofei_roundKey=liyaofei_roundId();
  liyaofei_text('pause-game','暂停');
  liyaofei_stage.removeAttribute('data-paused');
  cancelAnimationFrame(liyaofei_frameId);liyaofei_roundSeq++;liyaofei_result=null;liyaofei_saveDone=false;
  liyaofei_clearControls();liyaofei_dual=liyaofei_code==='badminton'&&liyaofei_find('two-player').checked;
  liyaofei_roundNow=liyaofei_round(liyaofei_code,performance.now(),Math.random,{twoPlayer:liyaofei_dual});
  if (liyaofei_handheld.matches) liyaofei_focusGame(true);
  liyaofei_scene?.play(true);liyaofei_surface.show(liyaofei_code);
  liyaofei_stage.dataset.game=liyaofei_code;liyaofei_find('hud').hidden=false;
  liyaofei_stage.parentElement.dataset.sportName = liyaofei_games[liyaofei_code].title;
  liyaofei_text('hud-game',liyaofei_games[liyaofei_code].title);
  liyaofei_find('results').hidden=true;liyaofei_find('live-game').hidden=false;liyaofei_find('start-game').hidden=true;liyaofei_find('public').checked=false;
  const liyaofei_band=liyaofei_code==='basket'?liyaofei_basketBand:liyaofei_code==='gym'?liyaofei_gymBand:null;
  const liyaofei_meter=liyaofei_find('meter');
  liyaofei_meter.hidden=!liyaofei_band;
  if(liyaofei_band){
    liyaofei_meter.style.setProperty('--liyaofei_band-low',(liyaofei_band.low*100)+'%');
    liyaofei_meter.style.setProperty('--liyaofei_band-high',(liyaofei_band.high*100)+'%');
    liyaofei_meter.setAttribute('aria-label',liyaofei_code==='gym'?'保持重心，深度在绿区内顶起':'绿色区间为建议力度，需同时瞄准篮筐');
  }
  const liyaofei_actions = [...liyaofei_games[liyaofei_code].actions];
  if (liyaofei_dual) {
    liyaofei_actions.push(...liyaofei_actions.map(([liyaofei_id, liyaofei_label]) => ['p2-'+liyaofei_id, liyaofei_label]));
  }
  liyaofei_find('inputs').toggleAttribute('data-dual', liyaofei_dual);
  liyaofei_find('inputs').replaceChildren(...liyaofei_actions.map(([liyaofei_action,liyaofei_name])=>{
    const liyaofei_b=liyaofei_btn('gameAction',liyaofei_action,liyaofei_name);
    if (liyaofei_dual) {
      const liyaofei_player = liyaofei_action.startsWith('p2-') ? 'P2' : 'P1';
      liyaofei_b.dataset.player = liyaofei_player;
      liyaofei_b.setAttribute('aria-label', liyaofei_player + ' ' + liyaofei_name);
    }
    const liyaofei_keys={'p2-left':'ArrowLeft','p2-right':'ArrowRight','p2-jump':'ArrowUp','p2-hit':'Enter',left:'A',right:'D',down:'ArrowDown',jump:'W',hit:'J Space',up:'ArrowUp Space',hold:'Space'};
    liyaofei_b.setAttribute('aria-keyshortcuts',liyaofei_keys[liyaofei_action]);
    liyaofei_b.title=liyaofei_keys[liyaofei_action];return liyaofei_b;
  }));
  liyaofei_refreshControls();liyaofei_updateGame(performance.now());liyaofei_find('inputs').firstElementChild?.focus({preventScroll:true});

}
function liyaofei_end(){
  if(!liyaofei_roundNow)return;const liyaofei_final=liyaofei_roundNow.frame(performance.now());liyaofei_roundNow.stop();liyaofei_roundNow=null;cancelAnimationFrame(liyaofei_frameId);
  liyaofei_result={venueId:liyaofei_venue.id,game:liyaofei_code,score:liyaofei_final.score};liyaofei_text('score',String(liyaofei_final.score));liyaofei_text('time',String(Math.ceil(liyaofei_final.remaining/1000)));
  liyaofei_clearControls();liyaofei_stage.removeAttribute('data-paused');
  liyaofei_find('live-game').hidden=true;liyaofei_find('results').hidden=false;
  const liyaofei_match=liyaofei_code==='badminton'? ' · 局分 '+liyaofei_final.liyaofei_points.join(' ∶ '):'';
  liyaofei_text('result',liyaofei_dual ? '双人对局 · P1 对 P2'+liyaofei_match :
    `本轮 ${liyaofei_final.score} 分 · 有效命中 ${liyaofei_final.hits} 次`+liyaofei_match);
  const liyaofei_allowed=liyaofei_live&&liyaofei_saveable(liyaofei_result,liyaofei_dual);
  liyaofei_text('save-status',liyaofei_dual?'双人对局只显示局分，不计入单人榜。':!liyaofei_live?'离线试玩无法保存到个人空间。':
    !liyaofei_allowed?'本轮没有得分，重新挑战后可保存成绩。':'本轮尚未保存。');
  liyaofei_find('save-score').disabled=liyaofei_find('public').disabled=!liyaofei_allowed;
  liyaofei_find('login').hidden=true;liyaofei_refreshControls();
  liyaofei_find('retry-game').focus({preventScroll:true});
}
function liyaofei_exit(){
  if(liyaofei_saving)return;
  liyaofei_clearControls();liyaofei_stage.removeAttribute('data-paused');liyaofei_surface.show('');
  const liyaofei_wasPlaying=Boolean(liyaofei_roundNow||liyaofei_result);liyaofei_roundSeq++;liyaofei_roundNow=null;liyaofei_result=null;cancelAnimationFrame(liyaofei_frameId);
  if(liyaofei_wasPlaying)liyaofei_scene?.play(false);
  liyaofei_find('hud').hidden=liyaofei_find('results').hidden=liyaofei_find('live-game').hidden=true;liyaofei_find('start-game').hidden=false;delete liyaofei_stage.dataset.game;delete liyaofei_stage.parentElement.dataset.sportName;liyaofei_refreshControls();
  liyaofei_focusGame(false);
  if(liyaofei_wasPlaying)liyaofei_find('start-game').focus({preventScroll:true});
}
function liyaofei_loginLink(){const liyaofei_a=liyaofei_find('login');liyaofei_a.href='login.html?'+new URLSearchParams({return:liyaofei_link('arena',liyaofei_sel)});liyaofei_a.hidden=false;}
async function liyaofei_save(){
  if(!liyaofei_saveable(liyaofei_result,liyaofei_dual)||liyaofei_saving||liyaofei_saveDone||!liyaofei_live)return;
  if(!liyaofei_token()){liyaofei_text('save-status','保存需要登录。登录后可重新挑战并保存。');liyaofei_loginLink();return;}
  liyaofei_saving=true;const liyaofei_seq=liyaofei_roundSeq,liyaofei_payload={...liyaofei_result,publicScore:liyaofei_find('public').checked};
  liyaofei_find('save-score').disabled=liyaofei_find('public').disabled=liyaofei_find('retry-game').disabled=true;
  liyaofei_find('results').querySelector('[data-exit-game]').disabled=true;liyaofei_refreshControls();liyaofei_text('save-status','正在保存成绩…');
  try {const liyaofei_receipt=await liyaofei_call('game-scores',{method:'POST',privateRoute:true,body:liyaofei_payload,idempotencyKey:liyaofei_roundKey});if(liyaofei_seq===liyaofei_roundSeq){liyaofei_saveDone=true;liyaofei_find('public').checked=Boolean(liyaofei_receipt.publicScore);liyaofei_text('save-status',liyaofei_receipt.publicScore?'已保存，本轮昵称和成绩已选择公开。':'已保存到个人空间，仅自己可见。');}}
  catch(liyaofei_issue){if(liyaofei_seq===liyaofei_roundSeq){liyaofei_text('save-status',liyaofei_issue.message||'保存失败，可重试。');if(liyaofei_issue.status===401)liyaofei_loginLink();}}
  finally{liyaofei_saving=false;liyaofei_find('save-score').disabled=liyaofei_find('public').disabled=liyaofei_saveDone;liyaofei_find('results').querySelector('[data-exit-game]').disabled=false;liyaofei_refreshControls();}
}
const liyaofei_act=(liyaofei_action)=>liyaofei_roundNow?.act(liyaofei_action,performance.now());
let liyaofei_dual=false;
const liyaofei_pressed=new Map();
const liyaofei_keyMap={
  run:{KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump'},
  gym:{ArrowDown:'down',KeyS:'down',ArrowUp:'up',Space:'up',KeyW:'up',KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'},
  basket:{Space:'hold',KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'},
  badminton:{KeyA:'left',KeyD:'right',KeyW:'jump',KeyJ:'hit',Space:'hit',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump'}
};
function liyaofei_keyAction(liyaofei_key){
  if(liyaofei_dual){
    const liyaofei_p2={ArrowLeft:'p2-left',ArrowRight:'p2-right',ArrowUp:'p2-jump',Enter:'p2-hit'};
    if(liyaofei_p2[liyaofei_key])return liyaofei_p2[liyaofei_key];
  }
  return liyaofei_keyMap[liyaofei_code]?.[liyaofei_key];
}
function liyaofei_beginInput(liyaofei_source,liyaofei_action){
  if(!liyaofei_roundNow || liyaofei_roundNow.paused || liyaofei_pressed.has(liyaofei_source))return;
  const liyaofei_already=[...liyaofei_pressed.values()].includes(liyaofei_action);
  liyaofei_pressed.set(liyaofei_source,liyaofei_action);
  if(!liyaofei_already)liyaofei_act(liyaofei_action);
  liyaofei_find('inputs').querySelector('[data-game-action="'+liyaofei_action+'"]')?.setAttribute('aria-pressed','true');
}
function liyaofei_endInput(liyaofei_source,liyaofei_cancel=false){
  const liyaofei_action=liyaofei_pressed.get(liyaofei_source);
  if(!liyaofei_action)return;
  liyaofei_pressed.delete(liyaofei_source);
  if([...liyaofei_pressed.values()].includes(liyaofei_action))return;
  liyaofei_find('inputs').querySelector('[data-game-action="'+liyaofei_action+'"]')?.setAttribute('aria-pressed','false');
  if(liyaofei_action==='hold')liyaofei_act(liyaofei_cancel?'cancel':'release');
  else if(['left','right','p2-left','p2-right'].includes(liyaofei_action))liyaofei_act(liyaofei_action+'-up');
}
function liyaofei_clearControls(){
  for(const liyaofei_source of [...liyaofei_pressed.keys()])liyaofei_endInput(liyaofei_source,true);
}
liyaofei_find('inputs').addEventListener('pointerdown',liyaofei_e=>{
  const liyaofei_button=liyaofei_e.target.closest('[data-game-action]');
  if(!liyaofei_button||liyaofei_e.button!==0)return;
  liyaofei_e.preventDefault();liyaofei_button.setPointerCapture(liyaofei_e.pointerId);
  liyaofei_beginInput('pad-'+liyaofei_e.pointerId,liyaofei_button.dataset.gameAction);
});
for(const liyaofei_type of ['pointerup','pointercancel','lostpointercapture']){
  liyaofei_find('inputs').addEventListener(liyaofei_type,liyaofei_e=>liyaofei_endInput('pad-'+liyaofei_e.pointerId,liyaofei_type!=='pointerup'));
}
const liyaofei_courtCanvas=liyaofei_stage.querySelector('canvas');
liyaofei_courtCanvas.addEventListener('pointermove',liyaofei_e=>{
  if(!liyaofei_roundNow||liyaofei_code!=='basket')return;
  if (liyaofei_e.pointerType === 'touch' && !liyaofei_courtCanvas.hasPointerCapture(liyaofei_e.pointerId)) return;
  const liyaofei_rect=liyaofei_courtCanvas.getBoundingClientRect();
  liyaofei_act('aim:'+Math.max(-1,Math.min(1,2*(liyaofei_e.clientX-liyaofei_rect.left)/liyaofei_rect.width-1)).toFixed(4));
});
liyaofei_courtCanvas.addEventListener('pointerdown',liyaofei_e=>{
  if(!liyaofei_roundNow||liyaofei_code!=='basket'||liyaofei_e.button!==0)return;
  if(liyaofei_roundNow.paused)return;
  liyaofei_courtCanvas.setPointerCapture(liyaofei_e.pointerId);
  if(liyaofei_e.pointerType!=='touch')liyaofei_beginInput('court-'+liyaofei_e.pointerId,'hold');
});
for(const liyaofei_type of ['pointerup','pointercancel','lostpointercapture']){
  liyaofei_courtCanvas.addEventListener(liyaofei_type,liyaofei_e=>liyaofei_endInput('court-'+liyaofei_e.pointerId,liyaofei_type!=='pointerup'));
}
window.addEventListener('blur',liyaofei_clearControls);
window.addEventListener('orientationchange',liyaofei_clearControls);
liyaofei_handheld.addEventListener('change', () => {
  if (liyaofei_roundNow || liyaofei_result) liyaofei_focusGame(liyaofei_handheld.matches);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)liyaofei_pauseGame(true);});
document.addEventListener('keydown',liyaofei_e=>{
  if(liyaofei_e.key==='Escape'&&(liyaofei_roundNow||liyaofei_result)){liyaofei_exit();return;}
  if(!liyaofei_roundNow || liyaofei_e.ctrlKey || liyaofei_e.metaKey || liyaofei_e.altKey || liyaofei_e.target.closest('input,select,textarea,a'))return;
  if(liyaofei_e.code==='KeyP'&&!liyaofei_e.repeat){liyaofei_pauseGame(!liyaofei_roundNow.paused);return;}
  if(liyaofei_roundNow.paused)return;
  const liyaofei_action=liyaofei_keyAction(liyaofei_e.code);if(!liyaofei_action)return;
  if(['Space','Enter'].includes(liyaofei_e.code)&&liyaofei_e.target.closest('button')&&!liyaofei_e.target.closest('[data-game-action]'))return;
  liyaofei_e.preventDefault();if(!liyaofei_e.repeat)liyaofei_beginInput('key-'+liyaofei_e.code,liyaofei_action);
});
document.addEventListener('keyup',liyaofei_e=>liyaofei_endInput('key-'+liyaofei_e.code));
document.addEventListener('click',liyaofei_e=>{
  const liyaofei_b=liyaofei_e.target.closest('button');if(!liyaofei_b||liyaofei_b.disabled)return;
  const liyaofei_d=liyaofei_b.dataset;
  if(liyaofei_d.listArea||liyaofei_d.area)liyaofei_pick('area',liyaofei_d.listArea||liyaofei_d.area);
  else if(liyaofei_d.facility)liyaofei_pick('facility',liyaofei_d.facility);
  else if('demo' in liyaofei_d){liyaofei_scene?.demo();liyaofei_text('facility-info',liyaofei_facilities()[0][1]+' · 正在播放使用示意。');}
  else if(liyaofei_d.view){liyaofei_view=liyaofei_d.view;liyaofei_scene?.setView(liyaofei_view);liyaofei_refreshControls();}
  else if(liyaofei_d.arenaAtmo){if(liyaofei_scene)liyaofei_scene.setAtmosphere(liyaofei_d.arenaAtmo);else liyaofei_writeAtmosphere(liyaofei_d.arenaAtmo);liyaofei_syncLightUi();}
  else if('lightToggle' in liyaofei_d){const liyaofei_cur=liyaofei_scene?liyaofei_scene.lightsEnabled:liyaofei_readLightState().on;if(liyaofei_scene)liyaofei_scene.setLightsEnabled(!liyaofei_cur);else liyaofei_writeLightState(!liyaofei_cur,liyaofei_readLightState().level);liyaofei_syncLightUi();}
  else if(liyaofei_d.move)liyaofei_scene?.move(liyaofei_d.move);
  else if('refresh' in liyaofei_d){if(liyaofei_error && !liyaofei_venues.length)location.reload();else liyaofei_loadAvailability();}
  else if('startGame' in liyaofei_d||'retryGame' in liyaofei_d)liyaofei_start();
  else if('pauseGame' in liyaofei_d)liyaofei_pauseGame(!liyaofei_roundNow?.paused);
  else if('endGame' in liyaofei_d)liyaofei_end();else if('exitGame' in liyaofei_d)liyaofei_exit();else if('saveScore' in liyaofei_d)liyaofei_save();
  else if(liyaofei_d.gameAction && liyaofei_e.detail===0 && liyaofei_d.gameAction!=='hold'){
    liyaofei_beginInput('assist',liyaofei_d.gameAction);liyaofei_endInput('assist');
  }
});
liyaofei_select.addEventListener('change',()=>{liyaofei_sel.venueId=liyaofei_select.value;liyaofei_sel.areaId=liyaofei_sel.slotId='';liyaofei_openVenue(liyaofei_sel.venueId);});
liyaofei_find('date').addEventListener('change',liyaofei_e=>{if(!liyaofei_e.target.value)return;liyaofei_sel.date=liyaofei_e.target.value;liyaofei_loadAvailability();});
liyaofei_slot.addEventListener('change',()=>{liyaofei_sel.slotId=liyaofei_slot.value;liyaofei_badSelection=false;liyaofei_renderAreas();});
liyaofei_find('light-range')?.addEventListener('input',liyaofei_e=>{
  const liyaofei_val=Number(liyaofei_e.target.value);
  if(liyaofei_scene)liyaofei_scene.setLightLevel(liyaofei_val);
  else liyaofei_writeLightState(liyaofei_val>0,liyaofei_val);
  liyaofei_syncLightUi();
});
liyaofei_syncLightUi();
liyaofei_initMotion();
window.addEventListener('pagehide',liyaofei_e=>{if(!liyaofei_e.persisted){liyaofei_venueRequest?.abort();liyaofei_slotRequest?.abort();cancelAnimationFrame(liyaofei_frameId);liyaofei_surface.dispose();liyaofei_scene?.dispose();}});
async function liyaofei_init(){
  try{
    const liyaofei_config=await liyaofei_siteMode();liyaofei_live=Boolean(liyaofei_config);
    if(liyaofei_config?.date){liyaofei_find('date').min=liyaofei_config.date;liyaofei_find('date').max=liyaofei_addDays(liyaofei_config.date,6);}
    liyaofei_venues=liyaofei_live?await liyaofei_call('venues'):[...liyaofei_examples];
    if(!Array.isArray(liyaofei_venues))throw Error('场馆目录格式错误。');
  }catch{liyaofei_venues=[];liyaofei_error='业务服务暂不可用，请刷新重试。';liyaofei_text('data-status',liyaofei_error);liyaofei_fallback('场馆目录读取失败。');return;}
  liyaofei_select.replaceChildren(...liyaofei_venues.map(liyaofei_v=>new Option(liyaofei_v.name,String(liyaofei_v.id))));
  if(!liyaofei_sel.venueId)liyaofei_sel.venueId=String(liyaofei_venues.find(liyaofei_item=>liyaofei_item.id==='track')?.id||liyaofei_venues[0]?.id||'');
  document.body.dataset.mode=liyaofei_live?'server':'offline';
  await liyaofei_openVenue(liyaofei_sel.venueId);
}
liyaofei_init();
