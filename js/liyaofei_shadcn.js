// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 原生复刻 shadcn/ui 精密交互原语：Ctrl+K / ⌘K 全局黑金命令舱（Command Palette）+ Sonner 堆叠通知栈。
import {liyaofei_call} from './server.js';
let liyaofei_cmdInitialized = false;
let liyaofei_sonnerStack = null;

const liyaofei_COMMANDS = [
  // 3D 数字孪生快捷操作
  { id: '3d-fullscreen', group: '3D 校园数字孪生', title: '进入全屏 3D 校园沉浸探索', sub: '支持 3.8x 超近距放大、掀顶透视与全屏锁场', kbd: 'F', action: 'fullscreen' },
  { id: '3d-cutaway-hall', group: '3D 校园数字孪生', title: '掀顶透视 · 羽毛球馆室内细节', sub: '屋顶升起展示 3 片专业球场、球网与实时余量垫块', kbd: 'X', action: 'cutaway:badminton-hall' },
  { id: '3d-cutaway-gym', group: '3D 校园数字孪生', title: '掀顶透视 · 健身中心双层器械', sub: '透视一楼深蹲龙门架与二楼全景跑步机走廊', kbd: 'X', action: 'cutaway:fitness-center' },
  { id: '3d-cruise', group: '3D 校园数字孪生', title: '开启 / 暂停 3D 电影自动巡航', sub: '围绕黑金校园沙盘平滑环绕运镜', kbd: 'C', action: 'cruise' },
  { id: '3d-light-toggle', group: '光影与氛围控制', title: '切换全区 3D 灯光开 / 关', sub: '同步联动全站背景环境光晕与 Ghost Fibers 丝绸', kbd: 'L', action: 'light:toggle' },
  { id: '3d-atmo-night', group: '光影与氛围控制', title: '切换「暗夜展馆」黑金曜石氛围', sub: 'Obsidian & Brushed Champagne Gold', action: 'atmo:night' },
  { id: '3d-atmo-dusk', group: '光影与氛围控制', title: '切换「落日流金」暖金晚霞氛围', sub: 'Golden Dusk 玫瑰琥珀色调', action: 'atmo:dusk' },
  // 全站核心页面
  { id: 'p-home', group: '页面导航', title: '首页 · 3D 校园导览', sub: '空场雷达、3D 沙盘与一键锁场', href: 'index.html' },
  { id: 'p-venues', group: '页面导航', title: '运动场馆目录', sub: '按区域、日期与时段筛选实时余量', href: 'venues.html' },
  { id: 'p-activities', group: '页面导航', title: '校园运动活动与比赛', sub: '发现热门运动活动与赛事报名', href: 'activities.html' },
  { id: 'p-arena', group: '页面导航', title: '3D 场内选位与虚拟挑战', sub: '第一人称漫游与四项运动微挑战', href: 'arena.html' },
  { id: 'p-bookings', group: '页面导航', title: '我的预约 · 黑金电子通行证', sub: '查看倒计时、签到入场与核验纹样', href: 'bookings.html' },
  { id: 'p-partners', group: '页面导航', title: '运动搭子 · 拼场招募', sub: '用自己的场地预约发起或加入球局', href: 'partners.html' },
  { id: 'p-space', group: '页面导航', title: '个人运动空间 · 热力足迹', sub: '周运动目标环与月度 5 级热力日历', href: 'space.html' },
  { id: 'p-ai', group: '页面导航', title: 'AI 运动助手', sub: '自然语言空场推荐与本机知识问答', href: 'ai.html' },
  { id: 'p-notices', group: '页面导航', title: '站内消息中心', sub: '预约提醒、空位通知与活动变更', href: 'notices.html' },
  { id: 'p-settings', group: '页面导航', title: '个人资料与偏好设置', sub: '修改昵称、常玩运动与安全密码', href: 'settings.html' },

];

