// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-13 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_call,liyaofei_signInUrl}from'../server.js';
import { liyaofei_banner,liyaofei_confirmAction,liyaofei_e,liyaofei_heading,liyaofei_toast}from'../ui.js';
import {liyaofei_ops,liyaofei_bindOps} from './liyaofei_admin_ops.js';
import { liyaofei_CATEGORIES, liyaofei_parseBusinessTime } from '../domain.js';
import { liyaofei_bookingState } from './area-schedule.js';
import { liyaofei_phaseText, liyaofei_stamp } from './area-views.js';
import { liyaofei_reviewClosure, liyaofei_closureError } from './liyaofei_closure.js';

const liyaofei_REG='[A-Za-z0-9_]{3,24}',liyaofei_SLUG='[a-z0-9](?:[a-z0-9]|-){1,41}';
const liyaofei_orderFilters = {...liyaofei_phaseText, due:'已到签到截止时间的应到订单', verifiable:'可现场核验'};

function liyaofei_orderQuery() {
  const liyaofei_params = new URLSearchParams(location.search);
  const liyaofei_phase = liyaofei_params.get('phase');
  const liyaofei_date = liyaofei_params.get('date');
  const liyaofei_venueId = liyaofei_params.get('venueId');
  const liyaofei_result = {};
  if (liyaofei_phase && Object.hasOwn(liyaofei_orderFilters, liyaofei_phase)) liyaofei_result.phase = liyaofei_phase;
  if (liyaofei_date && liyaofei_parseBusinessTime(liyaofei_date,'12:00')) liyaofei_result.date = liyaofei_date;
  if (liyaofei_venueId && new RegExp('^'+liyaofei_SLUG+'$').test(liyaofei_venueId)) liyaofei_result.venueId = liyaofei_venueId;
  return liyaofei_result;
}

function liyaofei_syncOrderQuery(liyaofei_view, liyaofei_filters) {
  const liyaofei_url = new URL(location.href);
  liyaofei_url.searchParams.set('view',liyaofei_view);
  for (const liyaofei_key of ['date','phase','venueId']) {
    if (liyaofei_view==='bookings' && liyaofei_filters[liyaofei_key]) {
      liyaofei_url.searchParams.set(liyaofei_key,liyaofei_filters[liyaofei_key]);
    } else {
      liyaofei_url.searchParams.delete(liyaofei_key);
    }
  }
  history.replaceState(null,'',liyaofei_url);
}

const liyaofei_choices=(liyaofei_labels,liyaofei_value)=>Object.entries(liyaofei_labels).map(([liyaofei_k,liyaofei_v])=>`<option value="${liyaofei_e(liyaofei_k)}" ${String(liyaofei_value)===liyaofei_k?'selected':''}>${liyaofei_e(liyaofei_v)}</option>`).join('');
const liyaofei_input=(liyaofei_label,liyaofei_name,liyaofei_value='',liyaofei_attrs='')=>`<label class="liyaofei_field">${liyaofei_e(liyaofei_label)}<input class="liyaofei_input" name="${liyaofei_name}" value="${liyaofei_e(liyaofei_value)}" ${liyaofei_attrs}></label>`;
const liyaofei_select=(liyaofei_label,liyaofei_name,liyaofei_options,liyaofei_value)=>`<label class="liyaofei_field">${liyaofei_e(liyaofei_label)}<select class="liyaofei_input" name="${liyaofei_name}">${liyaofei_choices(liyaofei_options,liyaofei_value)}</select></label>`;
const liyaofei_lines=(liyaofei_label,liyaofei_name,liyaofei_value=[])=>`<label class="liyaofei_field">${liyaofei_label}<textarea class="liyaofei_input" name="${liyaofei_name}" maxlength="800" required>${liyaofei_e(liyaofei_value.join('\n'))}</textarea><small class="liyaofei_note">每行一项，最多 8 项</small></label>`;
const liyaofei_err=`<p class="liyaofei_form-error liyaofei_form-status" role="alert"></p>`;
const liyaofei_act=(liyaofei_label,liyaofei_attrs='')=>`<button class="liyaofei_button liyaofei_button-secondary" type="button" ${liyaofei_attrs}>${liyaofei_label}</button>`;
const liyaofei_statusLabels={confirmed:'已确认',cancelled:'已取消'};
const liyaofei_booleans={'true':'开放预约','false':'暂停预约'};
const liyaofei_userStatus={'true':'启用','false':'停用'};
const liyaofei_splitLines=liyaofei_s=>liyaofei_s.split(/\r?\n/).map(liyaofei_x=>liyaofei_x.trim()).filter(Boolean);
const liyaofei_actionId=liyaofei_x=>encodeURIComponent(liyaofei_x);
const liyaofei_sports=Object.fromEntries(liyaofei_CATEGORIES.map(liyaofei_x=>[liyaofei_x,liyaofei_x]));
const liyaofei_activityStatus={open:'开放报名',closed:'关闭报名'};
const liyaofei_pageSize=6;

