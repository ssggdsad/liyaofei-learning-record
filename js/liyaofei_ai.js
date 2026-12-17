// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-13 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 更新
import {liyaofei_venueIntent,liyaofei_classify} from './liyaofei_venue-intent.js';
import {liyaofei_renderVenueRows} from './liyaofei_venue-results.js';
import {liyaofei_token,liyaofei_keepSession,liyaofei_signInUrl,liyaofei_call}from'./server.js';
import {liyaofei_initMotion} from './liyaofei_motion.js';
liyaofei_initMotion();

// Retain the same session controls and listeners when moving between phone and desktop.
function liyaofei_mobileHistory() {
  const liyaofei_side = document.querySelector('[data-ai-page="chat"] .liyaofei_ai-sidebar');
  if (!liyaofei_side) return;
  const liyaofei_parent = liyaofei_side.parentElement;
  const liyaofei_trigger = document.createElement('button');
  liyaofei_trigger.type = 'button';
  liyaofei_trigger.className = 'liyaofei_ai-btn';
  liyaofei_trigger.textContent = '会话与快捷入口';
  liyaofei_trigger.setAttribute('aria-haspopup', 'dialog');
  document.querySelector('.liyaofei_ai-room-bar').append(liyaofei_trigger);
  const liyaofei_sheet = document.createElement('dialog');
  liyaofei_sheet.className = 'liyaofei_ai-sheet';
  liyaofei_sheet.setAttribute('aria-label', '会话与快捷入口');
  const liyaofei_close = liyaofei_trigger.cloneNode();
  liyaofei_close.removeAttribute('aria-haspopup');
  liyaofei_close.textContent = '返回对话';
  liyaofei_sheet.append(liyaofei_close);
  document.body.append(liyaofei_sheet);
  const liyaofei_mobile = matchMedia('(max-width:770px), (max-height:500px) and (orientation:landscape)');
  const liyaofei_layout = () => {
    liyaofei_trigger.hidden = !liyaofei_mobile.matches;
    if (liyaofei_mobile.matches) liyaofei_sheet.append(liyaofei_side);
    else { liyaofei_sheet.close(); liyaofei_parent.prepend(liyaofei_side); }
  };
  liyaofei_trigger.onclick = () => liyaofei_sheet.showModal();
  liyaofei_close.onclick = () => liyaofei_sheet.close();
  liyaofei_sheet.addEventListener('click', liyaofei_ev => {
    if (liyaofei_ev.target.closest('#liyaofei_ai-sessions button,#liyaofei_ai-new')) liyaofei_sheet.close();
  });
  liyaofei_mobile.addEventListener('change', liyaofei_layout);
  liyaofei_layout();
  const liyaofei_input = document.getElementById('liyaofei_ai-input');
  const liyaofei_reveal = () => {
    if (liyaofei_mobile.matches && document.activeElement === liyaofei_input) {
      liyaofei_input.closest('form').querySelector('.liyaofei_ai-form-actions').scrollIntoView({block: 'nearest'});
    }
  };
  window.visualViewport?.addEventListener('resize', liyaofei_reveal);
  liyaofei_input.addEventListener('focus', liyaofei_reveal);
}
liyaofei_mobileHistory();
const liyaofei_$=liyaofei_s=>document.querySelector(liyaofei_s);
const liyaofei_el=(liyaofei_tag,liyaofei_text)=>{const liyaofei_n=document.createElement(liyaofei_tag);if(liyaofei_text!==undefined)liyaofei_n.textContent=liyaofei_text;return liyaofei_n;};
const liyaofei_feedback=(liyaofei_text='',liyaofei_error=false)=>{const liyaofei_n=liyaofei_$('#liyaofei_ai-feedback');liyaofei_n.textContent=liyaofei_text;liyaofei_n.dataset.error=String(liyaofei_error);};
const liyaofei_TEST_QUESTION='怎么预约西区篮球场？';
const liyaofei_scope=document.body.dataset.aiPage;
const liyaofei_traceParams=new URLSearchParams(location.search);
let liyaofei_service=null,liyaofei_user=null,liyaofei_trace='';
function liyaofei_gate(liyaofei_message,liyaofei_link){const liyaofei_n=liyaofei_$('#liyaofei_ai-gate');liyaofei_n.replaceChildren(liyaofei_message);liyaofei_n.hidden=false;if(liyaofei_link){const liyaofei_a=liyaofei_el('a',liyaofei_link.label);liyaofei_a.href=liyaofei_link.href;liyaofei_n.append(liyaofei_a);}}
const liyaofei_login=()=>liyaofei_gate('找场馆可直接使用。登录后可对话、识图或查看自己的预约。',{href:liyaofei_signInUrl(),label:'登录 / 注册'});
function liyaofei_locked(){liyaofei_keepSession();liyaofei_user=null;liyaofei_login();if(liyaofei_scope==='chat'){liyaofei_conversations=[];liyaofei_current=null;liyaofei_setDraft(null);liyaofei_clearFeed();liyaofei_renderSessions();liyaofei_examples();}else{liyaofei_$('#liyaofei_ai-upload-form').hidden=true;liyaofei_$('#liyaofei_ai-docs').replaceChildren();liyaofei_$('#liyaofei_ai-docs-empty').hidden=false;}}
async function liyaofei_api(liyaofei_path,{method:liyaofei_method='GET',body:liyaofei_body,signal:liyaofei_signal}={}){
  const liyaofei_headers={Accept:'application/json'};const liyaofei_public=['venue-search','status'].includes(liyaofei_path);if(!liyaofei_public&&liyaofei_token())liyaofei_headers.Authorization='Bearer '+liyaofei_token();
  const liyaofei_multipart=liyaofei_body instanceof FormData;
  if(liyaofei_body!==undefined&&!liyaofei_multipart)liyaofei_headers['Content-Type']='application/json';
  let liyaofei_response;
  try{liyaofei_response=await fetch('/api/ai/'+liyaofei_path,{method:liyaofei_method,headers:liyaofei_headers,body:liyaofei_multipart||liyaofei_body===undefined?liyaofei_body:JSON.stringify(liyaofei_body),signal:liyaofei_signal,cache:'no-store',redirect:'error',credentials:liyaofei_public?'omit':'same-origin'});}
  catch(liyaofei_e){if(liyaofei_e.name==='AbortError')throw liyaofei_e;console.error('[AI 接口] 无法连接本机',liyaofei_method,liyaofei_path.split('/')[0]);throw Error('无法连接本机助手，请检查网络或启动状态。');}
  const liyaofei_result=await liyaofei_response.json().catch(()=>null),liyaofei_label=liyaofei_path.split('/')[0];
  if(!liyaofei_response.ok||liyaofei_result?.code!==0){console.error('[AI 接口]',liyaofei_method,liyaofei_label,liyaofei_response.status,liyaofei_result?.code??'invalid_response');if(!liyaofei_public&&liyaofei_response.status===401)liyaofei_locked();const liyaofei_e=new Error(liyaofei_result?.message||'本机助手接口暂不可用。');liyaofei_e.status=liyaofei_response.status;throw liyaofei_e;}
  console.info('[AI 接口]',liyaofei_method,liyaofei_label,liyaofei_response.status,liyaofei_result?.data?.mode??'ok');return liyaofei_result.data;
}
const liyaofei_chatExamples={venues:['找明天下午能打篮球的场地','今天晚上哪里能打羽毛球？','后天早上有跑步场地吗？'],chat:['帮我写一条校园运动会宣传文案。','你好，你是谁？','3D 场馆是怎样实现的？'],bookings:['我明天预约了什么？','我的预约在几点？','我有哪些已经取消的预约？']};
let liyaofei_conversations=[],liyaofei_current=null,liyaofei_mode='chat',liyaofei_pending=null,liyaofei_draft=null,liyaofei_viewVersion=0;
let liyaofei_imageReads=new AbortController(),liyaofei_imageObserver=null;
const liyaofei_shownImages=new Map();
const liyaofei_modelCanSee=()=>liyaofei_service?.visionModels?.includes(liyaofei_$('#liyaofei_ai-model').value)??false;
function liyaofei_setDraft(liyaofei_file){
  if(liyaofei_draft)URL.revokeObjectURL(liyaofei_draft.url);
  liyaofei_draft=liyaofei_file?{file:liyaofei_file,url:URL.createObjectURL(liyaofei_file)}:null;
  const liyaofei_preview=liyaofei_$('#liyaofei_ai-image-preview');
  if(liyaofei_draft){liyaofei_preview.src=liyaofei_draft.url;liyaofei_$('#liyaofei_ai-image-name').textContent=liyaofei_file.name;}
  else{liyaofei_preview.removeAttribute('src');liyaofei_$('#liyaofei_ai-image-name').textContent='';}
  liyaofei_controls();
}
function liyaofei_showImage(liyaofei_frame,liyaofei_blob){
  const liyaofei_feed=liyaofei_$('#liyaofei_ai-feed'),liyaofei_nearEnd=liyaofei_feed.scrollHeight-liyaofei_feed.scrollTop-liyaofei_feed.clientHeight<110;
  const liyaofei_img=liyaofei_el('img');liyaofei_img.alt='用户发送的图片';liyaofei_img.decoding='async';
  if(liyaofei_nearEnd)liyaofei_img.addEventListener('load',()=>{if(liyaofei_img.isConnected)liyaofei_feed.scrollTop=liyaofei_feed.scrollHeight;},{once:true});
  const liyaofei_url=URL.createObjectURL(liyaofei_blob);liyaofei_shownImages.set(liyaofei_frame,liyaofei_url);liyaofei_img.src=liyaofei_url;
  liyaofei_img.addEventListener('error',()=>{if(liyaofei_img.isConnected)liyaofei_frame.replaceChildren(liyaofei_el('figcaption','图片无法显示。'));},{once:true});
  liyaofei_frame.replaceChildren(liyaofei_img);
}
async function liyaofei_readImage(liyaofei_frame,liyaofei_sessionId,liyaofei_seq,liyaofei_signal){
  try{
    const liyaofei_response=await fetch('/api/ai/sessions/'+encodeURIComponent(liyaofei_sessionId)+'/images/'+encodeURIComponent(liyaofei_seq),{headers:{Authorization:'Bearer '+liyaofei_token()},cache:'no-store',signal:liyaofei_signal});
    if(liyaofei_response.status===401&&!liyaofei_signal.aborted){liyaofei_locked();return;}
    if(!liyaofei_response.ok||!/^image\/(?:png|jpeg)$/.test(liyaofei_response.headers.get('content-type')??''))throw Error('not an image');
    const liyaofei_image=await liyaofei_response.blob();if(liyaofei_frame.isConnected&&!liyaofei_signal.aborted)liyaofei_showImage(liyaofei_frame,liyaofei_image);
  }catch{if(liyaofei_frame.isConnected&&!liyaofei_signal.aborted)liyaofei_frame.replaceChildren(liyaofei_el('figcaption','历史图片暂时无法打开，可重新进入会话重试。'));}
}
function liyaofei_queueImage(liyaofei_frame,liyaofei_sessionId,liyaofei_seq){
  const liyaofei_signal=liyaofei_imageReads.signal;
  if(!('IntersectionObserver' in window)){void liyaofei_readImage(liyaofei_frame,liyaofei_sessionId,liyaofei_seq,liyaofei_signal);return;}
  liyaofei_frame.dataset.seq=liyaofei_seq;liyaofei_frame.dataset.session=liyaofei_sessionId;
  if(!liyaofei_imageObserver)liyaofei_imageObserver=new IntersectionObserver(liyaofei_entries=>{
    for(const liyaofei_e of liyaofei_entries)if(liyaofei_e.isIntersecting&&liyaofei_e.target.isConnected){liyaofei_imageObserver?.unobserve(liyaofei_e.target);void liyaofei_readImage(liyaofei_e.target,liyaofei_e.target.dataset.session,liyaofei_e.target.dataset.seq,liyaofei_signal);}
  },{root:liyaofei_$('#liyaofei_ai-feed'),rootMargin:'160px'});
  liyaofei_imageObserver.observe(liyaofei_frame);
}
function liyaofei_forgetImage(liyaofei_node){for(const[liyaofei_frame,liyaofei_url]of liyaofei_shownImages)if(liyaofei_node.contains(liyaofei_frame)){URL.revokeObjectURL(liyaofei_url);liyaofei_shownImages.delete(liyaofei_frame);}}
function liyaofei_controls(){
  const liyaofei_finder=liyaofei_mode==='venues';
  const liyaofei_canAsk=Boolean(liyaofei_service?.venueSearch||liyaofei_user);
  for(const liyaofei_b of['#liyaofei_ai-new','#liyaofei_ai-rename','#liyaofei_ai-delete']){liyaofei_$(liyaofei_b).disabled=!liyaofei_user||Boolean(liyaofei_pending);}
  liyaofei_$('#liyaofei_ai-stop').hidden=!liyaofei_pending;liyaofei_$('#liyaofei_ai-input').disabled=!liyaofei_canAsk;
  liyaofei_$('#liyaofei_ai-send').disabled=!liyaofei_canAsk||Boolean(liyaofei_pending);
  liyaofei_$('#liyaofei_ai-model').disabled=!liyaofei_service||Boolean(liyaofei_pending);
  liyaofei_$('#liyaofei_ai-local').hidden=liyaofei_mode!=='bookings';
  liyaofei_$('#liyaofei_ai-model').parentElement.hidden=liyaofei_mode==='bookings';
  for(const liyaofei_b of document.querySelectorAll('[data-ai-mode]')) liyaofei_b.disabled=Boolean(liyaofei_pending);
  for(const liyaofei_b of document.querySelectorAll('#liyaofei_ai-sessions button'))liyaofei_b.disabled=Boolean(liyaofei_pending);
  liyaofei_$('#liyaofei_ai-session-actions').hidden=!liyaofei_current;
  const liyaofei_local=liyaofei_mode!=='chat',liyaofei_vision=liyaofei_modelCanSee();
  liyaofei_$('#liyaofei_ai-image-tools').hidden=liyaofei_local;
  liyaofei_$('#liyaofei_ai-image-add').disabled=!liyaofei_user||Boolean(liyaofei_pending)||!liyaofei_service?.modelConfigured||!liyaofei_vision;
  liyaofei_$('#liyaofei_ai-image-remove').disabled=Boolean(liyaofei_pending);
  liyaofei_$('#liyaofei_ai-image-draft').hidden=liyaofei_local||!liyaofei_draft;
  const liyaofei_status=liyaofei_$('#liyaofei_ai-vision-status');
  liyaofei_status.textContent=liyaofei_finder?'公开余量 · 北京时间 · 今天起 7 天。输入运动、日期和时段，例如“明天下午三点打篮球”。':liyaofei_local?'预约只在本机查询，不发送图片或预约明细。':liyaofei_vision?'':'当前模型未启用图片理解，可切换支持图片的模型或继续发送文字。';
  liyaofei_status.hidden=!(liyaofei_local||liyaofei_service&&!liyaofei_vision);
  liyaofei_$('#liyaofei_ai-privacy').hidden=liyaofei_local;
}
function liyaofei_modeSwitch(liyaofei_next){
  liyaofei_mode=liyaofei_next;
  liyaofei_markIntent(liyaofei_next);
  liyaofei_controls();
}
function liyaofei_markIntent(liyaofei_intent) {
  liyaofei_$('#liyaofei_ai-input').placeholder = '例如：' + liyaofei_chatExamples[liyaofei_intent][0];
  for (const liyaofei_button of document.querySelectorAll('[data-ai-mode]')) {
    liyaofei_button.setAttribute('aria-pressed', String(liyaofei_button.dataset.aiMode === liyaofei_intent));
  }
}
function liyaofei_examples(){
  const liyaofei_wrap=liyaofei_$('#liyaofei_ai-examples');if(!liyaofei_wrap)return;liyaofei_wrap.replaceChildren();
  for(const [liyaofei_label,liyaofei_q] of [['找个球场','明天下午哪里能打篮球？'],['周末运动','推荐周末室内人少的场馆'],['我的行程','查我的预约'],['了解项目','3D 场馆是怎样实现的？']]){
    const liyaofei_b=liyaofei_el('button',liyaofei_label);liyaofei_b.type='button';liyaofei_b.className='liyaofei_ai-btn';liyaofei_b.append(liyaofei_el('small',liyaofei_q));liyaofei_b.onclick=()=>{if(liyaofei_pending)return;liyaofei_modeSwitch(liyaofei_venueIntent(liyaofei_q)?'venues':liyaofei_classify(liyaofei_q)==='project'?'chat':'bookings');liyaofei_$('#liyaofei_ai-input').value=liyaofei_q;liyaofei_$('#liyaofei_ai-form').requestSubmit();};liyaofei_wrap.append(liyaofei_b);
  }
}
function liyaofei_line(liyaofei_parent,liyaofei_s){
  const liyaofei_re=/(\*\*([^*\n]+)\*\*|`([^`\n]+)`)/g;let liyaofei_from=0;
  for(const liyaofei_m of liyaofei_s.matchAll(liyaofei_re)){liyaofei_parent.append(liyaofei_s.slice(liyaofei_from,liyaofei_m.index),liyaofei_el(liyaofei_m[2]?'strong':'code',liyaofei_m[2]??liyaofei_m[3]));liyaofei_from=liyaofei_m.index+liyaofei_m[0].length;}
  liyaofei_parent.append(liyaofei_s.slice(liyaofei_from));
}
function liyaofei_markdown(liyaofei_root,liyaofei_text){
  let liyaofei_block=null,liyaofei_code=null,liyaofei_list=null;
  const liyaofei_flush=()=>{if(liyaofei_code!==null){const liyaofei_pre=liyaofei_el('pre');liyaofei_pre.append(liyaofei_el('code',liyaofei_code.join('\n')));liyaofei_root.append(liyaofei_pre);liyaofei_code=null;}liyaofei_block=null;liyaofei_list=null;};
  for(const liyaofei_s of String(liyaofei_text).replace(/\r\n?/g,'\n').split('\n')){
    if(/^\s*```/.test(liyaofei_s)){if(liyaofei_code!==null)liyaofei_flush();else{liyaofei_block=null;liyaofei_list=null;liyaofei_code=[];}continue;}
    if(liyaofei_code!==null){liyaofei_code.push(liyaofei_s);continue;}
    if(!liyaofei_s.trim()){liyaofei_block=null;liyaofei_list=null;continue;}
    const liyaofei_h=liyaofei_s.match(/^#{1,6}\s+(.+)$/),liyaofei_li=liyaofei_s.match(/^\s*(?:([-*+])|(\d+)[.)])\s+(.+)$/);
    if(liyaofei_h){const liyaofei_n=liyaofei_el('h4');liyaofei_line(liyaofei_n,liyaofei_h[1]);liyaofei_root.append(liyaofei_n);liyaofei_block=null;liyaofei_list=null;continue;}
    if(liyaofei_li){const liyaofei_type=liyaofei_li[2]?'OL':'UL';if(liyaofei_list?.tagName!==liyaofei_type){liyaofei_list=liyaofei_el(liyaofei_type.toLowerCase());liyaofei_root.append(liyaofei_list);}const liyaofei_n=liyaofei_el('li');liyaofei_line(liyaofei_n,liyaofei_li[3]);liyaofei_list.append(liyaofei_n);liyaofei_block=null;continue;}
    liyaofei_list=null;if(!liyaofei_block){liyaofei_block=liyaofei_el('p');liyaofei_root.append(liyaofei_block);}else liyaofei_block.append(liyaofei_el('br'));liyaofei_line(liyaofei_block,liyaofei_s);
  }
  if(liyaofei_code!==null)liyaofei_flush();
}
function liyaofei_append(liyaofei_role,liyaofei_body,{label:liyaofei_label,refs:liyaofei_refs,image:liyaofei_image,historyImage:liyaofei_historyImage}={}){
  const liyaofei_node=liyaofei_el('article');liyaofei_node.className='liyaofei_ai-message';liyaofei_node.dataset.role=liyaofei_role;
  const liyaofei_by=liyaofei_el('span',liyaofei_label||(liyaofei_role==='user'?'你':'AI 助手'));liyaofei_by.className='liyaofei_ai-speaker';liyaofei_node.append(liyaofei_by);
  if(liyaofei_role==='user'){if(liyaofei_body)liyaofei_node.append(liyaofei_el('p',liyaofei_body));}else liyaofei_markdown(liyaofei_node,liyaofei_body);
  let liyaofei_frame=null;
  if(liyaofei_image||liyaofei_historyImage){liyaofei_frame=liyaofei_el('figure');liyaofei_frame.className='liyaofei_ai-image-frame';liyaofei_frame.append(liyaofei_el('figcaption','正在读取图片…'));liyaofei_node.append(liyaofei_frame);}
  if(typeof liyaofei_refs==='string'){try{liyaofei_refs=JSON.parse(liyaofei_refs);}catch{liyaofei_refs=[];}}
  if(Array.isArray(liyaofei_refs)&&liyaofei_refs.length){const liyaofei_sources=liyaofei_el('div');liyaofei_sources.className='liyaofei_ai-refs';liyaofei_sources.append(liyaofei_el('strong','检索来源'));for(const liyaofei_r of liyaofei_refs){liyaofei_sources.append(liyaofei_el('span',`[${liyaofei_r.n}] ${liyaofei_r.file}${liyaofei_r.page?' · 第'+liyaofei_r.page+'页':''} · 片段 ${liyaofei_r.part}`));}liyaofei_node.append(liyaofei_sources);}
  const liyaofei_feed=liyaofei_$('#liyaofei_ai-feed');liyaofei_$('#liyaofei_ai-welcome').hidden=true;liyaofei_feed.append(liyaofei_node);liyaofei_feed.scrollTop=liyaofei_feed.scrollHeight;
  if(liyaofei_image)liyaofei_showImage(liyaofei_frame,liyaofei_image);else if(liyaofei_historyImage)liyaofei_queueImage(liyaofei_frame,liyaofei_historyImage.session,liyaofei_historyImage.seq);
  return liyaofei_node;
}
function liyaofei_clearFeed(){
  liyaofei_modeSwitch('chat');
  liyaofei_viewVersion++;liyaofei_imageReads.abort();liyaofei_imageReads=new AbortController();liyaofei_imageObserver?.disconnect();liyaofei_imageObserver=null;
  for(const liyaofei_url of liyaofei_shownImages.values())URL.revokeObjectURL(liyaofei_url);liyaofei_shownImages.clear();
  for(const liyaofei_n of document.querySelectorAll('.liyaofei_ai-message'))liyaofei_n.remove();liyaofei_$('#liyaofei_ai-welcome').hidden=false;
  liyaofei_$('#liyaofei_ai-course').hidden=true;
}
function liyaofei_renderSessions(){
  const liyaofei_list=liyaofei_$('#liyaofei_ai-sessions');liyaofei_list.replaceChildren();liyaofei_$('#liyaofei_ai-history-empty').hidden=liyaofei_conversations.length!==0;
  for(const liyaofei_s of liyaofei_conversations){const liyaofei_li=liyaofei_el('li'),liyaofei_b=liyaofei_el('button',liyaofei_s.title);liyaofei_b.type='button';liyaofei_b.setAttribute('aria-current',String(liyaofei_s.id===liyaofei_current?.id));liyaofei_b.onclick=()=>liyaofei_showSession(liyaofei_s.id).catch(liyaofei_e=>liyaofei_feedback(liyaofei_e.message,true));liyaofei_li.append(liyaofei_b);liyaofei_list.append(liyaofei_li);}liyaofei_controls();
}
async function liyaofei_loadSessions(){liyaofei_conversations=await liyaofei_api('sessions');liyaofei_renderSessions();}
async function liyaofei_showSession(liyaofei_id){
  const liyaofei_version=++liyaofei_viewVersion,liyaofei_s=await liyaofei_api('sessions/'+liyaofei_id);if(liyaofei_version!==liyaofei_viewVersion||liyaofei_pending||!liyaofei_user)return;
  liyaofei_current=liyaofei_s;liyaofei_setDraft(null);liyaofei_clearFeed();
  for(const liyaofei_m of liyaofei_s.messages)liyaofei_append(liyaofei_m.role,liyaofei_m.body,{label:liyaofei_m.model||(liyaofei_m.role==='assistant'?'旧版助手回复':undefined),refs:liyaofei_m.refs,historyImage:liyaofei_m.hasImage?{session:liyaofei_s.id,seq:liyaofei_m.seq}:null});
  liyaofei_renderSessions();liyaofei_feedback();
}
async function liyaofei_newSession(liyaofei_signal){
  liyaofei_viewVersion++;
  const liyaofei_s=await liyaofei_api('sessions',{method:'POST',body:{},signal:liyaofei_signal});liyaofei_current=liyaofei_s;liyaofei_conversations.unshift(liyaofei_s);liyaofei_renderSessions();return liyaofei_s;
}
function liyaofei_chatEvents(){
  liyaofei_examples();liyaofei_controls();
  for (const liyaofei_button of document.querySelectorAll('[data-ai-mode]')) {
    liyaofei_button.onclick = () => {
      const liyaofei_input = liyaofei_$('#liyaofei_ai-input');
      const liyaofei_intent = liyaofei_button.dataset.aiMode;
      liyaofei_modeSwitch(liyaofei_intent);
      if (liyaofei_intent === 'bookings' && !liyaofei_input.value.trim()) {
        liyaofei_input.value = '查我的预约';
        liyaofei_$('#liyaofei_ai-form').requestSubmit();
      } else {
        liyaofei_input.focus();
      }
    };
  }
  liyaofei_$('#liyaofei_ai-new').onclick=async()=>{try{await liyaofei_newSession();liyaofei_setDraft(null);liyaofei_clearFeed();liyaofei_feedback();liyaofei_$('#liyaofei_ai-input').focus();}catch(liyaofei_e){liyaofei_feedback(liyaofei_e.message,true);}};
  liyaofei_$('#liyaofei_ai-rename').onclick=async()=>{const liyaofei_title=prompt('会话名称（最多 80 字）',liyaofei_conversations.find(liyaofei_s=>liyaofei_s.id===liyaofei_current?.id)?.title??'');if(liyaofei_title===null||!liyaofei_title.trim())return;try{await liyaofei_api('sessions/'+liyaofei_current.id,{method:'PATCH',body:{title:liyaofei_title}});await liyaofei_loadSessions();}catch(liyaofei_e){liyaofei_feedback(liyaofei_e.message,true);}};
  liyaofei_$('#liyaofei_ai-delete').onclick=async()=>{if(!liyaofei_current||!confirm('删除这个会话及其对话记录和附件？此操作不可撤销。'))return;try{await liyaofei_api('sessions/'+liyaofei_current.id,{method:'DELETE'});liyaofei_current=null;liyaofei_setDraft(null);liyaofei_clearFeed();await liyaofei_loadSessions();liyaofei_feedback('会话已删除。');}catch(liyaofei_e){liyaofei_feedback(liyaofei_e.message,true);}};
  liyaofei_$('#liyaofei_ai-input').addEventListener('keydown',liyaofei_e=>{if(liyaofei_e.key==='Enter'&&!liyaofei_e.shiftKey&&!liyaofei_e.isComposing&&liyaofei_e.keyCode!==229){liyaofei_e.preventDefault();liyaofei_$('#liyaofei_ai-form').requestSubmit();}});
  liyaofei_$('#liyaofei_ai-stop').onclick=()=>liyaofei_pending?.abort();
  liyaofei_$('#liyaofei_ai-model').onchange=liyaofei_controls;
  const liyaofei_picker=liyaofei_$('#liyaofei_ai-image-file');
  liyaofei_$('#liyaofei_ai-image-add').onclick=()=>liyaofei_picker.click();
  liyaofei_$('#liyaofei_ai-image-remove').onclick=()=>{liyaofei_setDraft(null);liyaofei_feedback('已移除图片。');liyaofei_$('#liyaofei_ai-image-add').focus();};
  liyaofei_$('#liyaofei_ai-image-preview').addEventListener('error',()=>{if(liyaofei_draft){liyaofei_setDraft(null);liyaofei_feedback('无法预览这张图片，请导出为有效的 PNG 或 JPEG 后重试。',true);}});
  liyaofei_picker.onchange=()=>{
    const liyaofei_file=liyaofei_picker.files[0];liyaofei_picker.value='';if(!liyaofei_file)return;
    if(!liyaofei_file.size||!                                        (/^(?:image\/png|image\/jpeg)$/.test(liyaofei_file.type)||(!liyaofei_file.type&&/\.(?:png|jpe?g)$/i.test(liyaofei_file.name)))){liyaofei_feedback('请选择有效的 PNG 或 JPEG 图片。',true);return;}
    if(liyaofei_file.size>(liyaofei_service?.imageLimit??4*1024*1024)){liyaofei_feedback('图片不能超过 4 MB，可先压缩或截图再发。',true);return;}
    liyaofei_setDraft(liyaofei_file);liyaofei_feedback('图片已就绪，可以补充问题再发送。');
  };
  liyaofei_$('#liyaofei_ai-form').onsubmit=async liyaofei_e=>{
    liyaofei_e.preventDefault();if(liyaofei_pending)return;
    const liyaofei_input=liyaofei_$('#liyaofei_ai-input'),liyaofei_question=liyaofei_input.value.trim(),liyaofei_image=liyaofei_mode==='chat'?liyaofei_draft?.file:null;
    const liyaofei_private=liyaofei_classify(liyaofei_question,liyaofei_mode)!=='project';
    const liyaofei_finder=!liyaofei_private&&(liyaofei_mode==='venues'||liyaofei_venueIntent(liyaofei_question));
    if(!liyaofei_user&&!liyaofei_finder){liyaofei_login();liyaofei_feedback('请先登录以继续。',true);return;}
    if(liyaofei_private&&liyaofei_image){liyaofei_feedback('查询本人预约不发送图片，请先移除。',true);return;}
    if(liyaofei_finder&&liyaofei_image){liyaofei_feedback('查实时场地只需要文字。请移除待发图片。',true);return;}
    if(!liyaofei_question&&!liyaofei_image){liyaofei_feedback(liyaofei_mode==='bookings'?'请先输入要查询的预约。':'请输入问题或添加一张图片。',true);return;}
    if(Array.from(liyaofei_question).length>1200){liyaofei_feedback('问题最多 1200 个字符。',true);return;}
    if(liyaofei_image&&!liyaofei_modelCanSee()){liyaofei_feedback('当前模型不能接收图片，请先切换支持图片的模型或移除图片。',true);return;}
    const liyaofei_ac=new AbortController();liyaofei_pending=liyaofei_ac;liyaofei_controls();
    liyaofei_feedback(liyaofei_finder?'正在读取公开区域余量…':liyaofei_private?'正在查询本人预约…':liyaofei_image?'正在上传图片并等候模型回答…':'等候回答…');
    let liyaofei_bubble;
    try{
      if(!liyaofei_private&&!liyaofei_finder&&liyaofei_mode==='chat'&&!liyaofei_current)await liyaofei_newSession(liyaofei_ac.signal);
      liyaofei_bubble=liyaofei_append('user',liyaofei_question||'请描述这张图片。',{image:liyaofei_image});liyaofei_input.value='';
      if(liyaofei_finder){
        const liyaofei_result=await liyaofei_api('venue-search',{method:'POST',body:{question:liyaofei_question,enhance:true,model:liyaofei_$('#liyaofei_ai-model').value},signal:liyaofei_ac.signal});
        const liyaofei_reply=liyaofei_append('venues',liyaofei_result.aiEnhanced?liyaofei_result.answer+'\n'+liyaofei_result.summary:liyaofei_result.summary||liyaofei_result.answer,{label:liyaofei_result.aiEnhanced?'AI 推荐 · 实时余量':'场馆实时查询'});
        liyaofei_renderVenueRows(liyaofei_reply,liyaofei_result);
        liyaofei_reply.scrollIntoView({block:'nearest'});liyaofei_feedback();return;
      }
      const liyaofei_fields={question:liyaofei_question,model:liyaofei_$('#liyaofei_ai-model').value,mode:liyaofei_private?'bookings':liyaofei_mode,...(!liyaofei_private&&liyaofei_current&&liyaofei_mode==='chat'?{sessionId:liyaofei_current.id}:{})};
      if(liyaofei_trace&&!liyaofei_image&&[liyaofei_TEST_QUESTION,'3D 场馆是怎样实现的？'].includes(liyaofei_question)&&liyaofei_mode==='chat')liyaofei_fields.courseVariant=liyaofei_trace;
      let liyaofei_body=liyaofei_fields;
      if(liyaofei_image){liyaofei_body=new FormData();for(const[liyaofei_k,liyaofei_v]of Object.entries(liyaofei_fields))liyaofei_body.append(liyaofei_k,liyaofei_v);liyaofei_body.append('image',liyaofei_image);}
      const liyaofei_data=await liyaofei_api('chat',{method:'POST',body:liyaofei_body,signal:liyaofei_ac.signal});
      if(liyaofei_image)liyaofei_setDraft(null);
      const liyaofei_local=liyaofei_data.mode==='bookings';
      const liyaofei_reply=liyaofei_append(liyaofei_local?'bookings':'assistant',liyaofei_data.answer,{label:liyaofei_local?'本机预约 · 未发送给模型':liyaofei_data.model,refs:liyaofei_data.refs});
      if(liyaofei_local){for(const liyaofei_row of liyaofei_data.rows||[]){const liyaofei_card=liyaofei_el('article');liyaofei_card.className='liyaofei_ai-ticket';liyaofei_card.append(liyaofei_el('small','本人预约 · '+liyaofei_row.status),liyaofei_el('strong',liyaofei_row.venueName+' · '+(liyaofei_row.areaName||'场馆')),liyaofei_el('span',liyaofei_row.date+'  '+liyaofei_row.start+'–'+liyaofei_row.end));liyaofei_reply.append(liyaofei_card);}const liyaofei_link=liyaofei_el('a','打开我的预约');liyaofei_link.href='bookings.html';liyaofei_reply.append(liyaofei_link);}
      if(liyaofei_data.course){
        console.log('[课程取证] 真实模型请求\n'+JSON.stringify(liyaofei_data.course.request,null,2));
        console.log('[课程取证] 真实模型回复\n'+JSON.stringify({...liyaofei_data.course.response,elapsedMs:liyaofei_data.course.elapsedMs},null,2));
        liyaofei_$('#liyaofei_ai-course-request').textContent=JSON.stringify(liyaofei_data.course.request,null,2);
        liyaofei_$('#liyaofei_ai-course-response').textContent=JSON.stringify({...liyaofei_data.course.response,elapsedMs:liyaofei_data.course.elapsedMs},null,2);
        const liyaofei_panel=liyaofei_$('#liyaofei_ai-course');liyaofei_panel.hidden=false;liyaofei_panel.open=true;
      }
      const liyaofei_info=liyaofei_data.knowledge==='unavailable'?'项目资料暂时无法检索，本轮由模型正常回答。':liyaofei_data.knowledge==='no_match'?'没有匹配到项目资料，本轮已调用模型。':liyaofei_data.imageUsed==='history'?'已使用当前会话的近期图片。':'回答已保存到当前会话。';
      liyaofei_feedback(liyaofei_local?'查询完成。个人结果不写入对话历史。':liyaofei_info);
      if(!liyaofei_local)await liyaofei_loadSessions().catch(()=>liyaofei_feedback('回答已保存，会话列表暂未刷新。'));
    }catch(liyaofei_error){
      if(liyaofei_bubble){liyaofei_forgetImage(liyaofei_bubble);liyaofei_bubble.remove();}if((liyaofei_user||liyaofei_finder)&&!liyaofei_input.value)liyaofei_input.value=liyaofei_question;if(!document.querySelector('.liyaofei_ai-message'))liyaofei_$('#liyaofei_ai-welcome').hidden=false;
      liyaofei_feedback(liyaofei_error.name==='AbortError'?'已停止等待。如果请求刚刚完成，可以打开历史确认。':liyaofei_error.message,liyaofei_error.name!=='AbortError');
    }finally{liyaofei_pending=null;liyaofei_controls();}
  };
}
async function liyaofei_renderLibrary(){
  const liyaofei_docs=await liyaofei_api('library'),liyaofei_list=liyaofei_$('#liyaofei_ai-docs');liyaofei_list.replaceChildren();liyaofei_$('#liyaofei_ai-docs-empty').hidden=liyaofei_docs.length!==0;
  for(const liyaofei_doc of liyaofei_docs){const liyaofei_row=liyaofei_el('li'),liyaofei_caption=liyaofei_el('div');liyaofei_caption.append(liyaofei_el('strong',liyaofei_doc.name),liyaofei_el('small',`${liyaofei_doc.kind==='builtin'?'内置公开资料':liyaofei_doc.kind.toUpperCase()+' 上传资料'} · 已索引 · ${liyaofei_doc.chunks} 个片段`));liyaofei_row.append(liyaofei_caption);
    if(liyaofei_user?.role==='ADMIN'&&liyaofei_doc.kind!=='builtin'){
      const liyaofei_b=liyaofei_el('button','删除');liyaofei_b.type='button';liyaofei_b.className='liyaofei_ai-link';liyaofei_b.setAttribute('aria-label','删除 '+liyaofei_doc.name);liyaofei_b.onclick=async()=>{if(liyaofei_b.disabled||!confirm(`从知识库删除「${liyaofei_doc.name}」？`))return;liyaofei_b.disabled=true;try{await liyaofei_api('library/'+liyaofei_doc.id,{method:'DELETE'});liyaofei_feedback('已删除资料和对应向量。');await liyaofei_renderLibrary();}catch(liyaofei_e){liyaofei_feedback(liyaofei_e.message,true);}finally{liyaofei_b.disabled=false;}};liyaofei_row.append(liyaofei_b);}
    liyaofei_list.append(liyaofei_row);
  }
}
function liyaofei_uploadFile(liyaofei_file){return new Promise((liyaofei_resolve,liyaofei_reject)=>{
  const liyaofei_xhr=new XMLHttpRequest(),liyaofei_progress=liyaofei_$('#liyaofei_ai-progress');liyaofei_xhr.open('POST','/api/ai/library');liyaofei_xhr.setRequestHeader('Accept','application/json');liyaofei_xhr.setRequestHeader('Authorization','Bearer '+liyaofei_token());liyaofei_xhr.responseType='json';liyaofei_xhr.timeout=45000;
  liyaofei_xhr.upload.onprogress=liyaofei_e=>{if(liyaofei_e.lengthComputable)liyaofei_progress.value=Math.round(liyaofei_e.loaded/liyaofei_e.total*100);liyaofei_feedback(liyaofei_progress.value===100?'上传完成，本机正在解析并生成向量…':`正在上传… ${liyaofei_progress.value}%`);};
  liyaofei_xhr.onload=()=>{const liyaofei_v=liyaofei_xhr.response;if(liyaofei_xhr.status===401)liyaofei_locked();if(liyaofei_xhr.status===201&&liyaofei_v?.code===0){console.info('[AI 接口] POST library 201');liyaofei_resolve(liyaofei_v.data);}else{console.error('[AI 接口] POST library',liyaofei_xhr.status,liyaofei_v?.code);liyaofei_reject(Error(liyaofei_v?.message||'上传失败。'));}};
  liyaofei_xhr.onerror=()=>liyaofei_reject(Error('上传网络中断。'));liyaofei_xhr.ontimeout=()=>liyaofei_reject(Error('上传或解析等待超时，请刷新列表确认。'));
  const liyaofei_fd=new FormData();liyaofei_fd.append('file',liyaofei_file);liyaofei_xhr.send(liyaofei_fd);
});}
function liyaofei_libraryEvents(){
  liyaofei_$('#liyaofei_ai-upload-form').onsubmit=async liyaofei_e=>{liyaofei_e.preventDefault();if(liyaofei_user?.role!=='ADMIN'||liyaofei_$('#liyaofei_ai-upload').disabled)return;const liyaofei_file=liyaofei_$('#liyaofei_ai-file').files[0];if(!liyaofei_file)return;if(!/\.(pdf|txt)$/i.test(liyaofei_file.name)||liyaofei_file.size>5*1024*1024){liyaofei_feedback('只支持不超过 5 MB 的 TXT 或 PDF。',true);return;}
    const liyaofei_b=liyaofei_$('#liyaofei_ai-upload'),liyaofei_p=liyaofei_$('#liyaofei_ai-progress');liyaofei_b.disabled=true;liyaofei_p.value=0;liyaofei_p.hidden=false;liyaofei_feedback('正在上传…');try{const liyaofei_doc=await liyaofei_uploadFile(liyaofei_file);liyaofei_$('#liyaofei_ai-file').value='';liyaofei_feedback(`已解析并建立 ${liyaofei_doc.chunks} 个向量片段。`);await liyaofei_renderLibrary();}catch(liyaofei_e){liyaofei_feedback(liyaofei_e.message,true);}finally{liyaofei_b.disabled=false;liyaofei_p.hidden=true;}};
}
async function liyaofei_start(){
  if(liyaofei_scope==='chat')liyaofei_chatEvents();else liyaofei_libraryEvents();
  const liyaofei_status=liyaofei_$('#liyaofei_ai-status');
  try{liyaofei_service=await liyaofei_api('status');if(liyaofei_service.service!=='campus-motion-ai')throw Error('AI 服务入口未启动。');}
  catch{liyaofei_status.textContent='当前入口未启用 AI';liyaofei_status.dataset.tone='off';const liyaofei_c=await liyaofei_call('config').catch(()=>null);liyaofei_gate(liyaofei_c?.mode==='server'?'当前是原全栈入口。请双击「liyaofei_start-ai-full.bat」，再从新的首页进入助手。':'当前是离线或静态入口，无法连接模型或查询全栈数据库；请使用「liyaofei_start-ai-full.bat」。');return;}
  liyaofei_status.textContent=liyaofei_service.modelConfigured?'完整模式 · 本机课程服务':'完整模式 · 模型密钥未配置';liyaofei_status.dataset.tone=liyaofei_service.modelConfigured?'on':'off';
  liyaofei_trace=liyaofei_service.courseMode&&['simple','structured'].includes(liyaofei_traceParams.get('course'))?liyaofei_traceParams.get('course'):'';
  if(liyaofei_scope==='chat')liyaofei_controls();
  if(!liyaofei_token()){if(liyaofei_scope==='chat'&&liyaofei_service.venueSearch)liyaofei_modeSwitch('chat');liyaofei_login();return;}
  try{
    liyaofei_user=await liyaofei_call('me',{privateRoute:true});
    if(liyaofei_scope==='chat'){liyaofei_controls();liyaofei_examples();await liyaofei_loadSessions();if(liyaofei_trace)liyaofei_feedback('当前为公开课程取证模式。请新建会话并使用预设样例。');}
    else{const liyaofei_admin=liyaofei_user.role==='ADMIN';liyaofei_$('#liyaofei_ai-upload-form').hidden=!liyaofei_admin;liyaofei_$('#liyaofei_ai-doc-access').textContent=liyaofei_admin?'当前是管理员，可上传和删除用户导入资料。':'当前账号可以查看来源清单，不能上传或删除。';await liyaofei_renderLibrary();}
  }catch(liyaofei_e){if(liyaofei_e.status===401){liyaofei_locked();}else liyaofei_gate('读取登录状态或资料失败：'+liyaofei_e.message);}
}
// Shared session transport revalidates AI views restored from history.
liyaofei_start().then(()=>{if(liyaofei_scope!=='chat'||!liyaofei_service)return;let liyaofei_q=liyaofei_traceParams.get('q');if(liyaofei_q==='local'){liyaofei_q=sessionStorage.getItem('liyaofei_copilot_draft');sessionStorage.removeItem('liyaofei_copilot_draft');}if(liyaofei_q){const liyaofei_url=new URL(location.href);liyaofei_url.searchParams.delete('q');history.replaceState(null,'',liyaofei_url);liyaofei_$('#liyaofei_ai-input').value=liyaofei_q.slice(0,1200);liyaofei_$('#liyaofei_ai-form').requestSubmit();}}).catch(liyaofei_e=>liyaofei_feedback(liyaofei_e.message,true));
