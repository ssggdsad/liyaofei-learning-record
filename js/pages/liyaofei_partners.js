// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723
import { liyaofei_boot, liyaofei_heading, liyaofei_empty, liyaofei_e, liyaofei_confirmAction, liyaofei_coverSrc } from '../ui.js';
import { liyaofei_call, liyaofei_signInUrl } from '../server.js';

liyaofei_boot(async liyaofei_app => {
  if (!liyaofei_app.server) {
    liyaofei_app.mount(() => liyaofei_empty('运动搭子需要全栈模式', '开启本机服务后，可用自己的场地预约发布或加入约伴。', 'activities.html', '查看活动'));
    return;
  }
  const liyaofei_user = liyaofei_app.store.user;
  const liyaofei_q = liyaofei_selector => liyaofei_app.root.querySelector(liyaofei_selector);
  const liyaofei_post = (liyaofei_path, liyaofei_body) => liyaofei_call(liyaofei_path, {method:'POST',privateRoute:true,body:liyaofei_body});
  let liyaofei_mine = false, liyaofei_rows = [], liyaofei_version = 0, liyaofei_busy = false;
  const liyaofei_venues=liyaofei_app.store.dataset.venues.items;let liyaofei_stock=[],liyaofei_seq=0;
  const liyaofei_notice = liyaofei_text => { liyaofei_q('#liyaofei_partner_feedback').textContent = liyaofei_text; };
  const liyaofei_when = liyaofei_p => `${liyaofei_p.date}　${liyaofei_p.start}–${liyaofei_p.end}`;
  const liyaofei_states = {joined:'已参加', left:'已退出', released:'预约已失效', closed:'约伴已关闭'};
  const liyaofei_reasons = {expired:'发起人未签到', cancelled:'发起人已取消预约', left:'发起人已关闭约伴'};

  function liyaofei_card(liyaofei_p) {
    const liyaofei_member = liyaofei_p.myState === 'joined';
    const liyaofei_open = liyaofei_p.status === 'open';
    let liyaofei_action = '';
    if (liyaofei_open && !liyaofei_user) {
      liyaofei_action = `<a class="liyaofei_button liyaofei_button-ghost" href="${liyaofei_e(liyaofei_signInUrl())}">登录后加入</a>`;
    } else if (liyaofei_open && liyaofei_member) {
      liyaofei_action = `<button type="button" class="liyaofei_button liyaofei_button-ghost" data-action="leave">${liyaofei_p.host?'关闭约伴':'退出约伴'}</button><label><input type="checkbox" data-cancel> 同时取消我自己的预约</label>`;
    } else if (liyaofei_open) {
      const liyaofei_label = liyaofei_p.linkBookingId ? '关联我的已有预约并加入' : liyaofei_p.started ? '补约并签到加入' : '预约并加入';
      liyaofei_action = `<button type="button" class="liyaofei_button" data-action="join" ${liyaofei_p.joinable?'':'disabled'}>${liyaofei_p.joinable?liyaofei_label:'暂无可加入名额'}</button>`;
    }
    const liyaofei_status = liyaofei_p.closeReason ? liyaofei_reasons[liyaofei_p.closeReason] || '已关闭' : liyaofei_open ? '' : '已结束';
    const liyaofei_img=liyaofei_coverSrc(liyaofei_venues.find(liyaofei_v=>liyaofei_v.id===liyaofei_p.venueId)?.image||'images/track.svg');
    const liyaofei_map='arena.html?'+new URLSearchParams({venueId:liyaofei_p.venueId,areaId:liyaofei_p.areaId,date:liyaofei_p.date,slotId:liyaofei_p.slotId});
    const liyaofei_board=liyaofei_user?`<details data-board><summary>行前集合留言板 · ${liyaofei_p.messageCount}</summary><div data-board-list aria-live="polite"></div>${liyaofei_open?'<form data-message-form><div data-reply-banner hidden><span></span><button type="button" class="liyaofei_button liyaofei_button-ghost" data-stop-reply>取消回复</button></div><label>集合留言<input name="body" required maxlength="300" placeholder="集合位置或需要携带的装备"></label><button type="submit" class="liyaofei_button">发留言</button></form>':''}</details>`:'<p>登录后可查看行前集合留言。</p>';
    return `<article class="liyaofei_event-line" data-party="${liyaofei_e(liyaofei_p.id)}"><img class="liyaofei_party_cover" src="${liyaofei_e(liyaofei_img)}" alt="" loading="lazy"><h3>${liyaofei_e(liyaofei_p.sport)} · ${liyaofei_e(liyaofei_p.areaName)}</h3>
      <p>${liyaofei_e(liyaofei_p.note)}</p><p class="liyaofei_event-info">${liyaofei_e(liyaofei_when(liyaofei_p))}<br>${liyaofei_e(liyaofei_p.venueName)} · 发起人 ${liyaofei_e(liyaofei_p.hostName)}</p>
      <p>同行 ${liyaofei_p.joinedGuests}/${liyaofei_p.guestLimit} 人${liyaofei_open?` · 搭子余 ${liyaofei_p.guestRemaining} 位 · 区域还可新约 ${liyaofei_p.bookingRemaining} 位`:''}</p>
      <p class="liyaofei_event-info">${[liyaofei_status,liyaofei_p.host?'我发起的':liyaofei_states[liyaofei_p.myState]].filter(Boolean).map(liyaofei_e).join(' · ')}</p><div class="liyaofei_actions">${liyaofei_action}<a href="${liyaofei_e(liyaofei_map)}">在 3D 校园查看 ↗</a></div><progress aria-label="招募进度" max="${liyaofei_p.guestLimit+1}" value="${liyaofei_p.joinedGuests+1}"></progress><small>同行：${liyaofei_e((liyaofei_p.memberNames||[]).join('、')||'暂无')}</small>${liyaofei_board}</article>`;
  }
  function liyaofei_drawFeed(){
    const liyaofei_filter=liyaofei_q('[data-party-filter]');const liyaofei_s=liyaofei_filter.elements;const liyaofei_k=liyaofei_s.keyword.value.trim();
    const liyaofei_filtered=liyaofei_rows.filter(liyaofei_p=>(!liyaofei_s.venue.value||liyaofei_p.venueId===liyaofei_s.venue.value)&&(!liyaofei_s.sport.value||liyaofei_p.sport.includes(liyaofei_s.sport.value))&&(!liyaofei_s.free.checked||liyaofei_p.joinable)&&(!liyaofei_k||[liyaofei_p.sport,liyaofei_p.note,liyaofei_p.hostName,liyaofei_p.areaName].join(' ').includes(liyaofei_k)));
    liyaofei_q('#liyaofei_parties').innerHTML=liyaofei_filtered.map(liyaofei_card).join('')||'<p>没有符合条件的约伴。</p>';
    const liyaofei_open=liyaofei_rows.filter(liyaofei_p=>liyaofei_p.status==='open');liyaofei_q('[data-party-stats]').textContent='招募中 '+liyaofei_open.length+' 局　·　剩余 '+liyaofei_open.reduce((liyaofei_n,liyaofei_p)=>liyaofei_n+liyaofei_p.guestRemaining,0)+' 席　·　此列表我参与 '+liyaofei_rows.filter(liyaofei_p=>liyaofei_p.myState==='joined').length+' 局';
  }
  async function liyaofei_reload(liyaofei_withOptions=false) {
    const liyaofei_seq=++liyaofei_version;
    const [liyaofei_feed,liyaofei_orders] = await Promise.all([
      liyaofei_call(liyaofei_mine?'me/partners':'partners',{privateRoute:Boolean(liyaofei_user)}),
      liyaofei_user && liyaofei_withOptions ? liyaofei_call('me/partner-bookings',{privateRoute:true}) : null
    ]);
    if (liyaofei_version!==liyaofei_seq) return;
    liyaofei_rows=liyaofei_feed;
    liyaofei_drawFeed();
    if (liyaofei_orders) {
      const liyaofei_select=liyaofei_q('[name="bookingId"]'), liyaofei_selected=liyaofei_select.value;
      liyaofei_select.innerHTML='<option value="">选择我的区域预约</option>'+liyaofei_orders.map(liyaofei_b=>`<option value="${liyaofei_e(liyaofei_b.id)}">${liyaofei_e(liyaofei_b.venueName+' · '+liyaofei_b.areaName+' · '+liyaofei_when(liyaofei_b))}</option>`).join('');
      if (liyaofei_orders.some(liyaofei_b=>liyaofei_b.id===liyaofei_selected)) liyaofei_select.value=liyaofei_selected;
      liyaofei_q('#liyaofei_no_booking').hidden=liyaofei_orders.length>0;
      liyaofei_q('#liyaofei_publish button').disabled=!liyaofei_orders.length;
    }
  }
  async function liyaofei_do(liyaofei_task) {
    if (liyaofei_busy) return;
    liyaofei_busy=true;
    try {
      let liyaofei_reloadNeeded=true;
      try { liyaofei_reloadNeeded=await liyaofei_task()!==false; }
      catch (liyaofei_error) { liyaofei_notice(liyaofei_error.message); }
      if(liyaofei_reloadNeeded)await liyaofei_reload(true);
    } catch (liyaofei_error) { liyaofei_notice(liyaofei_error.message); }
    finally { liyaofei_busy=false; }
  }
  liyaofei_app.mount(()=>`${liyaofei_heading('运动约伴广场','找一场同路的球局。已有预约可以招募同行，也可以一次完成订场和发起。')}
    <p class="liyaofei_event-feedback" id="liyaofei_partner_feedback" role="status"></p>
    <p data-party-stats class="liyaofei_party_stats"></p><form data-party-filter class="liyaofei_party_filters" role="search"><label>运动<select name="sport"><option value="">全部运动</option>${['跑步','篮球','羽毛球','健身'].map(liyaofei_v=>'<option>'+liyaofei_v+'</option>').join('')}</select></label><label>场馆<select name="venue"><option value="">全部场馆</option>${liyaofei_venueOptions()}</select></label><label>关键词<input type="search" name="keyword" placeholder="项目、集合地点或发起人"></label><label><input type="checkbox" name="free"> 仅看有空位</label></form>
    <div class="liyaofei_events-layout"><section class="liyaofei_event-panel"><div class="liyaofei_actions liyaofei_event-tabs">
      <button class="liyaofei_button liyaofei_button-ghost" data-feed="all" aria-pressed="true">正在招募</button>${liyaofei_user?'<button class="liyaofei_button liyaofei_button-ghost" data-feed="mine" aria-pressed="false">我的约伴</button>':''}
      <button class="liyaofei_button liyaofei_button-ghost" data-feed="refresh">刷新</button></div><div id="liyaofei_parties" aria-live="polite">正在读取约伴…</div></section>
    <aside class="liyaofei_event-panel"><h2>发起约伴</h2>${liyaofei_user?`<label>发起方式<select data-publish-mode><option value="existing">用我的已有预约发起</option><option value="direct">现场选馆一键订场并招募</option></select></label><form id="liyaofei_direct_party" class="liyaofei_event-form" hidden><label>日期<input type="date" name="date" required></label><label>场馆<select name="venueId" required>${liyaofei_venueOptions()}</select></label><label>区域<select name="areaId" required></select></label><label>实时余量时段<select name="slotId" required></select></label><label>运动<input name="sport" maxlength="24" required></label><label>同行人数<input name="guestLimit" type="number" min="1" max="239" value="1" required></label><label>集合说明<textarea name="note" maxlength="500" required></textarea></label><button class="liyaofei_button" type="submit">一键订场并招募</button></form><form class="liyaofei_event-form" id="liyaofei_publish"><label>已预约的区域和时段<select name="bookingId" required></select></label>
      <p id="liyaofei_no_booking" class="liyaofei_event-info" hidden>暂无可用于发起约伴的预约。<a href="venues.html">去预约场地</a></p><label>运动<input name="sport" maxlength="24" placeholder="例如 羽毛球双打" required></label>
      <label>希望再来几位搭子<input name="guestLimit" type="number" min="1" max="239" value="1" required></label><label>约伴说明<textarea name="note" maxlength="500" placeholder="集合位置、运动强度或需携带的装备" required></textarea></label>
      <button class="liyaofei_button" disabled>发布约伴</button></form>`:`<a class="liyaofei_button" href="${liyaofei_e(liyaofei_signInUrl())}">登录后发布</a>`}</aside></div>`,()=>{});
  liyaofei_app.root.addEventListener('click',liyaofei_ev=>{
    const liyaofei_feed=liyaofei_ev.target.closest('[data-feed]');
    if (liyaofei_feed && !liyaofei_busy) {
      if (liyaofei_feed.dataset.feed!=='refresh') liyaofei_mine=liyaofei_feed.dataset.feed==='mine';
      for (const liyaofei_b of liyaofei_app.root.querySelectorAll('[data-feed]:not([data-feed="refresh"])')) liyaofei_b.setAttribute('aria-pressed',String((liyaofei_b.dataset.feed==='mine')===liyaofei_mine));
      liyaofei_reload(true).catch(liyaofei_err=>liyaofei_notice(liyaofei_err.message)); return;
    }
    const liyaofei_button=liyaofei_ev.target.closest('[data-action]');
    if (!liyaofei_button) return;
    const liyaofei_article=liyaofei_button.closest('[data-party]');
    const liyaofei_p=liyaofei_rows.find(liyaofei_item=>liyaofei_item.id===liyaofei_article.dataset.party);
    if (!liyaofei_p) return;
    liyaofei_do(async()=>{
      const liyaofei_path='partners/'+encodeURIComponent(liyaofei_p.id)+'/';
      const liyaofei_meeting=[liyaofei_p.venueName,liyaofei_p.areaName,liyaofei_when(liyaofei_p)].filter(Boolean).join(' · ')+'。';
      if (liyaofei_button.dataset.action==='join') {
        const liyaofei_explain=liyaofei_p.linkBookingId?'将使用你在该区域、该时段已有的有效预约。':liyaofei_p.started?'时段已经开始。确认后将创建补约并立即签到，只使用剩余时间。':'确认后将为你创建该区域和时段的预约。';
        if (!await liyaofei_confirmAction('加入这次约伴？',liyaofei_meeting+liyaofei_explain,'确认加入')) return false;
        await liyaofei_post(liyaofei_path+'join',{linkBookingId:liyaofei_p.linkBookingId,confirmLate:liyaofei_p.started && !liyaofei_p.linkBookingId});
        liyaofei_notice('已加入约伴。');
      } else {
        const liyaofei_cancel=liyaofei_article.querySelector('[data-cancel]').checked;
        const liyaofei_action=liyaofei_p.host?'关闭约伴':'退出约伴';
        const liyaofei_effect=(liyaofei_cancel?'将同时取消你自己的预约。':'你的场地预约将保留。')+(liyaofei_p.host?'其他参与者保留各自的预约。':'');
        if (!await liyaofei_confirmAction('确认'+liyaofei_action+'？',liyaofei_meeting+liyaofei_effect,liyaofei_action+(liyaofei_cancel?'并退订':''))) return false;
        await liyaofei_post(liyaofei_path+'leave',{cancelBooking:liyaofei_cancel});
        liyaofei_notice(liyaofei_cancel?'约伴已更新，你的预约已取消。':'约伴已更新，你的预约已保留。');
      }
    });
  });
  liyaofei_q('#liyaofei_publish')?.addEventListener('submit',liyaofei_ev=>{
    liyaofei_ev.preventDefault(); const liyaofei_form=liyaofei_ev.currentTarget;
    liyaofei_do(async()=>{
      const liyaofei_f=Object.fromEntries(new FormData(liyaofei_form));
      await liyaofei_post('partners',{...liyaofei_f,guestLimit:Number(liyaofei_f.guestLimit)});
      liyaofei_form.reset(); liyaofei_notice('已发布约伴。');
    });
  });
  function liyaofei_venueOptions(){return liyaofei_venues.filter(liyaofei_v=>liyaofei_v.open).map(liyaofei_v=>`<option value="${liyaofei_e(liyaofei_v.id)}">${liyaofei_e(liyaofei_v.name)}</option>`).join('');}
  const liyaofei_filter=liyaofei_q('[data-party-filter]');liyaofei_filter.onsubmit=liyaofei_ev=>liyaofei_ev.preventDefault();liyaofei_filter.oninput=liyaofei_drawFeed;
  const liyaofei_boardReads = new Map();
  const liyaofei_boardPath = liyaofei_id => 'partners/' + encodeURIComponent(liyaofei_id) + '/messages';
  function liyaofei_showMessages(liyaofei_id, liyaofei_list) {
    const liyaofei_party = liyaofei_rows.find(liyaofei_row => String(liyaofei_row.id) === liyaofei_id);
    if (liyaofei_party) liyaofei_party.messageCount = liyaofei_list.length;
    const liyaofei_board = liyaofei_q(`[data-party="${CSS.escape(liyaofei_id)}"] [data-board]`);
    if (!liyaofei_board) return;
    liyaofei_board.querySelector('summary').textContent = `行前集合留言板 · ${liyaofei_list.length}`;
    const liyaofei_writable=liyaofei_board.querySelector('[data-message-form]');
    liyaofei_board.querySelector('[data-board-list]').innerHTML=liyaofei_list.map(liyaofei_m=>{
      const liyaofei_reply=liyaofei_writable && liyaofei_m.userId!==liyaofei_user.id
        ? `<button type="button" class="liyaofei_button liyaofei_button-ghost" data-reply="${liyaofei_e(liyaofei_m.id)}" data-author="${liyaofei_e(liyaofei_m.authorName)}">回复</button>` : '';
      return `<p><strong>${liyaofei_e(liyaofei_m.authorName)}${liyaofei_m.isHost?' · 发起人':''}</strong>　${liyaofei_e(liyaofei_m.body)} ${liyaofei_reply}</p>`;
    }).join('') || '<p>还没有集合留言。</p>';
  }
  function liyaofei_replyState(liyaofei_form,liyaofei_button){
    const liyaofei_author=liyaofei_button?.dataset.author || '';
    const liyaofei_banner=liyaofei_form.querySelector('[data-reply-banner]');
    liyaofei_banner.hidden=!liyaofei_author;
    liyaofei_banner.querySelector('span').textContent=liyaofei_author?'正在回复 '+liyaofei_author:'';
    liyaofei_form.dataset.replyTo=liyaofei_button?.dataset.reply || '';
    liyaofei_form.elements.body.maxLength=liyaofei_author?300-('回复 '+liyaofei_author+' · ').length:300;
    liyaofei_form.querySelector('[type=submit]').textContent=liyaofei_author?'发送回复':'发留言';
  }
  liyaofei_app.root.addEventListener('click',liyaofei_event=>{
    const liyaofei_button=liyaofei_event.target.closest('[data-reply],[data-stop-reply]');
    if (!liyaofei_button) return;
    const liyaofei_form=liyaofei_button.closest('[data-board]').querySelector('[data-message-form]');
    if (!liyaofei_form || liyaofei_form.querySelector('[type=submit]').disabled) return;
    liyaofei_replyState(liyaofei_form,liyaofei_button);
    liyaofei_form.elements.body.focus();
  });
  liyaofei_app.root.addEventListener('toggle', async liyaofei_ev => {
    const liyaofei_board = liyaofei_ev.target;
    if (!liyaofei_board.matches('[data-board]') || !liyaofei_board.open) return;
    const liyaofei_id = liyaofei_board.closest('[data-party]').dataset.party;
    const liyaofei_read = Symbol();
    liyaofei_boardReads.set(liyaofei_id, liyaofei_read);
    try {
      const liyaofei_list = await liyaofei_call(liyaofei_boardPath(liyaofei_id), {privateRoute: true});
      if (liyaofei_boardReads.get(liyaofei_id) === liyaofei_read) liyaofei_showMessages(liyaofei_id, liyaofei_list);
    } catch (liyaofei_error) {
      if (liyaofei_boardReads.get(liyaofei_id) === liyaofei_read) liyaofei_board.querySelector('[data-board-list]').textContent = liyaofei_error.message;
    } finally {
      if (liyaofei_boardReads.get(liyaofei_id) === liyaofei_read) liyaofei_boardReads.delete(liyaofei_id);
    }
  }, true);
  liyaofei_app.root.addEventListener('submit', async liyaofei_ev => {
    const liyaofei_form = liyaofei_ev.target;
    if (!liyaofei_form.matches('[data-message-form]')) return;
    liyaofei_ev.preventDefault();
    const liyaofei_button = liyaofei_form.querySelector('[type=submit]');
    if (liyaofei_button.disabled) return;
    liyaofei_button.disabled = true;
    const liyaofei_id = liyaofei_form.closest('[data-party]').dataset.party;
    try {
      const liyaofei_body=liyaofei_form.elements.body.value.trim();
      if (!liyaofei_body) throw new Error('请输入留言内容。');
      const liyaofei_formData={body:liyaofei_body};
      if (liyaofei_form.dataset.replyTo) liyaofei_formData.replyTo=Number(liyaofei_form.dataset.replyTo);
      const liyaofei_list=await liyaofei_post(liyaofei_boardPath(liyaofei_id),liyaofei_formData);
      liyaofei_boardReads.delete(liyaofei_id); // 更早发出的读取不能覆盖刚发表的留言。
      liyaofei_showMessages(liyaofei_id, liyaofei_list);
      liyaofei_form.reset();
      liyaofei_replyState(liyaofei_form);
      liyaofei_notice('集合留言已发布。');
    } catch (liyaofei_error) {
      liyaofei_notice(liyaofei_error.message);
    } finally {
      liyaofei_button.disabled = false;
    }
  });
  const liyaofei_direct=liyaofei_q('#liyaofei_direct_party');if(liyaofei_direct){
    const liyaofei_f=liyaofei_direct.elements;const liyaofei_today=(await liyaofei_call('config')).date;const liyaofei_offset=liyaofei_n=>new Date(Date.parse(liyaofei_today+'T12:00:00Z')+86400000*liyaofei_n).toISOString().slice(0,10);liyaofei_f.date.min=liyaofei_today;liyaofei_f.date.max=liyaofei_offset(6);liyaofei_f.date.value=liyaofei_offset(1);
    const liyaofei_slots=()=>{liyaofei_f.slotId.innerHTML=liyaofei_stock.filter(liyaofei_s=>liyaofei_s.areaId===liyaofei_f.areaId.value).map(liyaofei_s=>`<option value="${liyaofei_e(liyaofei_s.slotId)}">${liyaofei_e(liyaofei_s.start+'–'+liyaofei_s.end)} · 余 ${liyaofei_s.remaining}</option>`).join('');liyaofei_direct.querySelector('button').disabled=!liyaofei_f.slotId.value;};
    const liyaofei_load=async()=>{const liyaofei_v=++liyaofei_seq;liyaofei_stock=[];liyaofei_f.areaId.replaceChildren();liyaofei_slots();if(!liyaofei_f.date.validity.valid)return;try{const liyaofei_rows=await liyaofei_call('area-slots?'+new URLSearchParams({venueId:liyaofei_f.venueId.value,date:liyaofei_f.date.value}));if(liyaofei_v!==liyaofei_seq)return;liyaofei_stock=liyaofei_rows.filter(liyaofei_s=>liyaofei_s.state==='available'&&liyaofei_s.capacity>1&&liyaofei_s.remaining>0);const liyaofei_seen=new Set();for(const liyaofei_s of liyaofei_stock)if(!liyaofei_seen.has(liyaofei_s.areaId)){liyaofei_seen.add(liyaofei_s.areaId);liyaofei_f.areaId.add(new Option(liyaofei_s.areaName,liyaofei_s.areaId));}liyaofei_slots();if(!liyaofei_stock.length)liyaofei_notice('该日暂无可招募的开放时段。');}catch(liyaofei_e){liyaofei_notice(liyaofei_e.message);}};
    liyaofei_q('[data-publish-mode]').onchange=liyaofei_ev=>{liyaofei_direct.hidden=liyaofei_ev.target.value!=='direct';liyaofei_q('#liyaofei_publish').hidden=!liyaofei_direct.hidden;if(!liyaofei_direct.hidden)liyaofei_load();};liyaofei_f.date.onchange=liyaofei_f.venueId.onchange=liyaofei_load;liyaofei_f.areaId.onchange=liyaofei_slots;
    liyaofei_direct.onsubmit=liyaofei_ev=>{liyaofei_ev.preventDefault();liyaofei_do(async()=>{const liyaofei_b=liyaofei_direct.querySelector('button');liyaofei_b.disabled=true;try{const liyaofei_data=Object.fromEntries(new FormData(liyaofei_direct));await liyaofei_post('partners/book-and-publish',{...liyaofei_data,guestLimit:Number(liyaofei_data.guestLimit),confirmLate:false});liyaofei_f.note.value='';liyaofei_notice('场地已预订，球局已发布。');}finally{await liyaofei_load();}});};
  }
  await liyaofei_reload(true);
  const liyaofei_tick=()=>{
    if (!document.hidden && !liyaofei_busy && !document.querySelector('[data-cancel]:checked, [data-board][open]') && !liyaofei_q('#liyaofei_parties').contains(document.activeElement))
      liyaofei_reload().catch(liyaofei_err=>liyaofei_notice(liyaofei_err.message));
  };
  let liyaofei_timer=null;
  function liyaofei_stopPolling(){
    clearInterval(liyaofei_timer);
    liyaofei_timer=null;
  }
  function liyaofei_resumePolling(liyaofei_refresh=true){
    if(document.hidden || liyaofei_timer!==null)return;
    if(liyaofei_refresh)liyaofei_tick();
    liyaofei_timer=setInterval(liyaofei_tick,15000);
  }
  document.addEventListener('visibilitychange',()=>document.hidden?liyaofei_stopPolling():liyaofei_resumePolling());
  window.addEventListener('pagehide',liyaofei_stopPolling);
  window.addEventListener('pageshow',()=>liyaofei_resumePolling());
  liyaofei_resumePolling(false);
});
