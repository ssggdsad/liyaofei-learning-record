// 李垚飞 · 24001010723 · 2026-12-06
import {liyaofei_call,liyaofei_token,liyaofei_keepSession} from '../server.js';
const liyaofei_pages=[['admin.html','运营总览'],['areas-admin.html','区域与时段'],['events-admin.html','活动与比赛'],['models-admin.html','模型管理'],['space-admin.html','运动空间']];
const liyaofei_node=(liyaofei_tag,liyaofei_text)=>{const liyaofei_el=document.createElement(liyaofei_tag);if(liyaofei_text!=null)liyaofei_el.textContent=liyaofei_text;return liyaofei_el;};
const liyaofei_current = location.pathname.split('/').pop();

export function liyaofei_mountAdminShell(liyaofei_me) {
  if (liyaofei_me?.role !== 'ADMIN' || document.querySelector('[data-admin-shell]')) return;
  if (!liyaofei_pages.some(([liyaofei_url]) => liyaofei_url === liyaofei_current)) return;

  const liyaofei_side = liyaofei_node('aside');
  liyaofei_side.className = 'liyaofei_staff_side';
  liyaofei_side.dataset.adminShell = '';
  const liyaofei_brand = liyaofei_node('strong', '跃动校园 · 运营中心');
  const liyaofei_nav = liyaofei_node('nav');
  liyaofei_nav.id = 'liyaofei_staff_nav';
  liyaofei_nav.setAttribute('aria-label', '后台业务导航');
  const liyaofei_toggle = liyaofei_node('button', '管理菜单');
  liyaofei_toggle.type = 'button';
  liyaofei_toggle.className = 'liyaofei_staff_toggle';
  liyaofei_toggle.setAttribute('aria-controls', liyaofei_nav.id);
  liyaofei_toggle.setAttribute('aria-expanded', 'false');
  liyaofei_toggle.onclick = () => {
    liyaofei_toggle.setAttribute('aria-expanded', String(liyaofei_side.toggleAttribute('data-open')));
  };
  for (const [liyaofei_url, liyaofei_label] of liyaofei_pages) {
    const liyaofei_link = liyaofei_node('a', liyaofei_label);
    liyaofei_link.href = liyaofei_url;
    if (liyaofei_url === liyaofei_current) liyaofei_link.setAttribute('aria-current', 'page');
    liyaofei_nav.append(liyaofei_link);
  }
  const liyaofei_home = liyaofei_node('a', '返回校园首页 ↗');
  liyaofei_home.href = 'index.html';
  liyaofei_nav.append(liyaofei_home);
  const liyaofei_leave = liyaofei_node('button', '退出管理后台');
  liyaofei_leave.type = 'button';
  liyaofei_leave.className = 'liyaofei_staff_exit';
  liyaofei_leave.setAttribute('data-admin-signout', '');
  liyaofei_leave.onclick = () => {
    liyaofei_keepSession();
    location.replace('admin-login.html');
  };
  liyaofei_side.append(liyaofei_brand, liyaofei_toggle, liyaofei_nav, liyaofei_leave);
  const liyaofei_skip = document.querySelector('body > .liyaofei_skip');
  if (liyaofei_skip) liyaofei_skip.after(liyaofei_side);
  else document.body.prepend(liyaofei_side);
  document.body.classList.add('liyaofei_staff_layout');
}

// 总览复用页面启动时已经核验的身份，其余独立入口在这里核验。
if (liyaofei_current !== 'admin.html' && liyaofei_token()) {
  liyaofei_call('me', {privateRoute: true}).then(liyaofei_mountAdminShell, () => {});
}
