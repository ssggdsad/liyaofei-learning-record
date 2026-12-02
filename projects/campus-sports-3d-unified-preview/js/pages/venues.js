// 李垚飞 · 24001010723 · 2026-12-01 整理
import { boot, heading, icon, chips, venueCard, on, e, empty } from '../ui.js';
import { CATEGORIES } from '../domain.js';
boot(app=>{
  let q='',category='全部',open='',current=null,pending;
  const drawList=list=>`<p class="li-results-count">${list.length} 个场馆</p>${list.length?`<div class="li-venue-list">${list.map(venueCard).join('')}</div>` : empty('没有匹配的场馆','试试其他名称或运动类型。','venues.html','清除筛选')}`;
  const offline=()=>app.store.dataset.venues.items.filter(v=>(category==='全部'||category===v.category) && (!open||String(v.open)===open) && (v.name+v.location).includes(q.trim()));
  async function update(){
    const target=app.root.querySelector('#li-results');
    if(!app.server){target.innerHTML=drawList(offline());return;}
    pending?.abort();const active=new AbortController();pending=active;
    try{const list=await app.store.venueQuery({q,category,open},active.signal);if(pending!==active)return;current=list;target.innerHTML=drawList(list);}
    catch(error){if(pending===active&&error.name!=='AbortError')target.innerHTML=`<p class="li-banner" role="alert">${e(error.message)}</p>`+drawList(current??[]);}
  }
  app.mount(()=>`<section class="li-directory-intro">${heading('运动场馆','按运动类型找场地，查看未来 7 天的可预约时段。')}<a class="li-button li-button-secondary" href="index.html#li-content">${icon('venue')} 打开 3D 场馆导览</a></section>
    <form class="li-toolbar li-venue-toolbar" id="li-venue-search"><label class="li-search">${icon('search')}<input class="li-input" name="q" id="li-search" type="search" placeholder="搜索场馆或地点" aria-label="搜索场馆" value="${e(q)}" maxlength="64"></label>
    ${chips(['全部',...CATEGORIES],category)}<label class="li-filter-state"><span>开放状态</span><select name="open" aria-label="开放状态" class="li-input"><option value="">全部状态</option><option value="true" ${open==='true'?'selected':''}>开放预约</option><option value="false" ${open==='false'?'selected':''}>暂时关闭</option></select></label></form>
    <section id="li-results" aria-live="polite">${drawList(current??offline())}</section>`,()=>{
    let debounce;
    on('#li-venue-search','submit',ev=>{ev.preventDefault();clearTimeout(debounce);update();});
    on('#li-search','input',ev=>{q=ev.target.value;clearTimeout(debounce);debounce=setTimeout(update,app.server?200:0);});
    on('[name="open"]','change',ev=>{open=ev.target.value;clearTimeout(debounce);update();});
    on('[data-category]','click',ev=>{category=ev.currentTarget.dataset.category;clearTimeout(debounce);
      for(const b of app.root.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',String(b.dataset.category===category));update();});
  });
});
