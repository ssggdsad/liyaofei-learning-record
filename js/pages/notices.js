// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_boot, liyaofei_heading, liyaofei_empty, liyaofei_back, liyaofei_e, liyaofei_chips, liyaofei_on, liyaofei_confirmAction, liyaofei_toast } from '../ui.js';
import { liyaofei_areaApi } from './area-schedule.js';
import { liyaofei_problem, liyaofei_stamp } from './area-views.js';
import { liyaofei_signInUrl, liyaofei_call } from '../server.js';
import { liyaofei_watchHref } from './liyaofei_watch-target.js';

function liyaofei_noticeKind(liyaofei_kind,liyaofei_target) {
  const liyaofei_slot = liyaofei_kind === 'vacancy' && liyaofei_watchHref(liyaofei_target);
  if (liyaofei_slot) return ['空位提醒',liyaofei_slot,'查看该时段余量'];
  if (liyaofei_kind === 'vacancy' || liyaofei_kind === 'watch') return ['空位提醒','venues.html','查看场馆余量'];
  if (/partner/i.test(liyaofei_kind)) return ['约伴动态','partners.html','查看运动搭子'];
  if (/event|activity/i.test(liyaofei_kind)) return ['活动通知','activities.html','查看活动'];
  if (['booking','check-in','cancelled','expired'].includes(liyaofei_kind)) return ['预约通知','bookings.html','查看我的预约'];
  return ['站内通知'];
}
liyaofei_boot(async liyaofei_app => {
  if (!liyaofei_app.server) {
    liyaofei_app.mount(() => liyaofei_empty('站内消息需要在线账号','请通过全栈网站登录，查看同一账号在电脑和手机上收到的消息。','profile.html','返回我的')); return;
  }
  const liyaofei_api = liyaofei_areaApi(), liyaofei_reading = new Set();
  const liyaofei_cancelling = new Set();
  let liyaofei_filter = new URLSearchParams(location.search).get('view')==='watches'?'空位提醒':'全部';
  let liyaofei_rows = [], liyaofei_loading = true, liyaofei_error = '', liyaofei_writeError = '', liyaofei_epoch = 0;
  async function liyaofei_load() {
    const liyaofei_request = ++liyaofei_epoch;
    liyaofei_loading = true; liyaofei_error = ''; liyaofei_app.refresh();
    try {
      const liyaofei_list = liyaofei_filter==='空位提醒'
        ? await liyaofei_call('watches',{privateRoute:true})
        : await liyaofei_api.messages();
      if (liyaofei_epoch === liyaofei_request) liyaofei_rows = liyaofei_list;
    } catch (liyaofei_err) {
      if (liyaofei_err.status === 401) { location.assign(liyaofei_signInUrl()); return; }
      if (liyaofei_epoch === liyaofei_request) liyaofei_error = liyaofei_err.message;
    } finally { if (liyaofei_epoch === liyaofei_request) { liyaofei_loading = false; liyaofei_app.refresh(); } }
  }
  function liyaofei_message(liyaofei_m) {
    const [liyaofei_title,liyaofei_href,liyaofei_action] = liyaofei_noticeKind(liyaofei_m.kind,liyaofei_m.target);
    return `<article class="liyaofei_notice-item" data-message-id="${liyaofei_e(liyaofei_m.id)}" data-read="${liyaofei_m.read === true}"><div><span class="liyaofei_slot-state" data-state="${liyaofei_m.read ? 'ended' : 'available'}">${liyaofei_m.read ? '已读' : '未读'}</span><h2>${liyaofei_title}</h2><time datetime="${liyaofei_e(liyaofei_m.createdAt)}">${liyaofei_e(liyaofei_stamp(liyaofei_m.createdAt))}</time></div>
      <p>${liyaofei_e(liyaofei_m.text)}</p><footer>${liyaofei_href ? `<a class="liyaofei_text-link" href="${liyaofei_e(liyaofei_href)}">${liyaofei_action}</a>` : ''}${!liyaofei_m.read ? `<button class="liyaofei_text-button" type="button" data-read-id="${liyaofei_e(liyaofei_m.id)}" ${liyaofei_reading.has(String(liyaofei_m.id)) ? 'disabled' : ''}>标记已读</button>` : ''}</footer></article>`;
  }
  function liyaofei_watchCard(liyaofei_w) {
    const liyaofei_link=liyaofei_watchHref(liyaofei_w);
    return `<article class="liyaofei_notice-item" data-watch-id="${liyaofei_e(liyaofei_w.id)}">
      <div><span class="liyaofei_slot-state" data-state="available">等待空位</span>
      <h2>${liyaofei_e(liyaofei_w.venueName)} · ${liyaofei_e(liyaofei_w.areaName)}</h2></div>
      <p>${liyaofei_e(liyaofei_w.date)}　${liyaofei_e(liyaofei_w.start)}–${liyaofei_e(liyaofei_w.end)}</p>
      <footer>${liyaofei_link?`<a class="liyaofei_text-link" href="${liyaofei_e(liyaofei_link)}">查看该时段余量</a>`:''}
      <button type="button" class="liyaofei_text-button" data-cancel-watch="${liyaofei_e(liyaofei_w.id)}" ${liyaofei_cancelling.has(String(liyaofei_w.id))?'disabled':''}>取消提醒</button></footer></article>`;
  }
  liyaofei_app.mount(() => {
    const liyaofei_watching=liyaofei_filter==='空位提醒';
    const liyaofei_visible = liyaofei_rows.filter(liyaofei_m => liyaofei_filter !== '未读' || !liyaofei_m.read);
    const liyaofei_count=liyaofei_watching ? liyaofei_rows.length+' 条等待中' : liyaofei_rows.filter(liyaofei_m=>!liyaofei_m.read).length+' 条未读';
    const liyaofei_blank=liyaofei_watching
      ? liyaofei_empty('没有等待中的提醒','场地满额时可在场馆详情登记。已发送的空位通知可在「全部」查看。','venues.html','去看看场馆')
      : liyaofei_empty(liyaofei_filter==='全部' ? '还没有消息' : '没有未读消息','有新的运动动态时，会显示在这里。','venues.html','去看看场馆');
    return `<div class="liyaofei_inbox">${liyaofei_back('profile.html','返回我的')}<div class="liyaofei_directory-intro">${liyaofei_heading('站内消息','预约、空位提醒、活动和约伴动态。')}<button class="liyaofei_button liyaofei_button-secondary" type="button" data-reload>刷新消息</button></div>
      <div class="liyaofei_inbox-filters">${liyaofei_chips(['全部','未读','空位提醒'],liyaofei_filter,'notice-filter')}${!liyaofei_loading && !liyaofei_error ? `<span class="liyaofei_note">${liyaofei_count}</span>` : ''}</div>
      ${liyaofei_watching?'<p class="liyaofei_note">出现空位时会发站内消息，不保留名额。请打开时段确认余量并自行预约。开场后或日程冲突时提醒失效。</p>':''}
      ${liyaofei_writeError ? `<p class="liyaofei_form-error" role="alert">${liyaofei_e(liyaofei_writeError)}</p>` : ''}<section class="liyaofei_inbox-list" aria-live="polite">${liyaofei_loading ? '<p role="status">正在读取消息…</p>' : liyaofei_error ? liyaofei_problem(liyaofei_error) : liyaofei_visible.length ? liyaofei_visible.map(liyaofei_watching?liyaofei_watchCard:liyaofei_message).join('') : liyaofei_blank}</section></div>`;
  }, () => {
    liyaofei_on('[data-notice-filter]','click',liyaofei_ev=>{
      liyaofei_filter=liyaofei_ev.currentTarget.dataset.noticeFilter;
      liyaofei_writeError='';
      const liyaofei_url=new URL(location.href);
      if(liyaofei_filter==='空位提醒')liyaofei_url.searchParams.set('view','watches');
      else liyaofei_url.searchParams.delete('view');
      history.replaceState(null,'',liyaofei_url);
      liyaofei_load();
    });
    liyaofei_on('[data-cancel-watch]','click',async liyaofei_ev=>{
      const liyaofei_button=liyaofei_ev.currentTarget;
      const liyaofei_id=liyaofei_button.dataset.cancelWatch;
      if(liyaofei_cancelling.has(liyaofei_id)||!await liyaofei_confirmAction('取消空位提醒？','这个日期和时段再有空位时，将不再通知你。'))return;
      liyaofei_cancelling.add(liyaofei_id);liyaofei_button.disabled=true;liyaofei_writeError='';
      try{
        await liyaofei_call('watches/'+encodeURIComponent(liyaofei_id),{method:'DELETE',privateRoute:true});
        liyaofei_toast('空位提醒已取消');
        await liyaofei_load();
      }catch(liyaofei_err){
        if(liyaofei_err.status===401)location.assign(liyaofei_signInUrl());
        else if(liyaofei_err.status===404){liyaofei_toast('提醒已更新，请查看最新列表');await liyaofei_load();}
        else liyaofei_writeError=liyaofei_err.message;
      }finally{liyaofei_cancelling.delete(liyaofei_id);liyaofei_app.refresh();}
    });
    liyaofei_on('[data-reload],[data-area-retry]','click',liyaofei_load);
    liyaofei_on('[data-read-id]','click',async liyaofei_ev => {
      const liyaofei_id = liyaofei_ev.currentTarget.dataset.readId;
      if (liyaofei_reading.has(liyaofei_id)) return;
      liyaofei_reading.add(liyaofei_id); liyaofei_ev.currentTarget.disabled = true; liyaofei_writeError = '';
      try {
        await liyaofei_api.read(liyaofei_id);
        await liyaofei_load();
      } catch (liyaofei_err) { if (liyaofei_err.status === 401) location.assign(liyaofei_signInUrl()); else liyaofei_writeError = liyaofei_err.message; }
      finally { liyaofei_reading.delete(liyaofei_id); liyaofei_app.refresh(); }
    });
  });
  document.addEventListener('visibilitychange',() => { if (!document.hidden) liyaofei_load(); });
  window.addEventListener('pageshow',liyaofei_ev => { if (liyaofei_ev.persisted) liyaofei_load(); });
  await liyaofei_load();
});
