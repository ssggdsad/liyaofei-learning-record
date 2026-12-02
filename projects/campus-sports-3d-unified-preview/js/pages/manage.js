// 李垚飞 · 24001010723 · 2026-12-01 整理
import { call, signInUrl } from '../server.js';
import { back, banner, confirmAction, e, heading, toast } from '../ui.js';
import { CATEGORIES, businessDate } from '../domain.js';

const REG='[A-Za-z0-9_]{3,24}', SLUG='[a-z0-9](?:[a-z0-9]|-){1,41}';
const choices=(labels,value)=>Object.entries(labels).map(([k,v])=>`<option value="${e(k)}" ${String(value)===k?'selected':''}>${e(v)}</option>`).join('');
const input=(label,name,value='',attrs='')=>`<label class="li-field">${e(label)}<input class="li-input" name="${name}" value="${e(value)}" ${attrs}></label>`;
const select=(label,name,options,value)=>`<label class="li-field">${e(label)}<select class="li-input" name="${name}">${choices(options,value)}</select></label>`;
const lines=(label,name,value=[])=>`<label class="li-field">${label}<textarea class="li-input" name="${name}" maxlength="800" required>${e(value.join('\n'))}</textarea><small class="li-note">每行一项，最多 8 项</small></label>`;
const err=`<p class="li-form-error li-form-status" role="alert"></p>`;
const act=(label,attrs='')=>`<button class="li-button li-button-secondary" type="button" ${attrs}>${label}</button>`;
const statusLabels={confirmed:'已确认',cancelled:'已取消'};
const booleans={'true':'开放预约','false':'暂停预约'};
const userStatus={'true':'启用','false':'停用'};
const splitLines=s=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const actionId = x => encodeURIComponent(x);
const liyaofeiSports=Object.fromEntries(CATEGORIES.map(x=>[x,x]));
const liyaofeiActivityStatus={open:'开放报名',closed:'关闭报名'};
const liyaofeiPageSize=6;

function liyaofeiOverviewView(stats){
  if(!stats)return '';
  const liyaofeiMax=Math.max(1,stats.bookings);
  const liyaofeiCounts=[['venues','场馆'],['activities','活动'],['users','账号'],['bookings','预约单']];
  return `<section class="liyaofei-overview" aria-labelledby="liyaofei-overview-title">
    <div class="li-row liyaofei-overview-head"><div><h2 id="liyaofei-overview-title">仪表盘</h2><p class="li-note">来自项目 MySQL 数据库 · 课程演示，不是学校实时运营数据</p></div>
    ${act('刷新统计','data-liyaofei-reload')}</div>
    <dl class="liyaofei-stat-grid">${liyaofeiCounts.map(([key,label])=>`<div class="liyaofei-stat"><dt>${label}</dt><dd data-liyaofei-stat="${key}">${e(stats[key])}</dd></div>`).join('')}</dl>
    <section class="liyaofei-chart li-card" aria-labelledby="liyaofei-chart-title"><h3 id="liyaofei-chart-title">预约状态分布</h3>
    <p class="li-note">含历史记录 · 单位：笔</p>
    <ul>${Object.entries(statusLabels).map(([key,label])=>`<li><span>${label}</span>
      <progress class="liyaofei-bar liyaofei-bar-${key}" aria-label="${label}" value="${e(stats[key])}" max="${liyaofeiMax}"></progress>
      <strong data-liyaofei-count="${key}">${e(stats[key])}</strong></li>`).join('')}</ul>
    ${stats.bookings?'':'<p class="li-note">暂无预约记录，创建预约后将显示分布。</p>'}</section></section>`;
}

