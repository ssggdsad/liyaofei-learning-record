// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_adminDestination, liyaofei_call, liyaofei_keepSession, liyaofei_siteMode, liyaofei_token } from '../server.js';
import { liyaofei_initMotion } from '../liyaofei_motion.js';
liyaofei_initMotion();

const liyaofei_next=liyaofei_adminDestination(new URLSearchParams(location.search).get('return')) || 'admin.html';
const liyaofei_form=document.querySelector('#liyaofei_account-form');
const liyaofei_status=document.querySelector('#liyaofei_staff-status');
const liyaofei_retry=document.querySelector('#liyaofei_staff-retry');
const liyaofei_error=document.querySelector('#liyaofei_staff-error');
const liyaofei_submit=liyaofei_form.querySelector('[type=submit]');

async function liyaofei_connect(){
  liyaofei_form.hidden=true;liyaofei_retry.hidden=true;liyaofei_status.textContent='正在连接登录服务…';
  try {
    if (!await liyaofei_siteMode()) {
      liyaofei_status.textContent='当前是离线预览，不能登录。请打开跃动校园全栈版。';return;
    }
    if (liyaofei_token()) {
      try {
        const liyaofei_user=await liyaofei_call('me',{privateRoute:true});
        if (liyaofei_user.role==='ADMIN') { location.replace(liyaofei_next);return; }
      } catch (liyaofei_problem) { if (liyaofei_problem.status!==401) throw liyaofei_problem; }
    }
    liyaofei_status.textContent='请使用管理员账号和密码。';liyaofei_form.hidden=false;
  } catch {
    liyaofei_status.textContent='暂时连接不到登录服务。请确认全栈服务已启动，再重试。';liyaofei_retry.hidden=false;
  }
}
liyaofei_retry.addEventListener('click',liyaofei_connect);
liyaofei_form.addEventListener('submit',async liyaofei_event=>{
  liyaofei_event.preventDefault();if (liyaofei_form.hidden || liyaofei_submit.disabled) return;
  liyaofei_submit.disabled=true;liyaofei_submit.textContent='正在登录…';liyaofei_error.textContent='';
  try {
    const liyaofei_session=await liyaofei_call('auth/admin-login',{method:'POST',body:Object.fromEntries(new FormData(liyaofei_form))});
    if (liyaofei_session?.user?.role!=='ADMIN' || !liyaofei_session.accessToken) throw new Error('未能确认管理员身份，请重新登录。');
    liyaofei_keepSession(liyaofei_session.accessToken);location.replace(liyaofei_next);
  } catch (liyaofei_problem) {
    liyaofei_error.textContent=liyaofei_problem.message;liyaofei_submit.disabled=false;liyaofei_submit.textContent='登录管理后台';
    if (liyaofei_problem.status===401 || liyaofei_problem.status===403) {
      liyaofei_form.elements.password.value='';liyaofei_form.elements[liyaofei_problem.status===403?'username':'password'].focus();
    }
  }
});
liyaofei_connect();
