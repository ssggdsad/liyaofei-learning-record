// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-01 整理
import { liyaofei_boot,liyaofei_heading,liyaofei_back,liyaofei_banner,liyaofei_e,liyaofei_on,liyaofei_report,liyaofei_confirmAction,liyaofei_icon}from'../ui.js';
import { liyaofei_signInUrl}from'../server.js';
import { liyaofei_CATEGORIES}from'../domain.js';
liyaofei_boot(liyaofei_app=>liyaofei_app.mount(()=>{
  const liyaofei_p=liyaofei_app.store.state.profile;
  const liyaofei_sports=liyaofei_CATEGORIES.map(liyaofei_x=>`<label class="liyaofei_check"><input type="checkbox" name="sports" value="${liyaofei_e(liyaofei_x)}" ${liyaofei_p.preferredSports.includes(liyaofei_x)?'checked':''}>${liyaofei_e(liyaofei_x)}</label>`).join('');
  return `<div class="liyaofei_settings">${liyaofei_back('profile.html','返回我的')}${liyaofei_heading('个人设置','修改昵称、运动偏好和提醒选项。','ACCOUNT PREFERENCES')}
    <div class="liyaofei_settings-grid"><form class="liyaofei_card liyaofei_form-card" id="liyaofei_settings-form"><h2>基本资料</h2>
      <label class="liyaofei_field" for="liyaofei_display-name">昵称<input class="liyaofei_input" id="liyaofei_display-name" name="displayName" value="${liyaofei_e(liyaofei_p.displayName)}" maxlength="16" required autocomplete="nickname"><small class="liyaofei_note">1–16 个字符，可使用中文。</small></label>
      <label class="liyaofei_field" for="liyaofei_student-id">学号${liyaofei_app.server?'（可选）':''}<input class="liyaofei_input" id="liyaofei_student-id" name="studentId" value="${liyaofei_e(liyaofei_p.studentId)}" ${liyaofei_app.server?'pattern="[0-9]{6,24}" maxlength="24" inputmode="numeric"':'readonly'}><small class="liyaofei_note">${liyaofei_app.server?'可留空，限 6–24 位数字。':'课程身份展示，不能在此修改。'}</small></label>
      ${liyaofei_app.server?`<label class="liyaofei_field">邮箱（可选）<input class="liyaofei_input" name="email" type="email" pattern="[^\\s@]+@[^\\s@]+\\.[^\\s@]+" maxlength="120" autocomplete="email" value="${liyaofei_e(liyaofei_p.email)}"><small class="liyaofei_note">仅本人可见，不发送邮件。清空后保存可移除。</small></label>`:''}
      <fieldset><legend>喜欢的运动</legend><div class="liyaofei_preferences">${liyaofei_sports}</div></fieldset>
      <label class="liyaofei_check"><input name="notifications" type="checkbox" ${liyaofei_p.notifications?'checked':''}><span>${liyaofei_app.server?'接收约伴新留言和回复的站内提醒':'保存本机练习版提醒偏好'}</span></label>
      ${liyaofei_app.server?'<p class="liyaofei_note">预约变更、闭馆通知和你登记的空位提醒会照常送达。</p>':''}
      <p class="liyaofei_form-error" id="liyaofei_settings-error" role="alert"></p><button class="liyaofei_button" type="submit">${liyaofei_icon('check')}保存设置</button>
    </form>
    ${liyaofei_app.server?`<form id="liyaofei_password-form" class="liyaofei_card liyaofei_form-card"><h2>账号安全与密码</h2><p class="liyaofei_note">更新密码后将使旧会话令牌立即失效，需使用新密码重新登录。</p>
      <label class="liyaofei_field">当前密码<input class="liyaofei_input" name="currentPassword" type="password" minlength="10" maxlength="48" required autocomplete="current-password"></label>
      <label class="liyaofei_field">新密码<input class="liyaofei_input" name="newPassword" type="password" minlength="10" maxlength="48" required autocomplete="new-password"></label>
      <p class="liyaofei_form-error" id="liyaofei_password-error" role="alert"></p><button class="liyaofei_button liyaofei_button-secondary" type="submit">更新密码</button></form>`
      : `<section class="liyaofei_card liyaofei_form-card"><h2>本地数据管理</h2>${liyaofei_banner('恢复初始数据将清除当前浏览器里的报名、收藏、预约和后台修改，不会影响其他设备。')}<button class="liyaofei_button liyaofei_button-danger" id="liyaofei_reset">恢复演示初始数据</button><p class="liyaofei_note">静态演示没有真实账户或数据同步。</p></section>`}</div></div>`;
},()=>{
  liyaofei_on('#liyaofei_settings-form','submit',async liyaofei_ev=>{
    liyaofei_ev.preventDefault();const liyaofei_submit=liyaofei_ev.currentTarget.querySelector('[type="submit"]');if(liyaofei_submit.disabled)return;
    const liyaofei_f=new FormData(liyaofei_ev.currentTarget);liyaofei_submit.disabled=true;
    const liyaofei_r=await liyaofei_app.store.saveProfile({displayName:liyaofei_f.get('displayName').trim(),studentId:liyaofei_f.get('studentId'),preferredSports:liyaofei_f.getAll('sports'),notifications:liyaofei_f.has('notifications'),...(liyaofei_app.server?{email:liyaofei_f.get('email')}:{})});
    if(!liyaofei_r.ok){document.querySelector('#liyaofei_settings-error').textContent=liyaofei_r.message;liyaofei_submit.disabled=false;}liyaofei_report(liyaofei_r);
  });
  liyaofei_on('#liyaofei_password-form','submit',async liyaofei_ev=>{
    liyaofei_ev.preventDefault();const liyaofei_form=liyaofei_ev.currentTarget,liyaofei_submit=liyaofei_form.querySelector('[type="submit"]');if(liyaofei_submit.disabled)return;
    const liyaofei_values=Object.fromEntries(new FormData(liyaofei_form));liyaofei_submit.disabled=true;
    const liyaofei_result=await liyaofei_app.store.changePassword(liyaofei_values);
    if(liyaofei_result.ok){location.assign(liyaofei_signInUrl());return;}
    liyaofei_form.querySelector('#liyaofei_password-error').textContent=liyaofei_result.message;liyaofei_submit.disabled=false;liyaofei_report(liyaofei_result);
  });
  liyaofei_on('#liyaofei_reset','click',async()=>{
    if(await liyaofei_confirmAction('恢复初始数据？','所有本地修改都将清除，此操作不能撤销。'))liyaofei_report(liyaofei_app.store.reset());
  });
}));