export async function mountManage(app){
  const tabs={overview:'仪表盘',venues:'场馆服务',users:'用户管理',activities:'运动活动',bookings:'预约订单'};
  const endpoints={overview:'admin/stats/overview',venues:'admin/venues/page',users:'admin/users/page',activities:'admin/activities',bookings:'admin/bookings'};
  const liyaofeiRequested=new URLSearchParams(location.search).get('view');
  let tab=Object.hasOwn(tabs,liyaofeiRequested)?liyaofeiRequested:'overview';
  let items=[], filters={}, edit=null, message='', generation=0;
  let liyaofeiPage=1, liyaofeiTotal=0, liyaofeiStats=null, liyaofeiLoading=false, liyaofeiSaving=false;
  const liyaofeiPaged=()=>tab!=='overview'&&tab!=='bookings';
  const liyaofeiPages=()=>Math.min(10000,Math.max(1,Math.ceil(liyaofeiTotal/liyaofeiPageSize)));
  async function fetchItems({ focus=false }={}){
    const epoch=++generation;
    const liyaofeiTab=tab;
    const p=new URLSearchParams(Object.entries(filters).filter(([,v])=>v!==''));
    if(liyaofeiPaged()){p.set('page',liyaofeiPage);p.set('size',liyaofeiPageSize);}
    liyaofeiLoading=true;message='';app.refresh();
    try{
      const result=await call(endpoints[liyaofeiTab]+(p.size?'?'+p:''),{privateRoute:true});
      if(epoch!==generation)return;
      if(liyaofeiTab==='overview')liyaofeiStats=result;
      else if(liyaofeiTab==='bookings')items=result;
      else{
        liyaofeiTotal=result.total;liyaofeiPage=result.page;items=result.items;
        if(liyaofeiPage>liyaofeiPages()){
          liyaofeiPage=liyaofeiPages();return fetchItems({focus});
        }
      }
    }catch(error){
      if(epoch!==generation)return;
      if(error.status===401){location.assign(signInUrl());return;}
      message=error.message;items=[];liyaofeiStats=null;
    }finally{
      if(epoch===generation){
        liyaofeiLoading=false;app.refresh();
        if(focus)app.root.querySelector('[data-liyaofei-page-status]')?.focus();
      }
    }
  }
  function venueEditor(model){
    const row=model||{};
    return `<form class="li-card li-form-card li-manage-editor" data-form="venue"><h2>${model?'编辑场馆':'新增场馆'}</h2>
      ${model?'':input('唯一编号','id','','required pattern="'+SLUG+'" maxlength="42" placeholder="west-court"')}
      <div class="li-split">${input('场馆名称','name',row.name,'maxlength="80" required')}${select('运动类别','category',Object.fromEntries(CATEGORIES.map(x=>[x,x])),row.category||'跑步')}</div>
      ${input('地点','location',row.location,'required maxlength="120"')}${input('介绍','description',row.description,'required maxlength="1200"')}
      <div class="li-split">${select('预约状态','open',booleans,row.open??true)}${model?'':input('每时段名额','capacity',8,'type="number" min="1" max="240" required')}</div>
      <div class="li-split">${lines('设施','facilities',row.facilities)}${lines('使用须知','rules',row.rules)}</div>${err}
      <div class="li-actions"><button class="li-button" type="submit">保存场馆</button>${act('取消','data-dismiss')}</div></form>`;
  }
  function userEditor(model){
    const row=model||{};return `<form class="li-card li-form-card li-manage-editor" data-form="user"><h2>${model?'编辑用户':'新增用户'}</h2>
      ${model?'':input('用户名','username','','required maxlength="24" pattern="'+REG+'" autocomplete="off"')}
      ${input('昵称','displayName',row.displayName,'required maxlength="16"')}${input('学号（可选）','studentId',row.studentId,'pattern="[0-9]{6,24}" maxlength="24" inputmode="numeric"')}
      ${model?select('账号状态','enabled',userStatus,row.enabled):input('初始密码','password','','type="password" minlength="10" maxlength="48" required autocomplete="new-password"')}
      ${err}<div class="li-actions"><button class="li-button" type="submit">保存用户</button>${act('取消','data-dismiss')}</div></form>`;
  }
  function liyaofeiActivityEditor(model){
    const row=model||{};
    const liyaofeiVenueOptions=app.data.venues.items.map(v=>`<option value="${e(v.id)}">${e(v.name)}</option>`).join('');
    return `<form class="li-card li-form-card li-manage-editor" data-form="activity"><h2>${model?'编辑活动':'新增活动'}</h2>
      ${model?'':input('唯一编号','id','','required pattern="'+SLUG+'" maxlength="42" placeholder="weekend-training"')}
      ${input('活动标题','title',row.title,'maxlength="40" required')}
      <div class="li-split">${input('关联场馆编号','venueId',row.venueId,'required pattern="'+SLUG+'" maxlength="42" list="liyaofei-venue-options"')}
      <datalist id="liyaofei-venue-options">${liyaofeiVenueOptions}</datalist>${select('运动类别','category',liyaofeiSports,row.category||'跑步')}</div>
      ${input('集合地点','location',row.location,'maxlength="80" required')}
      <label class="li-field">活动介绍<textarea class="li-input" name="description" maxlength="1200" required>${e(row.description)}</textarea><small class="li-note">封面按运动类别使用本地插画。</small></label>
      ${lines('参加须知','rules',row.rules)}
      <div class="li-split">${input('报名名额','capacity',row.capacity??16,'type="number" min="1" max="999" required')}${select('报名状态','status',liyaofeiActivityStatus,row.status||'open')}</div>
      ${input('活动日期','scheduledDate',row.scheduledDate||businessDate(),'type="date" required')}
      <div class="li-split">${input('开始时间','startTime',row.startTime||'18:00','type="time" required')}${input('结束时间','endTime',row.endTime||'19:00','type="time" required')}</div>
      ${err}<div class="li-actions"><button class="li-button" type="submit">保存活动</button>${act('取消','data-dismiss')}</div></form>`;
  }
  const filtersFor=()=>{
    if(tab==='venues')return input('场馆或地点','q',filters.q,'maxlength="64"')+select('运动类别','category',{'':'全部',...Object.fromEntries(CATEGORIES.map(x=>[x,x]))},filters.category)+select('状态','open',{'':'全部',...booleans},filters.open);
    if(tab==='users')return input('用户名或昵称','q',filters.q,'maxlength="48"')+select('状态','enabled',{'':'全部',...userStatus},filters.enabled);
    if(tab==='bookings')return input('场馆编号','venueId',filters.venueId,'pattern="'+SLUG+'"')+input('预约日期','date',filters.date,'type="date"')+select('状态','status',{'':'全部',...statusLabels},filters.status);
    return input('活动标题或地点','q',filters.q,'maxlength="64"')+select('运动类别','category',{'':'全部',...liyaofeiSports},filters.category)+select('报名状态','status',{'':'全部',...liyaofeiActivityStatus},filters.status);
  };
  function row(item){
    let meta='',title='',tag='',actions='';const id=e(item.id);
    if(tab==='venues'){
      title=`<a href="venue-detail.html?id=${encodeURIComponent(item.id)}">${e(item.name)}</a>`;
      tag=item.open?'开放预约':'暂停预约';meta=`${e(item.category)} · ${e(item.location)}`;
      actions=act('编辑',`data-edit="${id}"`)+act('上传图',`data-upload="${id}"`)+`<button class="li-button li-button-danger" data-remove="${id}" type="button">移除</button>`;
    }else if(tab==='users'){
      title=e(item.displayName);tag=item.role==='ADMIN'?'管理员':item.enabled?'启用':'停用';meta=`@${e(item.username)}${item.studentId?' · 学号 '+e(item.studentId):''}`;
      actions=item.role==='ADMIN'?'':act('编辑',`data-edit="${id}"`)+`<button class="li-button li-button-danger" data-remove="${id}" type="button">移除</button>`;
    }else if(tab==='bookings'){
      title=e(item.venueName);tag=statusLabels[item.status];meta=`${e(item.date)} ${e(item.start)}–${e(item.end)} · 用户 ${e(item.userId)} · 单号 ${e(item.id.slice(0,8))}`;
      actions=item.status==='confirmed'&&Date.parse(item.date+'T'+item.start+':00+08:00')>Date.now()?act('取消预约',`data-cancel="${id}"`):'';
    }else{
      title=`<a href="activity-detail.html?id=${actionId(item.id)}">${e(item.title)}</a>`;
      tag=liyaofeiActivityStatus[item.status];meta=`${e(item.category)} · ${e(item.scheduledDate)} · ${e(item.location)} · ${e(item.enrolled)}/${e(item.capacity)} 人`;
      actions=act('编辑',`data-edit="${id}"`)+`<button class="li-button li-button-danger" data-remove="${id}" type="button">移除</button>`;
    }
    return `<article class="li-manage-row"><div><span class="li-tag">${e(tag)}</span><h3>${title}</h3><p class="li-note">${meta}</p></div><div class="li-manage-actions">${actions}</div></article>`;
  }
  function editArea(){
    if(!edit)return '';
    if(edit.kind==='upload')return `<form class="li-card li-form-card li-manage-editor" data-form="upload"><h2>上传场馆图</h2><p class="li-note">PNG 或 JPEG，最多 4 MB，边长最多 2000 像素。请上传合法持有的运动素材，不要把示意图标成校方照片。</p><input class="li-input" type="file" name="file" accept="image/png,image/jpeg" aria-label="选择场馆图片" required>${err}<div class="li-actions"><button class="li-button" type="submit">上传并替换</button>${act('取消','data-dismiss')}</div></form>`;
    return tab==='venues'?venueEditor(edit.item):tab==='users'?userEditor(edit.item):liyaofeiActivityEditor(edit.item);
  }
  async function run(task,label){
    if(liyaofeiSaving)return new Error('请等待上一个操作完成');
    liyaofeiSaving=true;
    try{await task();toast(label);edit=null;await fetchItems();return null;}
    catch(error){if(error.status===401){location.assign(signInUrl());return null;}toast(error.message);return error;}
    finally{liyaofeiSaving=false;}
  }
  function liyaofeiPager(){
    if(!liyaofeiPaged()||liyaofeiLoading||message)return '';
    return `<nav class="liyaofei-pager" aria-label="${tabs[tab]}分页">
      ${act('上一页',`data-liyaofei-page="${liyaofeiPage-1}" ${liyaofeiPage===1?'disabled':''}`)}
      <span class="li-note" role="status" tabindex="-1" data-liyaofei-page-status>第 ${liyaofeiPage} / ${liyaofeiPages()} 页 · 共 ${liyaofeiTotal} 条</span>
      ${act('下一页',`data-liyaofei-page="${liyaofeiPage+1}" ${liyaofeiPage>=liyaofeiPages()?'disabled':''}`)}</nav>`;
  }
  app.mount(()=>`<div class="li-manage">${back('profile.html','返回我的')}${heading('课程管理台','管理本机数据库中的场馆、账号、预约和运动活动。')}
    ${banner('仅课程管理员可修改数据。这里的场馆、活动与容量不代表学校的真实运营。')}
    <div class="li-manage-toolbar"><div class="li-chips" aria-label="管理模块">${Object.entries(tabs).map(([key,label])=>`<button class="li-chip" data-tab="${key}" aria-pressed="${tab===key}" type="button">${label}</button>`).join('')}</div><a class="li-button li-button-ghost" href="/swagger-ui/index.html">Swagger 接口文档</a></div>
    ${tab==='overview'?'':`<form class="li-card li-form-card li-manage-filters" data-form="filters">${filtersFor()}<button class="li-button li-button-secondary" type="submit">查询</button></form>
    <div class="li-section-heading li-row"><h2>${tabs[tab]}</h2>${liyaofeiPaged()?act({venues:'新增场馆',users:'新增用户',activities:'新增活动'}[tab],'data-create'):''}</div>${editArea()}`}
    ${liyaofeiLoading?'<p class="li-note" role="status">加载数据库记录…</p>':message?`<p class="li-form-error" role="alert">${e(message)}</p>${act('重试','data-liyaofei-reload')}`:tab==='overview'?liyaofeiOverviewView(liyaofeiStats):
      `<div class="li-card li-manage-list">${items.length?items.map(row).join(''):'<p class="li-note li-card-body">暂无匹配记录。</p>'}</div>${liyaofeiPager()}`}</div>`,()=>{
    app.root.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{
      if(liyaofeiSaving||el.dataset.tab===tab)return;
      tab=el.dataset.tab;items=[];filters={};edit=null;liyaofeiPage=1;liyaofeiTotal=0;
      const liyaofeiUrl=new URL(location.href);liyaofeiUrl.searchParams.set('view',tab);history.replaceState(null,'',liyaofeiUrl);
      fetchItems();
    });
    app.root.querySelectorAll('[data-liyaofei-page]').forEach(el=>el.onclick=()=>{
      if(liyaofeiSaving)return;edit=null;liyaofeiPage=Number(el.dataset.liyaofeiPage);fetchItems({focus:true});
    });
    app.root.querySelector('[data-liyaofei-reload]')?.addEventListener('click',()=>fetchItems());
    app.root.querySelector('[data-create]')?.addEventListener('click',()=>{if(liyaofeiLoading||liyaofeiSaving)return;edit={item:null};app.refresh();app.root.querySelector('.li-manage-editor input')?.focus();});
    app.root.querySelector('[data-dismiss]')?.addEventListener('click',()=>{edit=null;app.refresh();});
    app.root.querySelectorAll('[data-edit], [data-upload]').forEach(el=>el.onclick=()=>{
      const id=el.dataset.edit??el.dataset.upload;edit={kind:el.hasAttribute('data-upload')?'upload':'edit',item:items.find(i=>String(i.id)===id)};app.refresh();app.root.querySelector('.li-manage-editor :is(input,select)')?.focus();
    });
    app.root.querySelectorAll('[data-remove]').forEach(el=>el.onclick=async()=>{
      if(liyaofeiSaving)return;
      const id=el.dataset.remove,resource={venues:'venues',users:'admin/users',activities:'admin/activities'}[tab];
      const liyaofeiNote={venues:'场馆不再公开；预约历史保留。未结束的预约、开放活动或仍有报名的活动会阻止移除。',
        users:'账号将停用并移出目录，历史预约与活动记录保留。',
        activities:'从前台和管理列表移除，保留报名与收藏历史；尚未结束且有人报名的活动不能移除。'}[tab];
      if(await confirmAction('移除此条记录？',liyaofeiNote)) await run(()=>call(resource+'/'+actionId(id),{method:'DELETE',privateRoute:true}),'已移除');
    });
    app.root.querySelectorAll('[data-cancel]').forEach(el=>el.onclick=async()=>{
      const id=el.dataset.cancel;
      if(await confirmAction('取消这笔预约？','名额将释放，已取消的单据会保留。')) await run(()=>call('bookings/'+actionId(id)+'/cancel',{method:'PATCH',privateRoute:true}),'预约已取消');
    });
    app.root.querySelectorAll('form[data-form]').forEach(form=>form.onsubmit=async ev=>{
      ev.preventDefault();const submit=form.querySelector('[type="submit"]');if(submit.disabled)return;submit.disabled=true;
      const key=form.dataset.form,f=new FormData(form),obj=Object.fromEntries(f),item=edit?.item;
      if(key==='filters'){if(!liyaofeiSaving){filters=obj;edit=null;liyaofeiPage=1;await fetchItems({focus:true});}submit.disabled=false;return;}
      let task;
      if(key==='venue'){
        const {name,category,location,description,open,facilities,rules}=obj;
        const fields={name,category,location,description,open:open==='true',facilities:splitLines(facilities),rules:splitLines(rules)};
        task=()=>call(item?'venues/'+actionId(item.id):'venues',{privateRoute:true,method:item?'PUT':'POST',body:item?fields:{id:obj.id,capacity:+obj.capacity,venue:fields}});
      }else if(key==='user') task=()=>call(item?'admin/users/'+actionId(item.id):'admin/users',{privateRoute:true,method:item?'PUT':'POST',body:item?{...obj,enabled:obj.enabled==='true'}:obj});
      else if(key==='activity'){
        const {id:liyaofeiId,...liyaofeiFields}=obj;
        const liyaofeiActivity={...liyaofeiFields,capacity:+obj.capacity,rules:splitLines(obj.rules)};
        task=()=>call(item?'admin/activities/'+actionId(item.id):'admin/activities',
          {privateRoute:true,method:item?'PUT':'POST',body:item?liyaofeiActivity:{id:liyaofeiId,activity:liyaofeiActivity}});
      }
      else task=()=>call('venues/'+actionId(item.id)+'/image',{privateRoute:true,method:'POST',body:f});
      const problem=await run(task,'已保存到本机数据库');
      if(problem){form.querySelector('[role="alert"]').textContent=problem.message;submit.disabled=false;}
    });
  });
  await fetchItems();
}
