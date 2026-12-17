// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  liyaofei_boot,
  liyaofei_heading,
  liyaofei_icon,
  liyaofei_chips,
  liyaofei_activityCard,
  liyaofei_empty,
  liyaofei_on,
  liyaofei_e,
} from "../ui.js";
import { liyaofei_CATEGORIES,liyaofei_filterActivities,liyaofei_activityState } from "../domain.js";
liyaofei_boot((liyaofei_app)=>{
  let liyaofei_kind="all",liyaofei_query="",
    liyaofei_category=new URLSearchParams(location.search).get("category")??"全部";
  if (!liyaofei_CATEGORIES.includes(liyaofei_category))liyaofei_category="全部";
  let liyaofei_timer;
  const liyaofei_refreshList=()=>{
    const liyaofei_resultsNode=document.querySelector('#liyaofei_results');
    if(liyaofei_resultsNode)liyaofei_resultsNode.innerHTML=liyaofei_results();
  };
  window.addEventListener('pagehide',()=>clearTimeout(liyaofei_timer));
  window.addEventListener('pageshow',liyaofei_event=>{if(liyaofei_event.persisted)liyaofei_refreshList();});
  const liyaofei_results=()=>{
    clearTimeout(liyaofei_timer);
    const liyaofei_list=liyaofei_filterActivities(
      liyaofei_app.store.dataset.activities.items,
      liyaofei_query,
      liyaofei_category,
    ).filter(liyaofei_a=>liyaofei_kind==="all" || (liyaofei_a.kind??"activity")===liyaofei_kind);
    const liyaofei_now = new Date();
    const liyaofei_entries = liyaofei_list.map(liyaofei_a=>({
      activity:liyaofei_a, state:liyaofei_activityState(liyaofei_a,liyaofei_app.store.state,liyaofei_now)
    }));
    const liyaofei_nextBoundary = liyaofei_entries.reduce((liyaofei_min,{state:liyaofei_result})=>{
      const liyaofei_time = liyaofei_result.start>liyaofei_now ? liyaofei_result.start : liyaofei_result.end;
      return liyaofei_time>liyaofei_now ? Math.min(liyaofei_min,+liyaofei_time) : liyaofei_min;
    },Infinity);
    if(Number.isFinite(liyaofei_nextBoundary))liyaofei_timer=setTimeout(liyaofei_refreshList,
      Math.min(2147483647,liyaofei_nextBoundary-Date.now()+50));
    const liyaofei_current = liyaofei_entries.filter(liyaofei_item=>!liyaofei_item.state.history)
      .sort((liyaofei_a,liyaofei_b)=>Number(liyaofei_b.state.canJoin)-Number(liyaofei_a.state.canJoin) ||
        liyaofei_a.state.start-liyaofei_b.state.start);
    const liyaofei_history = liyaofei_entries.filter(liyaofei_item=>liyaofei_item.state.history)
      .sort((liyaofei_a,liyaofei_b)=>liyaofei_b.state.start-liyaofei_a.state.start);
    const liyaofei_grid = (liyaofei_items,liyaofei_featured=false) => `<div class="liyaofei_grid liyaofei_activity-grid${liyaofei_featured?' liyaofei_featured':''}">${liyaofei_items.map(({activity:liyaofei_a},liyaofei_i)=>
      liyaofei_activityCard({...liyaofei_a,category:liyaofei_a.kind==="competition"?liyaofei_a.category+" · 比赛":liyaofei_a.category},liyaofei_app.store,liyaofei_i)).join("")}</div>`;
    if (!liyaofei_list.length) return liyaofei_empty("暂时没有找到活动","试试其他关键词或运动分类。");
    const liyaofei_featured = !liyaofei_query.trim() && liyaofei_category==='全部' && liyaofei_current[0]?.state.canJoin;
    return `<p class="liyaofei_results-count">${liyaofei_list.length} 场活动 · ${liyaofei_current.filter(liyaofei_item=>liyaofei_item.state.canJoin).length} 场可报名</p>
      ${liyaofei_current.length?liyaofei_grid(liyaofei_current,liyaofei_featured):''}
      ${liyaofei_history.length?`<div class="liyaofei_section-heading"><h2>历史活动</h2></div>${liyaofei_grid(liyaofei_history)}`:''}`;
  };
  liyaofei_app.mount(
    () =>
      `<section class="liyaofei_activity-intro">${liyaofei_heading("校园运动活动","看看校园里有哪些运动活动，找到合适的时间和搭档。","CURATED ACTIVITIES")}<div class="liyaofei_intro-actions-right"><a class="liyaofei_button liyaofei_button-secondary" href="partners.html">约运动搭子</a>${liyaofei_app.store.user?.role==="ADMIN"?'<a class="liyaofei_button liyaofei_button-ghost" href="events-admin.html">管理活动与比赛</a>':""}</div></section><div class="liyaofei_toolbar"><label class="liyaofei_search">${liyaofei_icon("search")}<input class="liyaofei_input" id="liyaofei_search" type="search" placeholder="搜索活动、地点或运动" aria-label="搜索活动" value="${liyaofei_e(liyaofei_query)}"></label>${liyaofei_chips(["全部",...liyaofei_CATEGORIES],liyaofei_category)}${liyaofei_app.server?`<label>类型 <select class="liyaofei_input" id="liyaofei_event_kind">${[["all","全部类型"],["activity","活动"],["competition","比赛"]].map(([liyaofei_k,liyaofei_v])=>`<option value="${liyaofei_k}" ${liyaofei_kind===liyaofei_k?"selected":""}>${liyaofei_v}</option>`).join("")}</select></label>`:""}</div><section id="liyaofei_results" aria-live="polite">${liyaofei_results()}</section>`,
    () => {
      liyaofei_on("#liyaofei_event_kind","change",liyaofei_ev=>{
        liyaofei_kind=liyaofei_ev.target.value;
        liyaofei_refreshList();
      });
      liyaofei_on("#liyaofei_search","input",(liyaofei_ev)=>{
        liyaofei_query=liyaofei_ev.target.value;
        liyaofei_refreshList();
      });
      liyaofei_on("[data-category]","click",(liyaofei_ev)=>{
        liyaofei_category=liyaofei_ev.currentTarget.dataset.category;
        liyaofei_app.refresh();
      });
    },
  );
});
