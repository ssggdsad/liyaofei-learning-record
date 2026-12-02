// 李垚飞 · 24001010723 · 2026-12-01 整理
import { boot, heading, back, banner, e, on, report, confirmAction, icon } from '../ui.js';
import { signInUrl } from '../server.js';
import { CATEGORIES } from '../domain.js';
boot(app=>app.mount(()=>{
  const p=app.store.state.profile;
  const sports=CATEGORIES.map(x=>`<label class="li-check"><input type="checkbox" name="sports" value="${e(x)}" ${p.preferredSports.includes(x)?'checked':''}>${e(x)}</label>`).join('');
  return `<div class="li-settings">${back('profile.html','返回我的')}${heading('个人设置','修改昵称、运动偏好和提醒选项。')}
    <form class="li-card li-form-card" id="li-settings-form"><h2>基本资料</h2>
      <label class="li-field" for="li-display-name">昵称<input class="li-input" id="li-display-name" name="displayName" value="${e(p.displayName)}" maxlength="16" required autocomplete="nickname"><small class="li-note">1–16 个字符，可使用中文。</small></label>
      <label class="li-field" for="li-student-id">学号${app.server?'（可选）':''}<input class="li-input" id="li-student-id" name="studentId" value="${e(p.studentId)}" ${app.server?'pattern="[0-9]{6,24}" maxlength="24" inputmode="numeric"':'readonly'}><small class="li-note">${app.server?'可留空，限 6–24 位数字。':'课程身份展示，不能在此修改。'}</small></label>
      ${app.server?`<label class="li-field">邮箱（可选）<input class="li-input" name="email" type="email" pattern="[^\\s@]+@[^\\s@]+\\.[^\\s@]+" maxlength="120" autocomplete="email" value="${e(p.email)}"><small class="li-note">仅本人可见，不发送邮件。清空后保存可移除。</small></label>`:''}
      <fieldset><legend>喜欢的运动</legend><div class="li-preferences">${sports}</div></fieldset>
      <label class="li-check"><input name="notifications" type="checkbox" ${p.notifications?'checked':''}><span>保存提醒偏好（不会推送系统通知）</span></label>
      <p class="li-form-error" id="li-settings-error" role="alert"></p><button class="li-button" type="submit">${icon('check')}保存设置</button>
    </form>
    ${app.server ? `<form id="li-password-form" class="li-card li-form-card li-favorite-grid"><h2>修改密码</h2><p class="li-note">更新后需要重新登录，旧令牌会失效。</p>
      <label class="li-field">当前密码<input class="li-input" name="currentPassword" type="password" minlength="10" maxlength="48" required autocomplete="current-password"></label>
      <label class="li-field">新密码<input class="li-input" name="newPassword" type="password" minlength="10" maxlength="48" required autocomplete="new-password"></label>
      <p class="li-form-error" id="li-password-error" role="alert"></p><button class="li-button li-button-secondary" type="submit">更新密码</button></form>`
      : `<section class="li-card li-form-card li-favorite-grid"><h2>本地数据管理</h2>${banner('恢复初始数据将清除当前浏览器里的报名、收藏、预约和后台修改，不会影响其他设备。')}<button class="li-button li-button-danger" id="li-reset">恢复演示初始数据</button><p class="li-note">静态演示没有真实账户或数据同步。</p></section>`}</div>`;
},()=>{
  on('#li-settings-form','submit',async ev=>{
    ev.preventDefault();const submit=ev.currentTarget.querySelector('[type="submit"]');if(submit.disabled)return;
    const f=new FormData(ev.currentTarget);submit.disabled=true;
    const r=await app.store.saveProfile({displayName:f.get('displayName').trim(),studentId:f.get('studentId'),preferredSports:f.getAll('sports'),notifications:f.has('notifications'),...(app.server?{email:f.get('email')}: {})});
    if(!r.ok){document.querySelector('#li-settings-error').textContent=r.message;submit.disabled=false;}report(r);
  });
  on('#li-password-form','submit',async ev=>{
    ev.preventDefault();const form=ev.currentTarget,submit=form.querySelector('[type="submit"]');if(submit.disabled)return;
    const values=Object.fromEntries(new FormData(form));submit.disabled=true;
    const result=await app.store.changePassword(values);
    if(result.ok){location.assign(signInUrl());return;}
    form.querySelector('#li-password-error').textContent=result.message;submit.disabled=false;report(result);
  });
  on('#li-reset','click',async()=>{
    if(await confirmAction('恢复初始数据？','所有本地修改都将清除，此操作不能撤销。'))report(app.store.reset());
  });
}));
