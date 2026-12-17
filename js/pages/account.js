// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-16 | 大模型：DeepSeek V4.1 Flash
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_e,liyaofei_empty,liyaofei_heading,liyaofei_indicateMode,liyaofei_back}from'../ui.js';
import { liyaofei_initMotion } from '../liyaofei_motion.js';
import { liyaofei_call,liyaofei_keepSession,liyaofei_siteMode,liyaofei_safeReturn,liyaofei_adminDestination,liyaofei_signInUrl}from'../server.js';
const liyaofei_root=document.querySelector('#liyaofei_content'),liyaofei_params=new URLSearchParams(location.search);
const liyaofei_target=liyaofei_safeReturn(liyaofei_params.get('return'));
const liyaofei_adminTarget=liyaofei_adminDestination(liyaofei_target);
const liyaofei_next=liyaofei_adminTarget?'profile.html':liyaofei_target;
const liyaofei_authPage=document.body.dataset.liyaofeiAuth;
const liyaofei_register=liyaofei_authPage?liyaofei_authPage==='register':liyaofei_params.get('mode')==='register';
const liyaofei_alternate=(liyaofei_register?'login.html':'register.html')+'?'+new URLSearchParams({return:liyaofei_next});
const liyaofei_brandMark=`<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M31 12.5H14a7.5 7.5 0 1 0 0 15h3a8.5 8.5 0 0 0 8.5-8.5M30.5 17H14a3 3 0 0 0 0 6h3a4 4 0 0 0 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const liyaofei_eyeIcons=`<svg class="liyaofei_eye" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.5"/></svg><svg class="liyaofei_eye-off" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4l16 16M9.8 6C10.5 5.7 11.2 5.5 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.4 7.3A17.5 17.5 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.3 3.9-.9M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const liyaofei_validators={
  username:(liyaofei_v)=>/^[A-Za-z0-9_]{3,24}$/.test(liyaofei_v)?'':'用户名需为 3–24 位字母、数字或下划线。',
  displayName:(liyaofei_v)=>liyaofei_v.trim().length>=1&&liyaofei_v.trim().length<=16?'':'请输入 1–16 个字符的昵称。',
  studentId:(liyaofei_v)=>!liyaofei_v||/^[0-9]{6,24}$/.test(liyaofei_v)?'':'学号需为 6–24 位数字，可留空。',
  email:(liyaofei_v)=>!liyaofei_v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(liyaofei_v)?'':'请输入有效邮箱，或留空。',
  password:(liyaofei_v)=>liyaofei_v.length>=10&&liyaofei_v.length<=48?'':'密码需为 10–48 个字符。',
};
      (async()=>{
  document.body.classList.add('liyaofei_auth-page');
  try {
    if (liyaofei_adminTarget && !liyaofei_register) {location.replace(liyaofei_signInUrl(liyaofei_adminTarget));return;}
    const liyaofei_config=await liyaofei_siteMode();liyaofei_indicateMode(Boolean(liyaofei_config));
    if(!liyaofei_config){liyaofei_root.innerHTML=liyaofei_empty('这不是登录服务','请启动全栈版来创建课程账号，静态演示不会收集密码。','profile.html','返回离线演示');return;}
    function liyaofei_fieldMarkup(liyaofei_name,liyaofei_label,liyaofei_attrs,liyaofei_hint='',liyaofei_optional=false){
      const liyaofei_id='liyaofei_auth-'+liyaofei_name;
      const liyaofei_password=liyaofei_name==='password';
      return `<div class="liyaofei_auth-field liyaofei_field">
        <label class="liyaofei_field-label" for="${liyaofei_id}"><span>${liyaofei_e(liyaofei_label)}</span><span class="${liyaofei_optional?'liyaofei_field-optional':'liyaofei_field-tag'}">${liyaofei_optional?'选填':'必填'}</span></label>
        <span class="liyaofei_input-wrap"><input class="liyaofei_input" id="${liyaofei_id}" name="${liyaofei_name}" ${liyaofei_attrs} />${liyaofei_password?`<button class="liyaofei_password-toggle" type="button" data-password-toggle aria-label="显示输入内容" aria-pressed="false">${liyaofei_eyeIcons}</button>`:''}</span>
        ${liyaofei_hint?`<small class="liyaofei_note">${liyaofei_e(liyaofei_hint)}</small>`:''}
        <small class="liyaofei_field-error" data-error-for="${liyaofei_name}" role="alert"></small>
      </div>`;
    }
    function liyaofei_draw(){
      const liyaofei_verb=liyaofei_register?'创建账号':'登录';
      liyaofei_root.innerHTML=`<div class="liyaofei_account-form">${liyaofei_back("profile.html","返回我的")}<div class="liyaofei_auth-shell"><aside class="liyaofei_auth-visual" aria-hidden="true">
        <picture><source media="(max-width: 767px)" srcset="images/liyaofei_cover_campus_mobile_sm.webp" type="image/webp" /><img src="images/liyaofei_cover_campus_desktop_sm.webp" alt="" width="1600" height="900" /></picture>
        <span class="liyaofei_auth-badge">CAMPUS MOTION · 3D ARENA</span>
        <span class="liyaofei_elogo-hero liyaofei_elogo-auth" data-electric-logo="hero" title="点击触发香槟金电弧脉冲">${liyaofei_brandMark}</span>
        <div class="liyaofei_auth-manifesto"><h2>在光影场馆之间，<br><span class="liyaofei_rb-shiny">预订你的每一次上场。</span></h2><p>实时区域余量、黑金电子通行证与全屏 3D 掀顶透视，一处贯通。</p></div></aside>
        <section class="liyaofei_auth-pane">${liyaofei_heading(liyaofei_verb,liyaofei_register?"创建一个用于本机课程演示的账号。":"登录后保存预约、报名和收藏。",liyaofei_register?"NEW MEMBER":"MEMBER ACCESS")}
      <form class="liyaofei_card liyaofei_form-card" id="liyaofei_account-form" novalidate>
      ${liyaofei_fieldMarkup('username','用户名','required pattern="[A-Za-z0-9_]{3,24}" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="3–24 位字母、数字或下划线"')}
      ${liyaofei_register?liyaofei_fieldMarkup('displayName','昵称','required maxlength="16" autocomplete="nickname" placeholder="1–16 个字符，可使用中文"'):''}
      ${liyaofei_register?liyaofei_fieldMarkup('studentId','学号','inputmode="numeric" pattern="[0-9]{6,24}" maxlength="24" autocomplete="off" placeholder="6–24 位数字，可留空"', '', true):''}
      ${liyaofei_register?liyaofei_fieldMarkup('email','邮箱','type="email" pattern="[^\\s@]+@[^\\s@]+\\.[^\\s@]+" maxlength="120" autocomplete="email" placeholder="student@example.test"','仅支持课程演示，不发送邮件。',true):''}
      ${liyaofei_fieldMarkup('password','密码',`type="password" minlength="10" maxlength="48" autocomplete="${liyaofei_register?"new-password":"current-password"}" required`,'至少 10 个字符。请勿使用你在真实学校账户上的密码。')}
      <p class="liyaofei_form-error" role="alert"></p>
      <button class="liyaofei_button liyaofei_button-wide" type="submit">${liyaofei_e(liyaofei_verb)}</button>
      <p class="liyaofei_auth-switch"><a href="${liyaofei_e(liyaofei_alternate)}" data-switch>${liyaofei_register?"已有账号，去登录":"还没有账号，去注册"}</a></p>
      </form><a class="liyaofei_staff-entry" href="admin-login.html">管理员登录</a></section></div></div>`;
      liyaofei_initMotion(liyaofei_root);
      const liyaofei_form=liyaofei_root.querySelector('form');
      let liyaofei_busy=false;
      const liyaofei_showField=liyaofei_field=>{
        const liyaofei_name=liyaofei_field.name;
        const liyaofei_validator=liyaofei_validators[liyaofei_name];
        if(!liyaofei_validator)return '';
        const liyaofei_message=liyaofei_validator(liyaofei_field.value);
        const liyaofei_error=liyaofei_form.querySelector(`[data-error-for="${liyaofei_name}"]`);
        if(liyaofei_error)liyaofei_error.textContent=liyaofei_message;
        if(liyaofei_message)liyaofei_field.setAttribute('aria-invalid','true');
        else liyaofei_field.removeAttribute('aria-invalid');
        return liyaofei_message;
      };
      liyaofei_form.addEventListener('input',liyaofei_ev=>{
        const liyaofei_field=liyaofei_ev.target;
        if(!liyaofei_field.name||!liyaofei_validators[liyaofei_field.name])return;
        if(liyaofei_field.getAttribute('aria-invalid')==='true'||liyaofei_field.value)liyaofei_showField(liyaofei_field);
      });
      liyaofei_form.addEventListener('click',liyaofei_ev=>{
        const liyaofei_toggle=liyaofei_ev.target.closest('[data-password-toggle]');
        if(!liyaofei_toggle)return;
        const liyaofei_input=liyaofei_form.querySelector('[name="password"]');
        const liyaofei_show=liyaofei_input.type==='password';
        liyaofei_input.type=liyaofei_show?'text':'password';
        liyaofei_toggle.setAttribute('aria-pressed',String(liyaofei_show));
        liyaofei_toggle.setAttribute('aria-label',liyaofei_show?'隐藏输入内容':'显示输入内容');
      });
      liyaofei_form.addEventListener('submit',async liyaofei_ev=>{
        liyaofei_ev.preventDefault();
        if(liyaofei_busy)return;
        const liyaofei_submit=liyaofei_form.querySelector('[type="submit"]');
        const liyaofei_error=liyaofei_form.querySelector('.liyaofei_form-error');
        liyaofei_error.textContent='';
        let liyaofei_firstInvalid=null;
        for(const liyaofei_field of liyaofei_form.querySelectorAll('input[name]')){
          if(liyaofei_showField(liyaofei_field)&&!liyaofei_firstInvalid)liyaofei_firstInvalid=liyaofei_field;
        }
        if(liyaofei_firstInvalid){liyaofei_firstInvalid.focus();return;}
        liyaofei_busy=true;
        const liyaofei_label=liyaofei_submit.textContent;
        liyaofei_submit.disabled=true;liyaofei_submit.setAttribute('aria-busy','true');
        liyaofei_submit.textContent=liyaofei_register?'正在创建账号…':'正在登录…';
        const liyaofei_body=Object.fromEntries(new FormData(liyaofei_form));
        try{
          if(liyaofei_register)await liyaofei_call('auth/register',{method:'POST',body:liyaofei_body});
          const liyaofei_session=await liyaofei_call('auth/login',{method:'POST',body:{username:liyaofei_body.username,password:liyaofei_body.password}});
          liyaofei_keepSession(liyaofei_session.accessToken);location.assign(liyaofei_next);
        }catch(liyaofei_problem){
          liyaofei_error.textContent=liyaofei_problem.message;
          liyaofei_busy=false;liyaofei_submit.disabled=false;liyaofei_submit.removeAttribute('aria-busy');liyaofei_submit.textContent=liyaofei_label;
        }
      });
    }liyaofei_draw();
  }catch(liyaofei_err){liyaofei_root.innerHTML=liyaofei_empty('登录页面暂不可用',liyaofei_err.message,'index.html','返回首页');}
}      )();
