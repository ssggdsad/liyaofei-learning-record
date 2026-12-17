// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
import {liyaofei_call} from '../server.js';
import {liyaofei_parseBusinessTime} from '../domain.js';

export function liyaofei_canCancelEvent(liyaofei_event,liyaofei_now=Date.now()) {
  const liyaofei_time = liyaofei_event?.startTime?.slice(0,5);
  const liyaofei_start = liyaofei_parseBusinessTime(liyaofei_event?.scheduledDate,liyaofei_time);
  return !!liyaofei_start && +liyaofei_start > liyaofei_now && !liyaofei_event.resultAt &&
    !liyaofei_event.resultText && ['open','closed'].includes(liyaofei_event.status);
}

export function liyaofei_closureFields(liyaofei_impact,liyaofei_mode,liyaofei_reason='') {
  const liyaofei_text = liyaofei_reason.trim();
  if (liyaofei_text.length > 200) throw new Error('原因请控制在 200 个字以内。');
  if (!liyaofei_impact) {
    if (!liyaofei_text) throw new Error('请填写取消活动的原因。');
    return {reason:liyaofei_text};
  }
  if (liyaofei_impact.open===false) throw new Error('当前已暂停，请刷新页面后重新核对状态。');
  if (!liyaofei_impact.version || !Array.isArray(liyaofei_impact.events) ||
      !['bookings','cancellable','manual','activities','partners'].every(liyaofei_key=>
        Number.isInteger(liyaofei_impact[liyaofei_key]) && liyaofei_impact[liyaofei_key]>=0)) {
    throw new Error('影响范围不完整，请返回后重新查看。');
  }
  if (!['keep_existing','cancel_existing'].includes(liyaofei_mode)) throw new Error('请选择关闭方式。');
  if (liyaofei_mode==='cancel_existing') {
    if (liyaofei_impact.activities!==liyaofei_impact.events.length ||
        liyaofei_impact.events.some(liyaofei_ev=>liyaofei_ev.started!==true)) {
      throw new Error('请先到活动管理改期或取消未开始的活动，再重新查看影响范围。');
    }
    if (!liyaofei_text) throw new Error('请填写紧急关闭的原因。');
  }
  return {closeMode:liyaofei_mode,closeVersion:liyaofei_impact.version,closeReason:liyaofei_text};
}

export function liyaofei_closureError(liyaofei_err,liyaofei_reviewed) {
  return liyaofei_reviewed && liyaofei_err.status===409
    ? liyaofei_err.message+' 此次未保存，请再次点击保存，重新核对当前影响范围。'
    : liyaofei_err.message;
}

function liyaofei_dialogStyle() {
  if (document.querySelector('link[data-closure-style]')) return;
  const liyaofei_css = document.createElement('link');
  liyaofei_css.rel='stylesheet';
  liyaofei_css.href=new URL('../../css/liyaofei-closure.css',import.meta.url).href;
  liyaofei_css.dataset.closureStyle='';
  document.head.append(liyaofei_css);
}