function liyaofei_overviewView(liyaofei_stats){
  if(!liyaofei_stats)return'';
  const liyaofei_total=Number(liyaofei_stats.bookings)||0;
  const liyaofei_confirmed=Number(liyaofei_stats.confirmed)||0;
  const liyaofei_cancelled=Number(liyaofei_stats.cancelled)||0;
  const liyaofei_max=Math.max(1,liyaofei_total);
  const liyaofei_rate=liyaofei_total?Math.round((liyaofei_confirmed/liyaofei_total)*100):0;
  const liyaofei_circ=2*Math.PI*52;
  const liyaofei_confLen=liyaofei_total?(liyaofei_confirmed/liyaofei_total)*liyaofei_circ:0;
  const liyaofei_cancLen=liyaofei_total?(liyaofei_cancelled/liyaofei_total)*liyaofei_circ:0;
  const liyaofei_counts=[['venues','场馆'],['activities','活动'],['users','账号'],['bookings','预约单']];
  return `<section class="liyaofei_overview" aria-labelledby="liyaofei_overview-title">
    <div class="liyaofei_row liyaofei_overview-head"><div><h2 id="liyaofei_overview-title">运营数据驾驶舱</h2><p class="liyaofei_note">来自项目 MySQL 数据库 · 课程演示，不是学校实时运营数据</p></div>
    ${liyaofei_act('刷新统计','data-liyaofei-reload')}</div>
    <dl class="liyaofei_stat-grid">${liyaofei_counts.map(([liyaofei_key,liyaofei_label])=>`<div class="liyaofei_stat"><dt>${liyaofei_label}</dt><dd data-liyaofei_stat="${liyaofei_key}">${liyaofei_e(liyaofei_stats[liyaofei_key])}</dd></div>`).join('')}</dl>
    <section class="liyaofei_chart liyaofei_card" aria-labelledby="liyaofei_chart-title">
    <div class="liyaofei_chart-head"><div><h3 id="liyaofei_chart-title">预约状态分布</h3><p class="liyaofei_note">含历史记录 · 单位：笔</p></div><span class="liyaofei_chart-rate">${liyaofei_total?`确认占比 ${liyaofei_rate}%`:'暂无预约数据'}</span></div>
    <div class="liyaofei_chart-layout">
      <div class="liyaofei_donut-wrap" aria-label="预约状态占比圆环图">
        <svg class="liyaofei_donut" viewBox="0 0 140 140" aria-hidden="true">
          <circle class="liyaofei_donut-track" cx="70" cy="70" r="52"></circle>
          ${liyaofei_total?`<circle class="liyaofei_donut-seg liyaofei_donut-confirmed" cx="70" cy="70" r="52" stroke-dasharray="${liyaofei_confLen.toFixed(2)} ${liyaofei_circ.toFixed(2)}" stroke-dashoffset="0"></circle>
          <circle class="liyaofei_donut-seg liyaofei_donut-cancelled" cx="70" cy="70" r="52" stroke-dasharray="${liyaofei_cancLen.toFixed(2)} ${liyaofei_circ.toFixed(2)}" stroke-dashoffset="${(-liyaofei_confLen).toFixed(2)}"></circle>`:''}
        </svg>
        <div class="liyaofei_donut-center"><strong>${liyaofei_e(liyaofei_total)}</strong><small>${liyaofei_total?`${liyaofei_rate}% 已确认`:'暂无记录'}</small></div>
      </div>
      <div class="liyaofei_chart-bars">
        <ul>${Object.entries(liyaofei_statusLabels).map(([liyaofei_key,liyaofei_label])=>`<li><span><i class="liyaofei_legend-dot liyaofei_legend-${liyaofei_key}" aria-hidden="true"></i>${liyaofei_label}</span>
          <progress class="liyaofei_bar liyaofei_bar-${liyaofei_key}" aria-label="${liyaofei_label}" value="${liyaofei_e(liyaofei_stats[liyaofei_key])}" max="${liyaofei_max}"></progress>
          <strong data-liyaofei-count="${liyaofei_key}">${liyaofei_e(liyaofei_stats[liyaofei_key])}</strong></li>`).join('')}</ul>
        ${liyaofei_total?'':'<p class="liyaofei_note">暂无预约记录，创建预约后将显示分布。</p>'}
      </div>
    </div></section></section>`;
}

       async function liyaofei_mountManage(liyaofei_app){
  const liyaofei_tabs={overview:'仪表盘',venues:'场馆服务',removed:'场馆回收站',users:'用户管理',activities:'运动活动',bookings:'预约订单'};
  const liyaofei_endpoints={overview:'admin/stats/overview',venues:'admin/venues/page',removed:'admin/venues/removed',users:'admin/users/page',activities:'admin/activities',bookings:'admin/bookings/page'};
  const liyaofei_requested=new URLSearchParams(location.search).get('view');
  let liyaofei_tab=Object.prototype.hasOwnProperty.call(liyaofei_tabs,liyaofei_requested)?liyaofei_requested:'overview';
  let liyaofei_items=[],liyaofei_filters={},liyaofei_edit=null,liyaofei_message='',liyaofei_generation=0;
  if (liyaofei_tab==='bookings') liyaofei_filters=liyaofei_orderQuery();
  let liyaofei_page=1,liyaofei_total=0,liyaofei_stats=null,liyaofei_loading=false,liyaofei_saving=false;
  const liyaofei_paged=()=>liyaofei_tab!=='overview';
  const liyaofei_pages=()=>Math.min(10000,Math.max(1,Math.ceil(liyaofei_total/liyaofei_pageSize)));
  async function liyaofei_fetchItems({focus:liyaofei_focus=false}={}){
    const liyaofei_epoch=++liyaofei_generation;
    const liyaofei_currentTab=liyaofei_tab;
    const liyaofei_p=new URLSearchParams(Object.entries(liyaofei_filters).filter(([,liyaofei_v])=>liyaofei_v!==''));
    if(liyaofei_paged()){liyaofei_p.set('page',liyaofei_page);liyaofei_p.set('size',liyaofei_pageSize);}
    liyaofei_loading=true;liyaofei_message='';liyaofei_app.refresh();
    try{
      const liyaofei_result=await liyaofei_call(liyaofei_endpoints[liyaofei_currentTab]+(liyaofei_p.toString()?'?'+liyaofei_p:''),{privateRoute:true});
      if(liyaofei_epoch!==liyaofei_generation)return;
      if(liyaofei_currentTab==='overview')liyaofei_stats=liyaofei_result;
      else{
        liyaofei_total=liyaofei_result.total;liyaofei_page=liyaofei_result.page;liyaofei_items=liyaofei_result.items;
        if(liyaofei_page>liyaofei_pages()){
          liyaofei_page=liyaofei_pages();return liyaofei_fetchItems({focus:liyaofei_focus});
        }
      }
    }catch(liyaofei_error){
      if(liyaofei_epoch!==liyaofei_generation)return;
      if(liyaofei_error.status===401){location.assign(liyaofei_signInUrl());return;}
      liyaofei_message=liyaofei_error.message;liyaofei_items=[];liyaofei_stats=null;
    }finally{
      if(liyaofei_epoch===liyaofei_generation){
        liyaofei_loading=false;liyaofei_app.refresh();
        if(liyaofei_focus)liyaofei_app.root.querySelector('[data-liyaofei-page-status]')?.focus();
      }
    }
  }
  function liyaofei_venueEditor(liyaofei_model){
    const liyaofei_row=liyaofei_model||{};
    return `<form class="liyaofei_card liyaofei_form-card liyaofei_manage-editor" data-form="venue"><h2>${liyaofei_model?'编辑场馆':'新增场馆'}</h2>
      ${liyaofei_model?'':liyaofei_input('唯一编号','id','','required pattern="'+liyaofei_SLUG+'" maxlength="42" placeholder="west-court"')}
      <div class="liyaofei_split">${liyaofei_input('场馆名称','name',liyaofei_row.name,'maxlength="80" required')}${liyaofei_select('运动类别','category',Object.fromEntries(liyaofei_CATEGORIES.map(liyaofei_x=>[liyaofei_x,liyaofei_x])),liyaofei_row.category||'跑步')}</div>
      ${liyaofei_input('地点','location',liyaofei_row.location,'required maxlength="120"')   }${liyaofei_input('介绍','description',liyaofei_row.description,'required maxlength="1200"')}
      <div class="liyaofei_split">${liyaofei_select('预约状态','open',liyaofei_booleans,liyaofei_row.open??true)}${liyaofei_model?'':liyaofei_input('每时段名额','capacity',8,'type="number" min="1" max="240" required')}</div>
      <div class="liyaofei_split">${liyaofei_lines('设施','facilities',liyaofei_row.facilities)}${liyaofei_lines('使用须知','rules',liyaofei_row.rules)}</div>${liyaofei_err}
      <div class="liyaofei_actions liyaofei_action-equal"><button class="liyaofei_button" type="submit">保存场馆</button>${liyaofei_act('取消','data-dismiss')}</div></form>`;
  }
  function liyaofei_userEditor(liyaofei_model){
    const liyaofei_row=liyaofei_model||{};return`<form class="liyaofei_card liyaofei_form-card liyaofei_manage-editor" data-form="user"><h2>${liyaofei_model?'编辑用户':'新增用户'}</h2>
      ${liyaofei_model?'':liyaofei_input('用户名','username','','required maxlength="24" pattern="'+liyaofei_REG+'" autocomplete="off"')}
      ${liyaofei_input('昵称','displayName',liyaofei_row.displayName,'required maxlength="16"')}${liyaofei_input('学号（可选）','studentId',liyaofei_row.studentId,'pattern="[0-9]{6,24}" maxlength="24" inputmode="numeric"')}
      ${liyaofei_model?liyaofei_select('账号状态','enabled',liyaofei_userStatus,liyaofei_row.enabled):liyaofei_input('初始密码','password','','type="password" minlength="10" maxlength="48" required autocomplete="new-password"')}
      ${liyaofei_err}<div class="liyaofei_actions liyaofei_action-equal"><button class="liyaofei_button" type="submit">保存用户</button>${liyaofei_act('取消','data-dismiss')}</div></form>`;
  }
  const liyaofei_filtersFor=()=>{
    if(liyaofei_tab==='venues'||liyaofei_tab==='removed')return liyaofei_input('场馆、地点或编号','q',liyaofei_filters.q,'maxlength="64"')+
      liyaofei_select('运动类别','category',{'':'全部',...liyaofei_sports},liyaofei_filters.category)+
      (liyaofei_tab==='removed'?'':liyaofei_select('状态','open',{'':'全部',...liyaofei_booleans},liyaofei_filters.open));
    if(liyaofei_tab==='users')return liyaofei_input('用户名或昵称','q',liyaofei_filters.q,'maxlength="48"')+liyaofei_select('状态','enabled',{'':'全部',...liyaofei_userStatus},liyaofei_filters.enabled);
    if(liyaofei_tab==='bookings')return liyaofei_input('场馆编号','venueId',liyaofei_filters.venueId,'pattern="'+liyaofei_SLUG+'"')+liyaofei_input('预约日期','date',liyaofei_filters.date,'type="date"')+liyaofei_select('签到与预约状态','phase',{'':'全部',...liyaofei_orderFilters},liyaofei_filters.phase);
    return liyaofei_input('活动标题或地点','q',liyaofei_filters.q,'maxlength="64"')+liyaofei_select('运动类别','category',{'':'全部',...liyaofei_sports},liyaofei_filters.category)+liyaofei_select('报名状态','status',{'':'全部',...liyaofei_activityStatus},liyaofei_filters.status);
  };
  function liyaofei_row(liyaofei_item){
    let liyaofei_history='';
    let liyaofei_meta='',liyaofei_title='',liyaofei_tag='',liyaofei_actions='';const liyaofei_id=liyaofei_e(liyaofei_item.id);
    if(liyaofei_tab==='removed'){
      liyaofei_title=liyaofei_e(liyaofei_item.name);
      liyaofei_tag='已移除';
      liyaofei_meta=liyaofei_e([liyaofei_item.category,liyaofei_item.location,liyaofei_item.id].join(' · '));
      liyaofei_actions=`<label class="liyaofei_restore-option"><input type="checkbox" data-reopen> 同时开放预约</label>
        <button class="liyaofei_button" type="button" data-restore="${liyaofei_id}">恢复场馆</button>`;
    }else if(liyaofei_tab==='venues'){
      liyaofei_title=`<a href="venue-detail.html?id=${encodeURIComponent(liyaofei_item.id)}">${liyaofei_e(liyaofei_item.name)}</a>`;
      liyaofei_tag=liyaofei_item.open?'开放预约':'暂停预约';liyaofei_meta=`${liyaofei_e(liyaofei_item.category)} · ${liyaofei_e(liyaofei_item.location)}`;
      liyaofei_actions=liyaofei_act('编辑',`data-edit="${liyaofei_id}"`)+liyaofei_act('上传图',`data-upload="${liyaofei_id}"`)+`<button class="liyaofei_button liyaofei_button-danger" data-remove="${liyaofei_id}" type="button">移除</button>`;
    }else if(liyaofei_tab==='users'){
      liyaofei_title=liyaofei_e(liyaofei_item.displayName);liyaofei_tag=liyaofei_item.role==='ADMIN'?'管理员':liyaofei_item.enabled?'启用':'停用';liyaofei_meta=`@${liyaofei_e(liyaofei_item.username)}${liyaofei_item.studentId?' · 学号 '+liyaofei_e(liyaofei_item.studentId):''}`;
      liyaofei_actions=liyaofei_item.role==='ADMIN'?'':liyaofei_act(liyaofei_item.enabled?'停用':'启用',`data-staff-enable="${liyaofei_id}"`)+liyaofei_act('强制重置密码',`data-staff-reset="${liyaofei_id}"`)+liyaofei_act('编辑',`data-edit="${liyaofei_id}"`)+`<button class="liyaofei_button liyaofei_button-danger" data-remove="${liyaofei_id}" type="button">移除</button>`;
      if (liyaofei_item.role==='STUDENT') {
        liyaofei_actions=liyaofei_act('查看履约',`data-attendance-user="${liyaofei_id}" aria-expanded="false" aria-controls="liyaofei_history_${liyaofei_id}"`) + liyaofei_actions;
        liyaofei_history=`<div class="liyaofei_student-history" id="liyaofei_history_${liyaofei_id}" role="status" hidden></div>`;
      }
    }else if(liyaofei_tab==='bookings'){
      const liyaofei_state = liyaofei_bookingState(liyaofei_item);
      liyaofei_title = liyaofei_e(liyaofei_item.venueName) + ' · ' + liyaofei_e(liyaofei_item.areaName || liyaofei_item.areaId || '旧记录未标注区域');
      liyaofei_tag = liyaofei_phaseText[liyaofei_state.phase];
      const liyaofei_check = liyaofei_item.checkedAt ? '签到时间 ' + liyaofei_stamp(liyaofei_item.checkedAt) : '无签到记录';
      liyaofei_meta = `${liyaofei_e(liyaofei_item.date)} ${liyaofei_e(liyaofei_item.start)}–${liyaofei_e(liyaofei_item.end)} · ${liyaofei_e(liyaofei_check)} · 用户 ${liyaofei_e(liyaofei_item.userId)} · 单号 ${liyaofei_e(String(liyaofei_item.id).slice(0,8))}`;
      if (liyaofei_state.canVerify) {
        liyaofei_actions = liyaofei_act('现场核验',`data-check-in="${liyaofei_id}"`) + liyaofei_actions;
      }
      liyaofei_actions = liyaofei_state.canCancel ? liyaofei_act('取消预约',`data-cancel="${liyaofei_id}"`) : '';
    }else{
      liyaofei_title=`<a href="activity-detail.html?id=${liyaofei_actionId(liyaofei_item.id)}">${liyaofei_e(liyaofei_item.title)}</a>`;
      liyaofei_tag=liyaofei_activityStatus[liyaofei_item.status];liyaofei_meta=`${liyaofei_e(liyaofei_item.category)} · ${liyaofei_e(liyaofei_item.scheduledDate)} · ${liyaofei_e(liyaofei_item.location)} · ${liyaofei_e(liyaofei_item.enrolled)}/${liyaofei_e(liyaofei_item.capacity)} 人`;
      liyaofei_actions=`<a class="liyaofei_button liyaofei_button-secondary" data-edit="${liyaofei_id}" href="events-admin.html?id=${liyaofei_actionId(liyaofei_item.id)}">编辑</a><button class="liyaofei_button liyaofei_button-danger" data-remove="${liyaofei_id}" type="button">移除</button>`;
    }
    return `<article class="liyaofei_manage-row"><div><span class="liyaofei_tag">${liyaofei_e(liyaofei_tag)}</span><h3>${liyaofei_title}</h3><p class="liyaofei_note">${liyaofei_meta}</p>${liyaofei_history}</div><div class="liyaofei_manage-actions">${liyaofei_actions}</div></article>`;
  }
  function liyaofei_editArea(){
    if(!liyaofei_edit)return'';
    if(liyaofei_edit.kind==='upload')return`<form class="liyaofei_card liyaofei_form-card liyaofei_manage-editor" data-form="upload"><h2>上传场馆图</h2><p class="liyaofei_note">PNG 或 JPEG，最多 4 MB，边长最多 2000 像素。请上传合法持有的运动素材，不要把示意图标成校方照片。</p><input class="liyaofei_input" type="file" name="file" accept="image/png,image/jpeg" aria-label="选择场馆图片" required>${liyaofei_err}<div class="liyaofei_actions liyaofei_action-equal"><button class="liyaofei_button" type="submit">上传并替换</button>${liyaofei_act('取消','data-dismiss')}</div></form>`;
    return liyaofei_tab==='venues'?liyaofei_venueEditor(liyaofei_edit.item):liyaofei_tab==='users'?liyaofei_userEditor(liyaofei_edit.item):'';
  }
  async function liyaofei_run(liyaofei_task,liyaofei_label){
    if(liyaofei_saving)return new Error('请等待上一个操作完成');
    liyaofei_saving=true;
    try{await liyaofei_task();liyaofei_toast(liyaofei_label);liyaofei_edit=null;await liyaofei_fetchItems();return null;}
    catch(liyaofei_error){if(liyaofei_error.status===401){location.assign(liyaofei_signInUrl());return null;}liyaofei_toast(liyaofei_error.message);return liyaofei_error;}
    finally{liyaofei_saving=false;}
  }
  function liyaofei_sectionActions(){
    if(liyaofei_tab==='venues')return `<div class="liyaofei_manage-actions">
      ${liyaofei_act('场馆回收站','data-tab="removed"')}${liyaofei_act('新增场馆','data-create')}</div>`;
    if(liyaofei_tab==='removed')return liyaofei_act('返回场馆列表','data-back-venues');
    if(liyaofei_tab==='activities')return '<a class="liyaofei_button liyaofei_button-secondary" href="events-admin.html?new=1" data-create>新增活动</a>';
    return liyaofei_tab==='users'?liyaofei_act('新增用户','data-create'):'';
  }
  function liyaofei_pager(){
    if(!liyaofei_paged()||liyaofei_loading||liyaofei_message)return'';
    return `<nav class="liyaofei_pager" aria-label="${liyaofei_tabs[liyaofei_tab]}分页">
      ${liyaofei_act('上一页',`data-liyaofei-page="${liyaofei_page-1}" ${liyaofei_page===1?'disabled':''}`)}
      <span class="liyaofei_note" role="status" tabindex="-1" data-liyaofei-page-status>第 ${liyaofei_page} / ${liyaofei_pages()} 页 · 共 ${liyaofei_total} 条</span>
      ${liyaofei_act('下一页',`data-liyaofei-page="${liyaofei_page+1}" ${liyaofei_page>=liyaofei_pages()?'disabled':''}`)}</nav>`;
  }
  liyaofei_app.mount(()=>`<div class="liyaofei_manage">${liyaofei_heading('课程管理台','管理本机数据库中的场馆、账号、预约和运动活动。')}
    ${liyaofei_banner('仅课程管理员可修改数据。这里的场馆、活动与容量不代表学校的真实运营。')}
    <div class="liyaofei_manage-toolbar"><div class="liyaofei_chips" aria-label="管理模块">${Object.entries(liyaofei_tabs).filter(([liyaofei_key])=>liyaofei_key!=='removed').map(([liyaofei_key,liyaofei_label])=>`<button class="liyaofei_chip" data-tab="${liyaofei_key}" aria-pressed="${liyaofei_tab===liyaofei_key||(liyaofei_tab==='removed'&&liyaofei_key==='venues')}" type="button">${liyaofei_label}</button>`).join('')}</div><a class="liyaofei_button liyaofei_button-ghost" href="/swagger-ui/index.html">Swagger 接口文档</a></div>
    ${liyaofei_tab==='overview'?'':`<form class="liyaofei_card liyaofei_form-card liyaofei_manage-filters" data-form="filters">${liyaofei_filtersFor()}<button class="liyaofei_button liyaofei_button-secondary" type="submit">查询</button></form>
    <div class="liyaofei_section-heading liyaofei_row"><h2>${liyaofei_tabs[liyaofei_tab]}</h2>${liyaofei_sectionActions()}</div>
    ${liyaofei_tab==='removed'?'<p class="liyaofei_note liyaofei_bin-note">恢复后保留原编号、图片、区域、时段和历史记录。默认暂停预约，勾选「同时开放预约」可按原有区域和时段设置接收预约。</p>':''}
    ${liyaofei_editArea()}`}
    ${liyaofei_loading?'<p class="liyaofei_note" role="status">加载数据库记录…</p>':liyaofei_message?`<p class="liyaofei_form-error" role="alert">${liyaofei_e(liyaofei_message)}</p>${liyaofei_act('重试','data-liyaofei-reload')}`:liyaofei_tab==='overview'?liyaofei_overviewView(liyaofei_stats)+liyaofei_ops():
      `<div class="liyaofei_card liyaofei_manage-list">${liyaofei_items.length?liyaofei_items.map(liyaofei_row).join(''):`<p class="liyaofei_note liyaofei_card-body">${liyaofei_tab==='removed'&&!liyaofei_filters.q&&!liyaofei_filters.category?'回收站为空。移除的场馆会显示在这里。':'暂无匹配记录。'}</p>`}</div>${liyaofei_pager()}`}</div>`,()=>{
    liyaofei_bindOps(liyaofei_app.root);
    // The pending view is replaced when the page arrives. Don't discard input typed in between.
    if(liyaofei_loading){
      for(const liyaofei_control of liyaofei_app.root.querySelectorAll('[data-form=filters] :is(input,select,button),button[data-create]')){
        liyaofei_control.disabled=true;
      }
    }
    const liyaofei_editForm = liyaofei_app.root.querySelector('.liyaofei_manage-editor');
    if (liyaofei_editForm && matchMedia('(max-width: 780px), (pointer:coarse) and (max-width:1100px)').matches) {
      const liyaofei_dialog = document.createElement('dialog');
      liyaofei_dialog.className = 'liyaofei_editor-sheet';
      liyaofei_dialog.setAttribute('aria-label', liyaofei_editForm.querySelector('h2').textContent);
      liyaofei_editForm.before(liyaofei_dialog);
      liyaofei_dialog.append(liyaofei_editForm);
      liyaofei_dialog.addEventListener('cancel', liyaofei_ev => {
        liyaofei_ev.preventDefault();
        if (!liyaofei_saving) liyaofei_editForm.querySelector('[data-dismiss]').click();
      });
      liyaofei_dialog.showModal();
    }
    liyaofei_app.root.querySelectorAll('[data-tab]').forEach(liyaofei_el=>liyaofei_el.onclick=()=>{
      if(liyaofei_saving||liyaofei_el.dataset.tab===liyaofei_tab)return;
      const liyaofei_switchBin=liyaofei_tab==='removed'||liyaofei_el.dataset.tab==='removed';
      liyaofei_tab=liyaofei_el.dataset.tab;liyaofei_items=[];liyaofei_filters={};liyaofei_edit=null;liyaofei_page=1;liyaofei_total=0;
      liyaofei_syncOrderQuery(liyaofei_tab,liyaofei_filters);
      liyaofei_fetchItems();
      if(liyaofei_switchBin)liyaofei_app.root.querySelector('.liyaofei_manage-toolbar')?.scrollIntoView({block:'start'});
    });
    liyaofei_app.root.querySelector('[data-back-venues]')?.addEventListener('click',()=>{
      liyaofei_app.root.querySelector('[data-tab="venues"]').click();
    });
    for(const liyaofei_button of liyaofei_app.root.querySelectorAll('[data-restore]')){
      liyaofei_button.onclick=async()=>{
        if(liyaofei_saving||liyaofei_loading)return;
        const liyaofei_id=liyaofei_button.dataset.restore;
        const liyaofei_original=liyaofei_items.find(liyaofei_v=>liyaofei_v.id===liyaofei_id);
        if(!liyaofei_original)return;
        const liyaofei_reopen=liyaofei_button.closest('.liyaofei_manage-actions').querySelector('[data-reopen]').checked;
        const liyaofei_state=liyaofei_reopen?'开放预约':'暂停预约';
        if(!await liyaofei_confirmAction('恢复「'+liyaofei_original.name+'」？',
          '恢复后将重新显示在场馆列表，状态为「'+liyaofei_state+'」。原有区域和时段设置保持不变。'))return;
        liyaofei_button.disabled=true;
        const liyaofei_failure=await liyaofei_run(()=>
          liyaofei_call('admin/venues/'+liyaofei_actionId(liyaofei_id)+'/restore'+(liyaofei_reopen?'?open=true':''),
            {privateRoute:true,method:'PATCH'}),'场馆已恢复 · '+liyaofei_state);
        if(liyaofei_failure?.status===409||liyaofei_failure?.status===404)await liyaofei_fetchItems();
        liyaofei_button.disabled=false;
      };
    }
    liyaofei_app.root.querySelectorAll('[data-liyaofei-page]').forEach(liyaofei_el=>liyaofei_el.onclick=()=>{
      if(liyaofei_saving)return;liyaofei_edit=null;liyaofei_page=Number(liyaofei_el.dataset.liyaofeiPage);liyaofei_fetchItems({focus:true});
    });
    liyaofei_app.root.querySelector('[data-liyaofei-reload]')?.addEventListener('click',()=>liyaofei_fetchItems());
    liyaofei_app.root.querySelector('button[data-create]')?.addEventListener('click',()=>{if(liyaofei_loading||liyaofei_saving)return;liyaofei_edit={item:null};liyaofei_app.refresh();liyaofei_app.root.querySelector('.liyaofei_manage-editor input')?.focus();});
    liyaofei_app.root.querySelector('[data-dismiss]')?.addEventListener('click',()=>{liyaofei_edit=null;liyaofei_app.refresh();});
    liyaofei_app.root.querySelectorAll('button[data-edit], [data-upload]').forEach(liyaofei_el=>liyaofei_el.onclick=()=>{
      const liyaofei_id=liyaofei_el.dataset.edit??liyaofei_el.dataset.upload;liyaofei_edit={kind:liyaofei_el.hasAttribute('data-upload')?'upload':'edit',item:liyaofei_items.find(liyaofei_i=>String(liyaofei_i.id)===liyaofei_id)};liyaofei_app.refresh();liyaofei_app.root.querySelector('.liyaofei_manage-editor :is(input,select)')?.focus();
    });
    for(const liyaofei_b of liyaofei_app.root.querySelectorAll('[data-staff-enable],[data-staff-reset]'))liyaofei_b.onclick=async()=>{
      if(liyaofei_saving)return;const liyaofei_id=liyaofei_b.dataset.staffEnable||liyaofei_b.dataset.staffReset;
      if(liyaofei_b.hasAttribute('data-staff-enable')){const liyaofei_u=liyaofei_items.find(liyaofei_i=>String(liyaofei_i.id)===liyaofei_id);if(await liyaofei_confirmAction(liyaofei_u.enabled?'停用该学生账号？':'启用该学生账号？','旧会话不会恢复。'))await liyaofei_run(()=>liyaofei_call('admin/users/'+liyaofei_id+'/enabled',{method:'PATCH',privateRoute:true,body:{enabled:!liyaofei_u.enabled}}),'账号状态已更新');return;}
      const liyaofei_d=document.createElement('dialog');liyaofei_d.className='liyaofei_reset_dialog';liyaofei_d.innerHTML='<form><h2>强制重置学生密码</h2><label>新临时密码<input type="password" minlength="10" maxlength="48" name="temporary" required autocomplete="new-password"></label><p>旧会话将立即失效。</p><button type="submit">确认重置</button><button type="button" data-abort>取消</button><p role="alert"></p></form>';document.body.append(liyaofei_d);liyaofei_d.onclose=()=>liyaofei_d.remove();liyaofei_d.querySelector('[data-abort]').onclick=()=>liyaofei_d.close();liyaofei_d.querySelector('form').onsubmit=async liyaofei_ev=>{liyaofei_ev.preventDefault();const liyaofei_f=liyaofei_ev.target,liyaofei_ok=liyaofei_f.querySelector('[type=submit]');if(liyaofei_ok.disabled)return;liyaofei_ok.disabled=true;try{await liyaofei_call('admin/users/'+liyaofei_id+'/reset-password',{method:'POST',privateRoute:true,body:{newPassword:liyaofei_f.elements.temporary.value}});liyaofei_f.reset();liyaofei_d.close();liyaofei_toast('密码已重置，旧会话已失效');}catch(liyaofei_e){liyaofei_f.querySelector('[role=alert]').textContent=liyaofei_e.message;}finally{liyaofei_ok.disabled=false;}};liyaofei_d.showModal();};
    liyaofei_app.root.querySelectorAll('[data-remove]').forEach(liyaofei_el=>liyaofei_el.onclick=async()=>{
      if(liyaofei_saving)return;
      const liyaofei_id=liyaofei_el.dataset.remove,liyaofei_resource={venues:'venues',users:'admin/users',activities:'admin/activities'}[liyaofei_tab];
      const liyaofei_note={venues:'移除后前台将隐藏该场馆，可从场馆回收站恢复原资料与历史记录。未结束的预约、开放活动或仍有报名的活动会阻止移除。',
        users:'账号将停用并移出目录，历史预约与活动记录保留。',
        activities:'从前台和管理列表移除，保留报名与收藏历史；尚未结束且有人报名的活动不能移除。'}[liyaofei_tab];
      if(await liyaofei_confirmAction('移除此条记录？',liyaofei_note))await liyaofei_run(()=>liyaofei_call(liyaofei_resource+'/'+liyaofei_actionId(liyaofei_id),{method:'DELETE',privateRoute:true}),'已移除');
    });
    for (const liyaofei_button of liyaofei_app.root.querySelectorAll('[data-attendance-user]')) {
      liyaofei_button.onclick=async()=>{
        const liyaofei_panel=document.getElementById(liyaofei_button.getAttribute('aria-controls'));
        const liyaofei_open=liyaofei_panel.hidden;
        liyaofei_panel.hidden=!liyaofei_open;
        liyaofei_button.setAttribute('aria-expanded',String(liyaofei_open));
        liyaofei_button.textContent=liyaofei_open?'收起履约':'查看履约';
        if (!liyaofei_open) return;
        liyaofei_panel.textContent='正在查询近 30 天履约记录…';
        liyaofei_button.disabled=true;
        try {
          const liyaofei_path='admin/users/'+liyaofei_actionId(liyaofei_button.dataset.attendanceUser)+'/attendance';
          const liyaofei_summary=await liyaofei_call(liyaofei_path,{privateRoute:true});
          const liyaofei_rate=liyaofei_summary.rate==null?'暂无数据':liyaofei_summary.rate+'%';
          liyaofei_panel.textContent=[
            `${liyaofei_summary.from} 至 ${liyaofei_summary.through}`,
            `履约率 ${liyaofei_rate} · 已签到 ${liyaofei_summary.attended} / 应到 ${liyaofei_summary.due} 场`,
            `超时未到 ${liyaofei_summary.expired} · 主动取消 ${liyaofei_summary.cancelled} · 闭馆取消 ${liyaofei_summary.closure}`
          ].join('\n');
        } catch (liyaofei_error) {
          liyaofei_panel.textContent=liyaofei_error.message;
        } finally {
          liyaofei_button.disabled=false;
        }
      };
    }
    liyaofei_app.root.querySelectorAll('[data-check-in]').forEach(liyaofei_el=>liyaofei_el.onclick=async()=>{
      if (liyaofei_saving) return;
      const liyaofei_id=liyaofei_el.dataset.checkIn;
      const liyaofei_order=liyaofei_items.find(liyaofei_b=>String(liyaofei_b.id)===liyaofei_id);
      if (!liyaofei_order) return;
      const liyaofei_label=[liyaofei_order.venueName,liyaofei_order.areaName,liyaofei_order.date,liyaofei_order.start].filter(Boolean).join(' · ');
      if (!await liyaofei_confirmAction('确认学生已到场？',liyaofei_label+'。请核对预约单号 '+liyaofei_id)) return;
      if (!liyaofei_bookingState(liyaofei_order).canVerify) {
        liyaofei_toast('核验时间已变化，请核对最新记录。');
        return liyaofei_fetchItems();
      }
      const liyaofei_error=await liyaofei_run(()=>liyaofei_call(
        'admin/bookings/'+liyaofei_actionId(liyaofei_id)+'/check-in',
        {method:'PATCH',privateRoute:true}
      ),'现场签到已完成');
      if (liyaofei_error?.status===409) await liyaofei_fetchItems();
    });
    liyaofei_app.root.querySelectorAll('[data-cancel]').forEach(liyaofei_el=>liyaofei_el.onclick=async()=>{
      const liyaofei_id=liyaofei_el.dataset.cancel;
      if(!await liyaofei_confirmAction('取消这笔预约？','名额将释放，已取消的单据会保留。'))return;
      const liyaofei_current=liyaofei_items.find(liyaofei_b=>String(liyaofei_b.id)===liyaofei_id);
      if(!liyaofei_current || !liyaofei_bookingState(liyaofei_current).canCancel){
        liyaofei_toast('预约已过取消时间或状态已变化，请核对最新记录。');
        return liyaofei_fetchItems();
      }
      const liyaofei_error=await liyaofei_run(()=>liyaofei_call('bookings/'+liyaofei_actionId(liyaofei_id)+'/cancel',{method:'PATCH',privateRoute:true}),'预约已取消');
      if(liyaofei_error?.status===409)await liyaofei_fetchItems();
    });
    liyaofei_app.root.querySelectorAll('form[data-form]').forEach(liyaofei_form=>liyaofei_form.onsubmit=async liyaofei_ev=>{
      liyaofei_ev.preventDefault();const liyaofei_submit=liyaofei_form.querySelector('[type="submit"]');if(liyaofei_submit.disabled)return;liyaofei_submit.disabled=true;
      // 用 FormData 抓取表单全部字段并转成对象
      const liyaofei_key=liyaofei_form.dataset.form,liyaofei_f=new FormData(liyaofei_form),liyaofei_obj=Object.fromEntries(liyaofei_f),liyaofei_item=liyaofei_edit?.item;
      if (liyaofei_key==='filters') {
        if (!liyaofei_saving) {
          liyaofei_filters=liyaofei_obj;
          if (liyaofei_tab==='bookings') liyaofei_syncOrderQuery(liyaofei_tab,liyaofei_filters);
          liyaofei_edit=null;
          liyaofei_page=1;
          await liyaofei_fetchItems({focus:true});
        }
        liyaofei_submit.disabled=false;
        return;
      }
      let liyaofei_task,liyaofei_reviewed=false;
      if(liyaofei_key==='venue'){
        const {name:liyaofei_name,category:liyaofei_category,location:liyaofei_location,description:liyaofei_description,open:liyaofei_open,facilities:liyaofei_facilities,rules:liyaofei_rules}=liyaofei_obj;
        // 整理字段类型（布尔值、数组），组装 venue 明细字段
        const liyaofei_fields={name:liyaofei_name,category:liyaofei_category,location:liyaofei_location,description:liyaofei_description,open:liyaofei_open==='true',facilities:liyaofei_splitLines(liyaofei_facilities),rules:liyaofei_splitLines(liyaofei_rules)};
        if(liyaofei_item?.open && !liyaofei_fields.open){
          const liyaofei_feedback=liyaofei_form.querySelector('[role="alert"]');
          liyaofei_feedback.textContent='';
          try{
            const liyaofei_choice=await liyaofei_reviewClosure({target:liyaofei_item.name,path:'venues/'+liyaofei_actionId(liyaofei_item.id)});
            if(!liyaofei_choice){liyaofei_submit.disabled=false;return;}
            Object.assign(liyaofei_fields,liyaofei_choice);
            liyaofei_reviewed=true;
          }catch(liyaofei_err){
            if(liyaofei_err.status===401)location.assign(liyaofei_signInUrl());
            else liyaofei_feedback.textContent=liyaofei_err.message;
            liyaofei_submit.disabled=false;
            return;
          }
        }
        // 组装 { id, capacity, venue } 嵌套对象，调 liyaofei_call 发 POST /api/venues
        liyaofei_task=()=>liyaofei_call(liyaofei_item?'venues/'+liyaofei_actionId(liyaofei_item.id):'venues',{privateRoute:true,method:liyaofei_item?'PUT':'POST',body:liyaofei_item?liyaofei_fields:{id:liyaofei_obj.id,capacity:+liyaofei_obj.capacity,venue:liyaofei_fields}});
      }else if(liyaofei_key==='user')liyaofei_task=()=>liyaofei_call(liyaofei_item?'admin/users/'+liyaofei_actionId(liyaofei_item.id):'admin/users',{privateRoute:true,method:liyaofei_item?'PUT':'POST',body:liyaofei_item?{...liyaofei_obj,enabled:liyaofei_obj.enabled==='true'}:liyaofei_obj});
      else liyaofei_task=()=>liyaofei_call('venues/'+liyaofei_actionId(liyaofei_item.id)+'/image',{privateRoute:true,method:'POST',body:liyaofei_f});
      const liyaofei_problem=await liyaofei_run(async()=>{await liyaofei_task();
        if(liyaofei_key==='venue'&&(!liyaofei_item||liyaofei_filters.q===liyaofei_item.name)){liyaofei_filters={q:liyaofei_obj.name};liyaofei_page=1;}
      },'已保存到本机数据库');
      if(liyaofei_problem){liyaofei_form.querySelector('[role="alert"]').textContent=liyaofei_closureError(liyaofei_problem,liyaofei_reviewed);liyaofei_submit.disabled=false;}
    });
  });
  await liyaofei_fetchItems();
}export{liyaofei_mountManage};
