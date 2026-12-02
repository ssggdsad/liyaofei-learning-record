// 李垚飞 · 24001010723 · 2026-12-01 整理
import {token,keepSession,signInUrl,call} from './server.js';
const $=s=>document.querySelector(s);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const feedback=(text='',error=false)=>{const n=$('#ai-feedback');n.textContent=text;n.dataset.error=String(error);};
const TEST_QUESTION='怎么预约西区篮球场？';
const scope=document.body.dataset.aiPage;
const traceParams=new URLSearchParams(location.search);
let service=null,user=null,trace='';
function gate(message,link){const n=$('#ai-gate'); n.replaceChildren(message);n.hidden=false;if(link){const a=el('a',link.label);a.href=link.href;n.append(a);}}
const login=()=>gate('请先登录跃动校园。对话按账号保存，私人预约只对本人开放。',{href:signInUrl(),label:'登录 / 注册'});
function locked(){keepSession();user=null;login();if(scope==='chat'){conversations=[];current=null;setDraft(null);clearFeed();renderSessions();examples();}else{$('#ai-upload-form').hidden=true;$('#ai-docs').replaceChildren();$('#ai-docs-empty').hidden=false;}}
async function api(path,{method='GET',body,signal}={}){
  const headers={Accept:'application/json'};if(token())headers.Authorization='Bearer '+token();
  const multipart=body instanceof FormData;
  if(body!==undefined&&!multipart)headers['Content-Type']='application/json';
  let response;
  try{response=await fetch('/api/ai/'+path,{method,headers,body:multipart||body===undefined?body:JSON.stringify(body),signal,cache:'no-store'});}
  catch(e){if(e.name==='AbortError')throw e;console.error('[AI 接口] 无法连接本机',method,path.split('/')[0]);throw Error('无法连接本机助手，请检查网络或启动状态。');}
  const result=await response.json().catch(()=>null), label=path.split('/')[0];
  if(!response.ok||result?.code!==0){console.error('[AI 接口]',method,label,response.status,result?.code??'invalid_response');if(response.status===401)locked();const e=new Error(result?.msg||'本机助手接口暂不可用。');e.status=response.status;throw e;}
  console.info('[AI 接口]',method,label,response.status,result?.data?.mode??'ok');return result.data;
}
const chatExamples={chat:['帮我写一条校园运动会宣传文案。','你好，你是谁？','3D 场馆是怎样实现的？'],bookings:['我明天预约了什么？','我的预约在几点？','我有哪些已经取消的预约？']};
let conversations=[],current=null,mode='chat',pending=null,draft=null,viewVersion=0;
let imageReads=new AbortController(),imageObserver=null;
const shownImages=new Map();
const modelCanSee=()=>service?.visionModels?.includes($('#ai-model').value)??false;
function setDraft(file){
  if(draft)URL.revokeObjectURL(draft.url);
  draft=file?{file,url:URL.createObjectURL(file)}:null;
  const preview=$('#ai-image-preview');
  if(draft){preview.src=draft.url;$('#ai-image-name').textContent=file.name;}
  else{preview.removeAttribute('src');$('#ai-image-name').textContent='';}
  controls();
}
function showImage(frame,blob){
  const feed=$('#ai-feed'),nearEnd=feed.scrollHeight-feed.scrollTop-feed.clientHeight<110;
  const img=el('img');img.alt='用户发送的图片';img.decoding='async';
  if(nearEnd)img.addEventListener('load',()=>{if(img.isConnected)feed.scrollTop=feed.scrollHeight;},{once:true});
  const url=URL.createObjectURL(blob);shownImages.set(frame,url);img.src=url;
  img.addEventListener('error',()=>{if(img.isConnected)frame.replaceChildren(el('figcaption','图片无法显示。'));},{once:true});
  frame.replaceChildren(img);
}
async function readImage(frame,sessionId,seq,signal){
  try{
    const response=await fetch('/api/ai/sessions/'+encodeURIComponent(sessionId)+'/images/'+encodeURIComponent(seq),{headers:{Authorization:'Bearer '+token()},cache:'no-store',signal});
    if(response.status===401&&!signal.aborted){locked();return;}
    if(!response.ok||!/^image\/(?:png|jpeg)$/.test(response.headers.get('content-type')??''))throw Error('not an image');
    const image=await response.blob();if(frame.isConnected&&!signal.aborted)showImage(frame,image);
  }catch{if(frame.isConnected&&!signal.aborted)frame.replaceChildren(el('figcaption','历史图片暂时无法打开，可重新进入会话重试。'));}
}
function queueImage(frame,sessionId,seq){
  const signal=imageReads.signal;
  if(!('IntersectionObserver' in window)){void readImage(frame,sessionId,seq,signal);return;}
  frame.dataset.seq=seq;frame.dataset.session=sessionId;
  if(!imageObserver)imageObserver=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting&&e.target.isConnected){imageObserver?.unobserve(e.target);void readImage(e.target,e.target.dataset.session,e.target.dataset.seq,signal);}
  },{root:$('#ai-feed'),rootMargin:'160px'});
  imageObserver.observe(frame);
}
function forgetImage(node){for(const [frame,url] of shownImages)if(node.contains(frame)){URL.revokeObjectURL(url);shownImages.delete(frame);}}
function controls(){
  for(const b of ['#ai-new','#ai-rename','#ai-delete','#ai-send']){$(b).disabled=!user||Boolean(pending);}
  $('#ai-stop').hidden=!pending;$('#ai-input').disabled=!user;
  $('#ai-model').disabled=!user||Boolean(pending)||mode==='bookings';
  $('#ai-local').hidden=mode!=='bookings';$('#ai-model').parentElement.hidden=mode==='bookings';
  for(const b of document.querySelectorAll('[data-ai-mode]')){b.disabled=Boolean(pending);b.setAttribute('aria-pressed',String(b.dataset.aiMode===mode));}
  for(const b of document.querySelectorAll('#ai-sessions button'))b.disabled=Boolean(pending);
  $('#ai-session-actions').hidden=!current;
  const local=mode==='bookings', vision=modelCanSee();
  $('#ai-image-tools').hidden=local;
  $('#ai-image-add').disabled=!user||Boolean(pending)||!service?.modelConfigured||!vision;
  $('#ai-image-remove').disabled=Boolean(pending);
  $('#ai-image-draft').hidden=local||!draft;
  const status=$('#ai-vision-status');
  status.textContent=local?'预约只在本机查询，不发送图片或预约明细。':vision?'':'当前模型未启用图片理解，可切换支持图片的模型或继续发送文字。';
  status.hidden=!(local||service&&!vision);
  $('#ai-privacy').hidden=local;
}
function modeSwitch(next){mode=next;$('#ai-input').placeholder='例如：'+chatExamples[mode][0];controls();examples();}
function examples(){const wrap=$('#ai-examples');if(!wrap)return;wrap.replaceChildren();for(const q of chatExamples[mode]){const b=el('button',q);b.type='button';b.className='lyf-ai-btn lyf-ai-small';b.disabled=!user;b.onclick=()=>{$('#ai-input').value=q;$('#ai-input').focus();};wrap.append(b);}}
function line(parent,s){
  const re=/(\*\*([^*\n]+)\*\*|`([^`\n]+)`)/g;let from=0;
  for(const m of s.matchAll(re)){parent.append(s.slice(from,m.index),el(m[2]?'strong':'code',m[2]??m[3]));from=m.index+m[0].length;}
  parent.append(s.slice(from));
}
function markdown(root,text){
  let block=null,code=null,list=null;
  const flush=()=>{if(code!==null){const pre=el('pre');pre.append(el('code',code.join('\n')));root.append(pre);code=null;}block=null;list=null;};
  for(const s of String(text).replace(/\r\n?/g,'\n').split('\n')){
    if(/^\s*```/.test(s)){if(code!==null)flush();else{block=null;list=null;code=[];}continue;}
    if(code!==null){code.push(s);continue;}
    if(!s.trim()){block=null;list=null;continue;}
    const h=s.match(/^#{1,6}\s+(.+)$/),li=s.match(/^\s*(?:([-*+])|(\d+)[.)])\s+(.+)$/);
    if(h){const n=el('h4');line(n,h[1]);root.append(n);block=null;list=null;continue;}
    if(li){const type=li[2]?'OL':'UL';if(list?.tagName!==type){list=el(type.toLowerCase());root.append(list);}const n=el('li');line(n,li[3]);list.append(n);block=null;continue;}
    list=null;if(!block){block=el('p');root.append(block);}else block.append(el('br'));line(block,s);
  }
  if(code!==null)flush();
}
function append(role,body,{label,refs,image,historyImage}={}){
  const node=el('article');node.className='lyf-ai-message';node.dataset.role=role;
  const by=el('span',label||(role==='user'?'你':'AI 助手'));by.className='lyf-ai-speaker';node.append(by);
  if(role==='user'){if(body)node.append(el('p',body));}else markdown(node,body);
  let frame=null;
  if(image||historyImage){frame=el('figure');frame.className='lyf-ai-image-frame';frame.append(el('figcaption','正在读取图片…'));node.append(frame);}
  if(typeof refs==='string'){try{refs=JSON.parse(refs);}catch{refs=[];}}
  if(Array.isArray(refs)&&refs.length){const sources=el('div');sources.className='lyf-ai-refs';sources.append(el('strong','检索来源'));for(const r of refs){sources.append(el('span',`[${r.n}] ${r.file}${r.page?' · 第'+r.page+'页':''} · 片段 ${r.part}`));}node.append(sources);}
  const feed=$('#ai-feed');$('#ai-welcome').hidden=true;feed.append(node);feed.scrollTop=feed.scrollHeight;
  if(image)showImage(frame,image);else if(historyImage)queueImage(frame,historyImage.session,historyImage.seq);
  return node;
}
function clearFeed(){
  viewVersion++;imageReads.abort();imageReads=new AbortController();imageObserver?.disconnect();imageObserver=null;
  for(const url of shownImages.values())URL.revokeObjectURL(url);shownImages.clear();
  for(const n of document.querySelectorAll('.lyf-ai-message'))n.remove();$('#ai-welcome').hidden=false;
  $('#ai-course').hidden=true;
}
function renderSessions(){
  const list=$('#ai-sessions');list.replaceChildren();$('#ai-history-empty').hidden=conversations.length!==0;
  for(const s of conversations){const li=el('li'),b=el('button',s.title);b.type='button';b.setAttribute('aria-current',String(s.id===current?.id));b.onclick=()=>showSession(s.id).catch(e=>feedback(e.message,true));li.append(b);list.append(li);}controls();
}
async function loadSessions(){conversations=await api('sessions');renderSessions();}
async function showSession(id){
  const version=++viewVersion,s=await api('sessions/'+id);if(version!==viewVersion||pending||!user)return;
  current=s;setDraft(null);clearFeed();
  for(const m of s.messages)append(m.role,m.body,{label:m.model||(m.role==='assistant'?'旧版助手回复':undefined),refs:m.refs,historyImage:m.hasImage?{session:s.id,seq:m.seq}:null});
  renderSessions();feedback();
}
async function newSession(signal){
  viewVersion++;
  const s=await api('sessions',{method:'POST',body:{},signal});current=s;conversations.unshift(s);renderSessions();return s;
}
function chatEvents(){
  examples();controls();
  for(const b of document.querySelectorAll('[data-ai-mode]'))b.onclick=()=>{modeSwitch(b.dataset.aiMode);$('#ai-input').focus();};
  $('#ai-new').onclick=async()=>{try{await newSession();setDraft(null);clearFeed();feedback();$('#ai-input').focus();}catch(e){feedback(e.message,true);}};
  $('#ai-rename').onclick=async()=>{const title=prompt('会话名称（最多 80 字）',conversations.find(s=>s.id===current?.id)?.title??'');if(title===null||!title.trim())return;try{await api('sessions/'+current.id,{method:'PATCH',body:{title}});await loadSessions();}catch(e){feedback(e.message,true);}};
  $('#ai-delete').onclick=async()=>{if(!current||!confirm('删除这个会话及其对话记录和附件？此操作不可撤销。'))return;try{await api('sessions/'+current.id,{method:'DELETE'});current=null;setDraft(null);clearFeed();await loadSessions();feedback('会话已删除。');}catch(e){feedback(e.message,true);}};
  $('#ai-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('#ai-form').requestSubmit();}});
  $('#ai-stop').onclick=()=>pending?.abort();
  $('#ai-model').onchange=controls;
  const picker=$('#ai-image-file');
  $('#ai-image-add').onclick=()=>picker.click();
  $('#ai-image-remove').onclick=()=>{setDraft(null);feedback('已移除图片。');$('#ai-image-add').focus();};
  $('#ai-image-preview').addEventListener('error',()=>{if(draft){setDraft(null);feedback('无法预览这张图片，请导出为有效的 PNG 或 JPEG 后重试。',true);}});
  picker.onchange=()=>{
    const file=picker.files[0];picker.value='';if(!file)return;
    if(!file.size||!(/^(?:image\/png|image\/jpeg)$/.test(file.type)||(!file.type&&/\.(?:png|jpe?g)$/i.test(file.name)))){feedback('请选择有效的 PNG 或 JPEG 图片。',true);return;}
    if(file.size>(service?.imageLimit??4*1024*1024)){feedback('图片不能超过 4 MB，可先压缩或截图再发。',true);return;}
    setDraft(file);feedback('图片已就绪，可以补充问题再发送。');
  };
  $('#ai-form').onsubmit=async e=>{
    e.preventDefault();if(pending||!user)return;
    const input=$('#ai-input'),question=input.value.trim(),image=mode==='chat'?draft?.file:null;
    if(!question&&!image){feedback(mode==='bookings'?'请先输入要查询的预约。':'请输入问题或添加一张图片。',true);return;}
    if(Array.from(question).length>1200){feedback('问题最多 1200 个字符。',true);return;}
    if(image&&!modelCanSee()){feedback('当前模型不能接收图片，请先切换支持图片的模型或移除图片。',true);return;}
    const ac=new AbortController();pending=ac;controls();
    feedback(mode==='bookings'?'正在查询本人预约…':image?'正在上传图片并等候模型回答…':'等候回答…');
    let bubble;
    try{
      if(mode==='chat'&&!current)await newSession(ac.signal);
      bubble=append('user',question||'请描述这张图片。',{image});input.value='';
      const fields={question,model:$('#ai-model').value,mode,...(current&&mode==='chat'?{sessionId:current.id}:{})};
      if(trace&&!image&&[TEST_QUESTION,'3D 场馆是怎样实现的？'].includes(question)&&mode==='chat')fields.courseVariant=trace;
      let body=fields;
      if(image){body=new FormData();for(const [k,v] of Object.entries(fields))body.append(k,v);body.append('image',image);}
      const data=await api('chat',{method:'POST',body,signal:ac.signal});
      if(image)setDraft(null);
      const local=data.mode==='bookings';
      const reply=append(local?'bookings':'assistant',data.answer,{label:local?'本机预约 · 未发送给模型':data.model,refs:data.refs});
      if(local){const link=el('a','打开我的预约');link.href='bookings.html';reply.append(link);}
      if(data.course){
        console.log('[课程取证] 真实模型请求\n'+JSON.stringify(data.course.request,null,2));
        console.log('[课程取证] 真实模型回复\n'+JSON.stringify({...data.course.response,elapsedMs:data.course.elapsedMs},null,2));
        $('#ai-course-request').textContent=JSON.stringify(data.course.request,null,2);
        $('#ai-course-response').textContent=JSON.stringify({...data.course.response,elapsedMs:data.course.elapsedMs},null,2);
        const panel=$('#ai-course');panel.hidden=false;panel.open=true;
      }
      const info=data.knowledge==='unavailable'?'项目资料暂时无法检索，本轮由模型正常回答。':data.knowledge==='no_match'?'没有匹配到项目资料，本轮已调用模型。':data.imageUsed==='history'?'已使用当前会话的近期图片。':'回答已保存到当前会话。';
      feedback(local?'查询完成。个人结果不写入对话历史。':info);
      if(!local)await loadSessions().catch(()=>feedback('回答已保存，会话列表暂未刷新。'));
    }catch(error){
      if(bubble){forgetImage(bubble);bubble.remove();}if(user&&!input.value)input.value=question;if(!document.querySelector('.lyf-ai-message'))$('#ai-welcome').hidden=false;
      feedback(error.name==='AbortError'?'已停止等待。如果请求刚刚完成，可以打开历史确认。':error.message,error.name!=='AbortError');
    }finally{pending=null;controls();}
  };
}
async function renderLibrary(){
  const docs=await api('library'),list=$('#ai-docs');list.replaceChildren();$('#ai-docs-empty').hidden=docs.length!==0;
  for(const doc of docs){const row=el('li'),caption=el('div');caption.append(el('strong',doc.name),el('small',`${doc.kind==='builtin'?'内置公开资料':doc.kind.toUpperCase()+' 上传资料'} · 已索引 · ${doc.chunks} 个片段`));row.append(caption);
    if(user?.role==='ADMIN'&&doc.kind!=='builtin'){
      const b=el('button','删除');b.type='button';b.className='lyf-ai-link';b.setAttribute('aria-label','删除 '+doc.name);b.onclick=async()=>{if(!confirm(`从知识库删除「${doc.name}」？`))return;try{await api('library/'+doc.id,{method:'DELETE'});feedback('已删除资料和对应向量。');await renderLibrary();}catch(e){feedback(e.message,true);}};row.append(b);}
    list.append(row);
  }
}
function uploadFile(file){return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest(),progress=$('#ai-progress');xhr.open('POST','/api/ai/library');xhr.setRequestHeader('Accept','application/json');xhr.setRequestHeader('Authorization','Bearer '+token());xhr.responseType='json';xhr.timeout=45000;
  xhr.upload.onprogress=e=>{if(e.lengthComputable)progress.value=Math.round(e.loaded/e.total*100);feedback(progress.value===100?'上传完成，本机正在解析并生成向量…':`正在上传… ${progress.value}%`);};
  xhr.onload=()=>{const v=xhr.response;if(xhr.status===401)locked();if(xhr.status===201&&v?.code===0){console.info('[AI 接口] POST library 201');resolve(v.data);}else{console.error('[AI 接口] POST library',xhr.status,v?.code);reject(Error(v?.msg||'上传失败。'));}};
  xhr.onerror=()=>reject(Error('上传网络中断。'));xhr.ontimeout=()=>reject(Error('上传或解析等待超时，请刷新列表确认。'));
  const fd=new FormData();fd.append('file',file);xhr.send(fd);
});}
function libraryEvents(){
  $('#ai-upload-form').onsubmit=async e=>{e.preventDefault();if(user?.role!=='ADMIN')return;const file=$('#ai-file').files[0];if(!file)return;if(!/\.(pdf|txt)$/i.test(file.name)||file.size>5*1024*1024){feedback('只支持不超过 5 MB 的 TXT 或 PDF。',true);return;}
    const b=$('#ai-upload'),p=$('#ai-progress');b.disabled=true;p.value=0;p.hidden=false;feedback('正在上传…');try{const doc=await uploadFile(file);$('#ai-file').value='';feedback(`已解析并建立 ${doc.chunks} 个向量片段。`);await renderLibrary();}catch(e){feedback(e.message,true);}finally{b.disabled=false;p.hidden=true;}};
}
async function start(){
  if(scope==='chat')chatEvents();else libraryEvents();
  const status=$('#ai-status');
  try{service=await api('status');if(service.service!=='campus-motion-ai')throw Error('AI 服务入口未启动。');}
  catch{status.textContent='当前入口未启用 AI';status.dataset.tone='off';const c=await call('config').catch(()=>null);gate(c?.mode==='server'?'当前是原全栈入口。请双击「启动AI完整版.bat」，再从新的首页进入助手。':'当前是离线或静态入口，无法连接模型或查询全栈数据库；请使用「启动AI完整版.bat」。');return;}
  status.textContent=service.modelConfigured?'完整模式 · 本机课程服务':'完整模式 · 模型密钥未配置';status.dataset.tone=service.modelConfigured?'on':'off';
  trace=service.courseMode&&['simple','structured'].includes(traceParams.get('course'))?traceParams.get('course'):'';
  if(scope==='chat')controls();
  if(!token()){login();return;}
  try{
    user=await call('me',{privateRoute:true});
    if(scope==='chat'){controls();examples();await loadSessions();if(trace)feedback('当前为公开课程取证模式。请新建会话并使用预设样例。');}
    else{const admin=user.role==='ADMIN';$('#ai-upload-form').hidden=!admin;$('#ai-doc-access').textContent=admin?'当前是管理员，可上传和删除用户导入资料。':'当前账号可以查看来源清单，不能上传或删除。';await renderLibrary();}
  }catch(e){if(e.status===401){locked();}else gate('读取登录状态或资料失败：'+e.message);}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
start().catch(e=>feedback(e.message,true));