// 所有写操作都由调用页面执行。关闭弹窗、返回或预览失败均不会提交原表单。
export async function liyaofei_reviewClosure({target:liyaofei_target,path:liyaofei_path,event:liyaofei_event}) {
  liyaofei_dialogStyle();
  const liyaofei_isEvent=!!liyaofei_event;
  const liyaofei_dialog=document.createElement('dialog');
  liyaofei_dialog.className='liyaofei_dialog liyaofei_closure';
  liyaofei_dialog.setAttribute(liyaofei_isEvent?'data-event-cancel':'data-close-impact','');
  liyaofei_dialog.setAttribute('aria-labelledby','liyaofei_closure_title');
  liyaofei_dialog.innerHTML=`<form>
    <h2 id="liyaofei_closure_title" tabindex="-1"></h2>
    <strong data-target></strong>
    <p role="status" data-summary></p>
    <div data-options hidden>
      <div data-impact-options>
        <ul data-events></ul>
        <fieldset><legend>关闭方式</legend>
          <label><input type="radio" name="closeMode" value="keep_existing" checked>暂停新预约，保留已有安排</label>
          <label><input type="radio" name="closeMode" value="cancel_existing">紧急关闭，取消未开始且未签到的预约</label>
        </fieldset>
        <p data-effect></p>
      </div>
      <label class="liyaofei_field"><span data-caption></span>
        <textarea class="liyaofei_input" rows="3" maxlength="200" name="${liyaofei_isEvent?'reason':'closeReason'}"></textarea>
      </label>
    </div>
    <p role="alert" data-error></p>
    <div class="liyaofei_closure-actions">
      <button type="button" class="liyaofei_button liyaofei_button-ghost" data-close-abort>取消操作</button>
      <button type="button" class="liyaofei_button liyaofei_button-secondary" data-close-back hidden>返回修改</button>
      <button class="liyaofei_button" type="submit" data-close-submit disabled>读取中…</button>
    </div>
  </form>`;
  const liyaofei_q=liyaofei_selector=>liyaofei_dialog.querySelector(liyaofei_selector);
  const liyaofei_title=liyaofei_q('h2'),liyaofei_summary=liyaofei_q('[data-summary]');
  const liyaofei_reason=liyaofei_q('textarea'),liyaofei_options=liyaofei_q('[data-options]');
  const liyaofei_submit=liyaofei_q('[data-close-submit]'),liyaofei_back=liyaofei_q('[data-close-back]');
  const liyaofei_error=liyaofei_q('[data-error]');
  const liyaofei_controller=new AbortController();
  let liyaofei_impact=null,liyaofei_result=null,liyaofei_confirming=false;
  liyaofei_title.textContent=liyaofei_isEvent?'取消活动':'查看关闭影响';
  liyaofei_q('[data-target]').textContent=liyaofei_target;
  liyaofei_summary.textContent='正在核对预约和活动…';
  liyaofei_q('[data-close-abort]').onclick=()=>liyaofei_dialog.close();
  const liyaofei_done=new Promise(liyaofei_resolve=>{
    liyaofei_dialog.onclose=()=>{
      liyaofei_controller.abort();
      liyaofei_dialog.remove();
      liyaofei_resolve(liyaofei_result);
    };
  });
  document.body.append(liyaofei_dialog);
  liyaofei_dialog.showModal();
  try {
    if(!liyaofei_isEvent){
      liyaofei_impact=await liyaofei_call('admin/'+liyaofei_path+'/close-impact',{privateRoute:true,signal:liyaofei_controller.signal});
      if(!liyaofei_dialog.open)return liyaofei_done;
      if(!liyaofei_impact)throw new Error('未读取到关闭影响，请重试。');
      liyaofei_closureFields(liyaofei_impact,'keep_existing');
      for(const liyaofei_ev of liyaofei_impact.events){
        const liyaofei_li=document.createElement('li'),liyaofei_link=document.createElement('a');
        liyaofei_link.href='events-admin.html?id='+encodeURIComponent(liyaofei_ev.id);
        liyaofei_link.textContent=liyaofei_ev.title+' · '+liyaofei_ev.date+' '+liyaofei_ev.start+(liyaofei_ev.started?' · 进行中':' · 前往处理');
        liyaofei_li.append(liyaofei_link);
        liyaofei_q('[data-events]').append(liyaofei_li);
      }
    }
  }catch(liyaofei_err){
    if(!liyaofei_dialog.open)return liyaofei_done;
    liyaofei_dialog.close();
    throw liyaofei_err;
  }
  const liyaofei_details=liyaofei_isEvent
    ? `${liyaofei_event.scheduledDate} ${liyaofei_event.startTime} · 已报名 ${liyaofei_event.enrolled} 人。取消后将通知报名用户、释放场地并归档记录。`
    : `受影响的有效预约 ${liyaofei_impact.bookings} 笔，其中可取消 ${liyaofei_impact.cancellable} 笔、需人工处理 ${liyaofei_impact.manual} 笔。涉及 ${liyaofei_impact.activities} 场活动、${liyaofei_impact.partners} 个约伴。`;
  const liyaofei_mode=()=>liyaofei_q('[name=closeMode]:checked').value;
  function liyaofei_edit(){
    liyaofei_confirming=false;
    liyaofei_options.hidden=false;
    liyaofei_back.hidden=true;
    liyaofei_error.textContent='';
    liyaofei_title.textContent=liyaofei_isEvent?'取消活动':'查看关闭影响';
    liyaofei_summary.textContent=liyaofei_details;
    const liyaofei_urgent=!liyaofei_isEvent && liyaofei_mode()==='cancel_existing';
    const liyaofei_blocked=liyaofei_urgent && (liyaofei_impact.activities!==liyaofei_impact.events.length ||
      liyaofei_impact.events.some(liyaofei_ev=>liyaofei_ev.started!==true));
    liyaofei_q('[data-impact-options]').hidden=liyaofei_isEvent;
    liyaofei_q('[data-effect]').textContent=liyaofei_urgent
      ? '已签到或正在使用的场次、已开场活动只通知并转人工处理。重新开放不会恢复已取消的预约。'
      : '已有预约和活动保留，仍可按原安排到场。';
    liyaofei_reason.required=liyaofei_urgent || liyaofei_isEvent;
    liyaofei_q('[data-caption]').textContent=(liyaofei_isEvent?'取消原因':'关闭原因')+(liyaofei_reason.required?'（必填，最多 200 字）':'（选填，最多 200 字）');
    liyaofei_submit.disabled=liyaofei_blocked;
    if(liyaofei_blocked)liyaofei_error.textContent='有未开始或尚待核实的活动，暂不能紧急关闭。请先到活动管理改期或取消，再重新查看影响范围。';
    liyaofei_submit.textContent=liyaofei_reason.required?'下一步，核对操作':'确认暂停新预约';
  }
  liyaofei_edit();
  liyaofei_q('fieldset').onchange=liyaofei_edit;
  liyaofei_back.onclick=()=>{liyaofei_edit();liyaofei_reason.focus();};
  liyaofei_q('form').onsubmit=liyaofei_ev=>{
    liyaofei_ev.preventDefault();
    if(liyaofei_submit.disabled || !liyaofei_dialog.open)return;
    let liyaofei_fields;
    try{liyaofei_fields=liyaofei_closureFields(liyaofei_impact,liyaofei_mode(),liyaofei_reason.value);}
    catch(liyaofei_err){
      liyaofei_error.textContent=liyaofei_err.message;
      liyaofei_reason.focus();
      return;
    }
    if(!liyaofei_confirming && liyaofei_reason.required){
      liyaofei_confirming=true;
      liyaofei_error.textContent='';
      liyaofei_options.hidden=true;
      liyaofei_back.hidden=false;
      liyaofei_title.textContent=liyaofei_isEvent?'确认取消这场活动？':'确认紧急关闭？';
      const liyaofei_consequence=liyaofei_isEvent?'报名用户将收到取消通知。':`将取消 ${liyaofei_impact.cancellable} 笔预约并通知当事人。已签到或已开始的安排须人工处理。`;
      liyaofei_summary.textContent=liyaofei_consequence+'\n原因：'+liyaofei_reason.value.trim();
      liyaofei_submit.textContent=liyaofei_isEvent?'确认取消活动':'确认紧急关闭';
      liyaofei_back.focus();
      return;
    }
    liyaofei_result=liyaofei_fields;
    liyaofei_submit.disabled=true;
    liyaofei_dialog.close();
  };
  return liyaofei_done;
}
