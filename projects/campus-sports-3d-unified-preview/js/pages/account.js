// 李垚飞 · 24001010723 · 2026-12-01 整理
import { e, empty, heading, indicateMode, back } from '../ui.js';
import { call, keepSession, siteMode, safeReturn } from '../server.js';
const root=document.querySelector('#li-content'),params=new URLSearchParams(location.search);
const next=safeReturn(params.get('return'));
const liyaofeiAuthPage=document.body.dataset.liyaofeiAuth;
const register=liyaofeiAuthPage ? liyaofeiAuthPage==='register' : params.get('mode')==='register';
const liyaofeiAlternate=(register?'login.html':'register.html')+'?'+new URLSearchParams({return:next});
(async()=>{
  try {
    const config=await siteMode();indicateMode(Boolean(config));
    if(!config){root.innerHTML=empty('这不是登录服务','请启动全栈版来创建课程账号，静态演示不会收集密码。','profile.html','返回离线演示');return;}
    function draw(){
      const verb=register?'创建账号':'登录';
      root.innerHTML=`<div class="li-account-form">${back("profile.html","我的")}${heading(verb,register ? "创建一个用于本机课程演示的账号。" : next.startsWith('admin.html') ? "管理台需要课程管理员登录；普通账号不能访问后台。" : "登录后保存预约、报名和收藏。") }
      <form class="li-card li-form-card" id="li-account-form"><label class="li-field">用户名<input class="li-input" name="username" required pattern="[A-Za-z0-9_]{3,24}" maxlength="24" autocomplete="username" placeholder="3–24 位字母、数字或下划线"></label>
      ${register ? `<label class="li-field">昵称<input class="li-input" name="displayName" autocomplete="nickname" required maxlength="16"></label><label class="li-field">学号（可选）<input class="li-input" name="studentId" inputmode="numeric" pattern="[0-9]{6,24}" maxlength="24"></label><label class="li-field">邮箱（可选）<input class="li-input" name="email" type="email" pattern="[^\\s@]+@[^\\s@]+\\.[^\\s@]+" maxlength="120" autocomplete="email" placeholder="student@example.test"><small class="li-note">仅支持课程演示，不发送邮件。建议留空或使用示例邮箱。</small></label>` : ""}
      <label class="li-field">密码<input class="li-input" name="password" type="password" minlength="10" maxlength="48" autocomplete="${register ? "new-password" : "current-password"}" required><small>至少 10 个字符。请勿使用你在真实学校账户上的密码。</small></label>
      <p class="li-form-error" role="alert"></p><button class="li-button li-button-wide" type="submit">${e(verb)}</button>
      <a class="li-button li-button-ghost li-button-wide" href="${e(liyaofeiAlternate)}" data-switch>${register ? "已有账号，去登录" : "还没有账号，去注册"}</a></form></div>`;
      const form=root.querySelector('form');
      form.addEventListener('submit',async ev=>{
        ev.preventDefault();const submit=form.querySelector('[type="submit"]');if(submit.disabled)return;
        const body=Object.fromEntries(new FormData(form));const error=form.querySelector('.li-form-error');error.textContent='';submit.disabled=true;
        try{
          if(register)await call('auth/register',{method:'POST',body});
          const session=await call('auth/login',{method:'POST',body:{username:body.username,password:body.password}});
          keepSession(session.accessToken);location.assign(next);
        }catch(problem){error.textContent=problem.message;submit.disabled=false;}
      });
    }draw();
  }catch(err){root.innerHTML=empty('登录页面暂不可用',err.message,'index.html','返回首页');}
})();
