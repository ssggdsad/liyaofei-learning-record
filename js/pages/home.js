// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  liyaofei_boot,
  liyaofei_icon,
  liyaofei_section,
  liyaofei_activityCard,
  liyaofei_venueCard,
  liyaofei_e,
  liyaofei_banner,
  liyaofei_businessDate,
} from "../ui.js";
liyaofei_boot((liyaofei_app)=>{
  const { store:liyaofei_store}=liyaofei_app;
  liyaofei_app.mount(()=>{
    const { home:liyaofei_home,activities:liyaofei_activities,venues:liyaofei_venues}=liyaofei_store.dataset,
      liyaofei_s=liyaofei_store.state;
    return `<div class="liyaofei_row liyaofei_home-heading"><div><p class="liyaofei_eyebrow">YOUR CAMPUS, YOUR PACE</p><h1>嗨，${liyaofei_e(liyaofei_s.profile.displayName)}，今天也动起来。</h1></div><span class="liyaofei_home-date">${liyaofei_icon("pin")}校园 · ${liyaofei_e(liyaofei_businessDate())}</span></div><section class="liyaofei_hero"><div class="liyaofei_hero-copy"><p class="liyaofei_eyebrow">MAKE YOUR MOVE / 01</p><h2>每一次出发，<br><em>都算数。</em></h2><p>不必等到准备好。<br>从今天，找到属于你的运动节奏。</p><a class="liyaofei_button" href="activities.html">探索运动活动 ${liyaofei_icon("arrow")}</a></div><img class="liyaofei_hero-art" src="images/running.svg" alt="校园跑步原创插画"><span class="liyaofei_hero-label">CAMPUS SPORTS</span></section><div class="liyaofei_home-summary"><div class="liyaofei_stats"><div class="liyaofei_stat"><strong>${Number(liyaofei_s.profile.summary.weeklyMinutes)}<small>分钟</small></strong><p>本周运动 · 示例</p></div><div class="liyaofei_stat"><strong>${liyaofei_s.signedUpActivityIds.length}<small>项</small></strong><p>已报名活动</p></div><div class="liyaofei_stat"><strong>${liyaofei_s.bookings.filter((liyaofei_b)=>liyaofei_b.status!=="cancelled").length}<small>次</small></strong><p>我的预约</p></div></div><div class="liyaofei_quick-links"><a class="liyaofei_quick" href="activities.html?category=${encodeURIComponent("跑步")}"><span class="liyaofei_list-icon">${liyaofei_icon("run")}</span><span>运动搭子<small>一起开始吧</small></span></a><a class="liyaofei_quick" href="venues.html"><span class="liyaofei_list-icon">${liyaofei_icon("venue")}</span><span>预约场馆<small>留个运动时间</small></span></a><a class="liyaofei_quick" href="bookings.html"><span class="liyaofei_list-icon">${liyaofei_icon("activity")}</span><span>我的预约<small>计划一目了然</small></span></a></div></div>${liyaofei_section("找到你的下一场热爱","activities.html")}<div class="liyaofei_grid">${liyaofei_home.recommendedActivityIds
      .slice(0, 3)
      .map((liyaofei_id)=>
        liyaofei_activityCard(
          liyaofei_activities.items.find((liyaofei_a)=>liyaofei_a.id===liyaofei_id),
          liyaofei_store,
        ),
      )
      .join(
        "",
      )}</div>${liyaofei_section("运动场，随时就位","venues.html")}<div class="liyaofei_home-featured">${liyaofei_home.featuredVenueIds
      .slice(0, 2)
      .map((liyaofei_id)=>liyaofei_venueCard(liyaofei_venues.items.find((liyaofei_v)=>liyaofei_v.id===liyaofei_id)))
      .join(
        "",
      )}</div>${liyaofei_banner(liyaofei_home.announcement)}<p class="liyaofei_note">本项目为课程原创原型，活动、场馆、运动概览均为演示数据，不提供真实学校服务。</p>`;
  });
});