function liyaofei_esc(liyaofei_s) {
  return String(liyaofei_s ?? '').replace(/[&<>"']/g, liyaofei_c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[liyaofei_c]));
}

export function liyaofei_sonner(liyaofei_message, liyaofei_opts = {}) {
  if (!liyaofei_message) return;
  if (!liyaofei_sonnerStack) {
    liyaofei_sonnerStack = document.createElement('ol');
    liyaofei_sonnerStack.className = 'liyaofei_sonner-stack';
    liyaofei_sonnerStack.setAttribute('aria-live', 'polite');
    liyaofei_sonnerStack.setAttribute('aria-label', '系统通知');
    document.body.appendChild(liyaofei_sonnerStack);
  }
  const liyaofei_item = document.createElement('li');
  liyaofei_item.className = `liyaofei_sonner-item liyaofei_sonner-${liyaofei_opts.type || 'default'}`;
  liyaofei_item.innerHTML = `<span class="liyaofei_sonner-dot" aria-hidden="true"></span><div class="liyaofei_sonner-copy">${liyaofei_opts.title ? `<strong>${liyaofei_esc(liyaofei_opts.title)}</strong>` : ''}<span>${liyaofei_esc(liyaofei_message)}</span></div>${liyaofei_opts.actionLabel ? `<button type="button" class="liyaofei_sonner-act">${liyaofei_esc(liyaofei_opts.actionLabel)}</button>` : ''}`;
  if (liyaofei_opts.actionLabel && typeof liyaofei_opts.onAction === 'function') {
    liyaofei_item.querySelector('.liyaofei_sonner-act')?.addEventListener('click', () => { liyaofei_opts.onAction(); liyaofei_dismiss(); });
  }
  liyaofei_sonnerStack.appendChild(liyaofei_item);
  while (liyaofei_sonnerStack.children.length > 4) liyaofei_sonnerStack.firstElementChild?.remove();
  requestAnimationFrame(() => liyaofei_item.classList.add('liyaofei_sonner-in'));
  function liyaofei_dismiss() {
    liyaofei_item.classList.remove('liyaofei_sonner-in');
    setTimeout(() => liyaofei_item.remove(), 240);
  }
  setTimeout(liyaofei_dismiss, liyaofei_opts.duration || 3600);
}

function liyaofei_dispatchCommand(liyaofei_cmd) {
  if (liyaofei_cmd.href) {
    location.assign(liyaofei_cmd.href);
    return;
  }
  const liyaofei_act = liyaofei_cmd.action || '';
  const liyaofei_stage = document.querySelector('.liyaofei_atlas .liyaofei_stage');
  if (liyaofei_stage && liyaofei_stage.dataset.mode !== 'three' && liyaofei_cmd.id.startsWith('3d-')) {
    liyaofei_sonner('当前可用平面图选择场馆，或从场馆列表预约。', {title:'3D 视图尚未就绪'});
    return;
  }
  if (liyaofei_act.startsWith('atmo:')) {
    const liyaofei_mode = liyaofei_act.split(':')[1];
    try { localStorage.setItem('liyaofei_atmosphere', liyaofei_mode); } catch {}
    document.documentElement.dataset.atmosphere = liyaofei_mode;
    window.dispatchEvent(new CustomEvent('liyaofei:command', { detail: { action: liyaofei_act } }));
    liyaofei_sonner(liyaofei_mode === 'dusk' ? '已切换至落日流金氛围' : '已切换至暗夜展馆氛围', { title: '氛围同步' });
    return;
  }
  if (liyaofei_act === 'light:toggle') {
    const liyaofei_currentlyOn = document.documentElement.dataset.lights !== 'off';
    const liyaofei_nextOn = !liyaofei_currentlyOn;
    try { localStorage.setItem('liyaofei_lights_on', liyaofei_nextOn ? '1' : '0'); } catch {}
    document.documentElement.dataset.lights = liyaofei_nextOn ? 'on' : 'off';
    const liyaofei_lvl = liyaofei_nextOn ? (Number(localStorage.getItem('liyaofei_light_level') || 55) || 55) : 0;
    document.documentElement.style.setProperty('--liyaofei_light-level', (liyaofei_lvl / 100).toFixed(2));
    window.dispatchEvent(new CustomEvent('liyaofei:command', { detail: { action: liyaofei_act, on: liyaofei_nextOn } }));
    liyaofei_sonner(liyaofei_nextOn ? `已开启全区灯光（${liyaofei_lvl}%）` : '已关闭全区灯光（保留静谧月光轮廓）', { title: '灯光控制' });
    return;
  }
  // 3D actions on non-home pages navigate straight to index.html with deep-link hash/query
  const liyaofei_isHome = document.body.dataset.page === 'index';
  if (!liyaofei_isHome && (liyaofei_act === 'fullscreen' || liyaofei_act.startsWith('cutaway:') || liyaofei_act === 'cruise')) {
    const liyaofei_p = new URLSearchParams();
    liyaofei_p.set('twin', liyaofei_act);
    location.assign('index.html?' + liyaofei_p.toString());
    return;
  }
  window.dispatchEvent(new CustomEvent('liyaofei:command', { detail: { action: liyaofei_act } }));
}

export function liyaofei_initShadcn() {
  if (liyaofei_cmdInitialized) return;
  liyaofei_cmdInitialized = true;

  // Inject compact [⌘K] Command Palette button into header shell (without breaking mobile/narrow layout)
  const liyaofei_shell = document.querySelector('.liyaofei_header .liyaofei_shell');
  if (liyaofei_shell && !liyaofei_shell.querySelector('[data-cmd-trigger]')) {
    const liyaofei_btn = document.createElement('button');
    liyaofei_btn.type = 'button';
    liyaofei_btn.className = 'liyaofei_cmd-trigger';
    liyaofei_btn.dataset.cmdTrigger = '1';
    liyaofei_btn.setAttribute('aria-label', '打开快捷指令面板 (Ctrl+K)');
    liyaofei_btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>指令</span><kbd class="liyaofei_kbd">⌘K</kbd>';
    const liyaofei_anchor = liyaofei_shell.querySelector('.liyaofei_ai-header-links, .liyaofei_header-profile, .liyaofei_hub-menu');
    if (liyaofei_anchor) liyaofei_anchor.before(liyaofei_btn);
    else liyaofei_shell.appendChild(liyaofei_btn);
    liyaofei_btn.addEventListener('click', liyaofei_open);
  }

  // Create shadcn Command Palette <dialog>
  const liyaofei_dialog = document.createElement('dialog');
  liyaofei_dialog.className = 'liyaofei_cmd-dialog';
  liyaofei_dialog.setAttribute('aria-label', '全局快捷指令面板');
  liyaofei_dialog.innerHTML = `<div class="liyaofei_cmd-box">
    <div class="liyaofei_cmd-head">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      <input type="search" class="liyaofei_cmd-input" placeholder="搜索场馆、页面、掀顶透视或灯光指令…" autocomplete="off" aria-label="输入指令关键词">
      <kbd class="liyaofei_kbd">ESC</kbd>
    </div>
    <div class="liyaofei_cmd-list" role="listbox"></div>
    <div class="liyaofei_cmd-foot"><span><kbd class="liyaofei_kbd">↑</kbd><kbd class="liyaofei_kbd">↓</kbd> 选择</span><span><kbd class="liyaofei_kbd">↵</kbd> 执行</span><span>跃动校园 v3.0 · 快捷指令舱</span></div>
  </div>`;
  document.body.appendChild(liyaofei_dialog);

  const liyaofei_input = liyaofei_dialog.querySelector('.liyaofei_cmd-input');
  const liyaofei_list = liyaofei_dialog.querySelector('.liyaofei_cmd-list');
  let liyaofei_commands=liyaofei_COMMANDS;
  let liyaofei_filtered=[];
  let liyaofei_request=null;
  let liyaofei_active = 0;

  function liyaofei_renderList() {
    const liyaofei_q = liyaofei_input.value.trim().toLowerCase();
    liyaofei_filtered = liyaofei_commands.filter(liyaofei_c =>
      !liyaofei_q || `${liyaofei_c.group} ${liyaofei_c.title} ${liyaofei_c.sub}`.toLowerCase().includes(liyaofei_q),
    );
    liyaofei_active = Math.max(0, Math.min(liyaofei_active, Math.max(0, liyaofei_filtered.length - 1)));
    if (!liyaofei_filtered.length) {
      liyaofei_list.innerHTML = '<p class="liyaofei_cmd-empty">没有匹配的指令，试试「全屏」「掀顶」「羽毛球」「灯光」。</p>';
      return;
    }
    const liyaofei_groups = new Map();
    liyaofei_filtered.forEach((liyaofei_c, liyaofei_idx) => {
      if (!liyaofei_groups.has(liyaofei_c.group)) liyaofei_groups.set(liyaofei_c.group, []);
      liyaofei_groups.get(liyaofei_c.group).push({ ...liyaofei_c, idx: liyaofei_idx });
    });
    liyaofei_list.innerHTML = [...liyaofei_groups.entries()].map(([liyaofei_g, liyaofei_items]) =>
      `<div class="liyaofei_cmd-group"><p class="liyaofei_cmd-gtitle">${liyaofei_esc(liyaofei_g)}</p>${liyaofei_items.map(liyaofei_it =>
        `<button type="button" class="liyaofei_cmd-item" role="option" data-cmd-idx="${liyaofei_it.idx}" aria-selected="${liyaofei_it.idx === liyaofei_active}">
          <div><strong>${liyaofei_esc(liyaofei_it.title)}</strong><small>${liyaofei_esc(liyaofei_it.sub)}</small></div>
          ${liyaofei_it.kbd ? `<kbd class="liyaofei_kbd">${liyaofei_esc(liyaofei_it.kbd)}</kbd>` : '<span class="liyaofei_cmd-go" aria-hidden="true">↗</span>'}
        </button>`).join('')}</div>`,
    ).join('');
  }

  async function liyaofei_loadCommands() {
    const liyaofei_controller=new AbortController();
    liyaofei_request=liyaofei_controller;
    liyaofei_list.setAttribute('aria-busy','true');
    try {
      let liyaofei_venues;
      if (document.body.dataset.mode==='offline') {
        const liyaofei_response=await fetch('mock/venues.json',{signal:liyaofei_controller.signal});
        liyaofei_venues=(await liyaofei_response.json()).items;
      } else {
        liyaofei_venues=await liyaofei_call('venues',{signal:liyaofei_controller.signal});
      }
      if (!Array.isArray(liyaofei_venues)||liyaofei_controller!==liyaofei_request||!liyaofei_dialog.open) return;
      const liyaofei_names=liyaofei_venues.filter(liyaofei_v=>liyaofei_v?.id && liyaofei_v.name).map(liyaofei_v=>({
        id:'venue-'+liyaofei_v.id,
        group:'运动场馆直达',
        title:liyaofei_v.name,
        sub:[liyaofei_v.category,liyaofei_v.location,liyaofei_v.open?'开放预约':'暂停预约'].filter(Boolean).join(' · '),
        href:'venue-detail.html?'+new URLSearchParams({id:liyaofei_v.id,venueId:liyaofei_v.id})
      }));
      liyaofei_commands=[...liyaofei_COMMANDS,...liyaofei_names];
      liyaofei_renderList();
    } catch {
      if(!liyaofei_controller.signal.aborted && liyaofei_dialog.open) liyaofei_sonner('场馆目录暂时无法读取，可稍后重试。');
    } finally {
      if(liyaofei_controller===liyaofei_request) liyaofei_list.removeAttribute('aria-busy');
    }
  }
  liyaofei_dialog.addEventListener('close',()=>{
    if (liyaofei_dialog.open) return;
    liyaofei_request?.abort();
    liyaofei_request=null;
    liyaofei_list.removeAttribute('aria-busy');
  });

  function liyaofei_open() {
    if (liyaofei_dialog.open) return;
    liyaofei_commands=liyaofei_COMMANDS;
    liyaofei_input.value = '';
    liyaofei_active = 0;
    liyaofei_renderList();
    liyaofei_dialog.showModal();
    void liyaofei_loadCommands();
    requestAnimationFrame(() => liyaofei_input.focus());
  }

  function liyaofei_runActive() {
    const liyaofei_cmd = liyaofei_filtered[liyaofei_active];
    if (!liyaofei_cmd) return;
    liyaofei_dialog.close();
    liyaofei_dispatchCommand(liyaofei_cmd);
  }

  liyaofei_input.addEventListener('input', () => { liyaofei_active = 0; liyaofei_renderList(); });
  liyaofei_input.addEventListener('keydown', liyaofei_ev => {
    // 原生搜索框有内容时会先用 Esc 清空文字。面板约定一次退出，输入法选字时除外。
    if (liyaofei_ev.key === 'Escape' && !liyaofei_ev.isComposing) {
      liyaofei_ev.preventDefault();
      liyaofei_dialog.close();
      return;
    }
    if (liyaofei_ev.key === 'ArrowDown') { liyaofei_ev.preventDefault(); liyaofei_active = (liyaofei_active + 1) % Math.max(1, liyaofei_filtered.length); liyaofei_renderList(); liyaofei_list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }
    else if (liyaofei_ev.key === 'ArrowUp') { liyaofei_ev.preventDefault(); liyaofei_active = (liyaofei_active - 1 + Math.max(1, liyaofei_filtered.length)) % Math.max(1, liyaofei_filtered.length); liyaofei_renderList(); liyaofei_list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }
    else if (liyaofei_ev.key === 'Enter' && !liyaofei_ev.isComposing) { liyaofei_ev.preventDefault(); liyaofei_runActive(); }
  });
  liyaofei_list.addEventListener('click', liyaofei_ev => {
    const liyaofei_btn = liyaofei_ev.target.closest('[data-cmd-idx]');
    if (!liyaofei_btn) return;
    liyaofei_active = Number(liyaofei_btn.dataset.cmdIdx);
    liyaofei_runActive();
  });
  liyaofei_dialog.addEventListener('click', liyaofei_ev => {
    if (liyaofei_ev.target === liyaofei_dialog) liyaofei_dialog.close();
  });

  document.addEventListener('keydown', liyaofei_ev => {
    if ((liyaofei_ev.metaKey || liyaofei_ev.ctrlKey) && liyaofei_ev.key.toLowerCase() === 'k') {
      liyaofei_ev.preventDefault();
      if (liyaofei_dialog.open) liyaofei_dialog.close();
      else liyaofei_open();
    }
  });
}
