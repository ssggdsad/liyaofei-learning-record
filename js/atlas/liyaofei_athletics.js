// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// Campus athletics. Distances are metres, simulation and paint time are seconds.
// The round owns the clock and score limit. Painters read the same flat frame as the HUD.
const liyaofei_limit = (liyaofei_x, liyaofei_min = 0, liyaofei_max = 1) =>
  Math.max(liyaofei_min, Math.min(liyaofei_max, liyaofei_x));
const liyaofei_tau = Math.PI * 2;
const liyaofei_gravity = 16;
const liyaofei_jumpSpeed = 6.25;
const liyaofei_barHeight = .96;
const liyaofei_barHalf = .19;
const liyaofei_greenLow = .66;
const liyaofei_greenHigh = .88;
export const liyaofei_gymBand = Object.freeze({low:liyaofei_greenLow,high:liyaofei_greenHigh});
const liyaofei_centerBand = .38;
const liyaofei_loads = [60, 80, 100, 120, 150];

// The normal caller advances one fixed tick. Subdivide larger direct steps for swept contacts.
function liyaofei_advance(liyaofei_dt, liyaofei_tick) {
  if (!Number.isFinite(liyaofei_dt) || liyaofei_dt <= 0) return;
  const liyaofei_steps = liyaofei_limit(Math.ceil(liyaofei_dt * 60 - 1e-9), 1, 3600);
  const liyaofei_h = liyaofei_dt / liyaofei_steps;
  for (let liyaofei_i = 0; liyaofei_i < liyaofei_steps; liyaofei_i++) liyaofei_tick(liyaofei_h);
}

export function liyaofei_run(liyaofei_random = Math.random, liyaofei_options = {}) {
  const liyaofei_seed = liyaofei_random();
  let liyaofei_hurdles = Object.freeze(Array.from({length: 10}, (liyaofei_unused, liyaofei_i) =>
    Object.freeze({x: 13.72 + 9.14 * liyaofei_i, result: 'waiting', at: -1})));
  let liyaofei_time = 0, liyaofei_distance = 0, liyaofei_speed = 0, liyaofei_height = 0, liyaofei_vy = 0;
  let liyaofei_score = 0, liyaofei_hits = 0, liyaofei_falls = 0, liyaofei_perfects = 0, liyaofei_finishBonus = 0;
  let liyaofei_next = 0, liyaofei_crest = false, liyaofei_boost = 0, liyaofei_stumble = 0;
  let liyaofei_side = '', liyaofei_lastStep = -10, liyaofei_done = false;
  let liyaofei_feedback = '', liyaofei_feedbackUntil = 0, liyaofei_dust = Object.freeze([]);
  function liyaofei_burst(liyaofei_kind) {
    if (liyaofei_options.reducedMotion && liyaofei_kind === 'stride') return;
    liyaofei_dust = Object.freeze([...liyaofei_dust.filter(liyaofei_e => liyaofei_e.at > liyaofei_time - .68),
      Object.freeze({kind: liyaofei_kind, at: liyaofei_time, x: liyaofei_distance})]);
  }
  function liyaofei_resolve(liyaofei_result) {
    const liyaofei_list = [...liyaofei_hurdles];
    liyaofei_list[liyaofei_next] = Object.freeze({...liyaofei_list[liyaofei_next], result: liyaofei_result, at: liyaofei_time});
    liyaofei_hurdles = Object.freeze(liyaofei_list);
    liyaofei_next++;
    liyaofei_crest = false;
    liyaofei_feedbackUntil = liyaofei_time + .78;
    if (liyaofei_result === 'fallen') {
      liyaofei_falls++;
      liyaofei_speed *= .46;
      liyaofei_stumble = .43;
      liyaofei_boost = 0;
      liyaofei_feedback = '撞栏 · 重新换脚加速';
      liyaofei_burst('impact');
      return;
    }
    liyaofei_hits++;
    if (liyaofei_result === 'perfect') {
      liyaofei_perfects++;
      liyaofei_score += 15;
      liyaofei_boost = .82;
      liyaofei_speed = Math.min(10.6, liyaofei_speed + 1.25);
      liyaofei_feedback = 'PERFECT +15 · 冲刺';
      liyaofei_burst('perfect');
    } else {
      liyaofei_score += 8;
      liyaofei_feedback = '跨栏成功 +8';
    }
  }
  function liyaofei_tick(liyaofei_h) {
    if (liyaofei_done) return;
    liyaofei_time += liyaofei_h;
    liyaofei_stumble = Math.max(0, liyaofei_stumble - liyaofei_h);
    liyaofei_boost = Math.max(0, liyaofei_boost - liyaofei_h);
    const liyaofei_drag = liyaofei_time - liyaofei_lastStep > .68 ? 3.15 : .55 + .075 * liyaofei_speed;
    liyaofei_speed = Math.max(0, liyaofei_speed - liyaofei_drag * liyaofei_h);
    const liyaofei_x0 = liyaofei_distance, liyaofei_y0 = liyaofei_height, liyaofei_v0 = liyaofei_vy;
    liyaofei_distance = Math.min(110, liyaofei_x0 + liyaofei_speed * liyaofei_h);
    const liyaofei_feet = liyaofei_t => Math.max(0, liyaofei_y0 + liyaofei_v0 * liyaofei_t - .5 * liyaofei_gravity * liyaofei_t ** 2);
    if (liyaofei_y0 > 0 || liyaofei_v0 > 0) {
      liyaofei_height = liyaofei_feet(liyaofei_h);
      liyaofei_vy = liyaofei_height > 0 ? liyaofei_v0 - liyaofei_gravity * liyaofei_h : 0;
      if (liyaofei_height === 0) liyaofei_burst('land');
    }
    const liyaofei_bar = liyaofei_hurdles[liyaofei_next]?.x;
    if (liyaofei_speed > 0 && liyaofei_distance >= liyaofei_bar - liyaofei_barHalf && liyaofei_x0 <= liyaofei_bar + liyaofei_barHalf) {
      const liyaofei_crossTime = liyaofei_x => liyaofei_limit((liyaofei_x - liyaofei_x0) / liyaofei_speed, 0, liyaofei_h);
      const liyaofei_entry = liyaofei_crossTime(liyaofei_bar - liyaofei_barHalf);
      const liyaofei_exit = liyaofei_crossTime(liyaofei_bar + liyaofei_barHalf);
      // The parabola is concave. Its lower endpoint over the overlap catches toe and trailing-foot clips.
      if (Math.min(liyaofei_feet(liyaofei_entry), liyaofei_feet(liyaofei_exit)) < liyaofei_barHeight) {
        liyaofei_resolve('fallen');
      } else {
        if (liyaofei_x0 <= liyaofei_bar && liyaofei_distance >= liyaofei_bar) {
          liyaofei_crest = Math.abs(liyaofei_v0 - liyaofei_gravity * liyaofei_crossTime(liyaofei_bar)) <= 1.48;
        }
        if (liyaofei_distance >= liyaofei_bar + liyaofei_barHalf) liyaofei_resolve(liyaofei_crest ? 'perfect' : 'clear');
      }
    }
    if (liyaofei_distance >= 110) {
      liyaofei_done = true;
      liyaofei_finishBonus = 12;
      liyaofei_score += liyaofei_finishBonus;
      liyaofei_feedback = '冲线 +12';
    }
  }
  function liyaofei_act(liyaofei_action) {
    if (liyaofei_done || liyaofei_stumble > 0) return;
    if (liyaofei_action === 'jump') {
      if (!liyaofei_height && !liyaofei_vy && liyaofei_speed >= 1.4) {
        liyaofei_vy = liyaofei_jumpSpeed;
        liyaofei_burst('land');
      }
      return;
    }
    if (!['left', 'right'].includes(liyaofei_action) || liyaofei_side === liyaofei_action) return;
    if (liyaofei_height || liyaofei_vy) return;
    const liyaofei_gap = liyaofei_time - liyaofei_lastStep;
    if (liyaofei_gap < .115) return;
    const liyaofei_impulse = liyaofei_side ? 1.1 + .60 * liyaofei_limit(1 - Math.abs(liyaofei_gap - .30) / .30) : 2.05;
    const liyaofei_max = liyaofei_boost > 0 ? 10.6 : (liyaofei_next === 10 ? 9.75 : 8.9);
    liyaofei_speed = Math.max(liyaofei_speed, Math.min(liyaofei_max, liyaofei_speed + liyaofei_impulse));
    liyaofei_lastStep = liyaofei_time;
    liyaofei_side = liyaofei_action;
    if (!liyaofei_height && !liyaofei_vy) liyaofei_burst('stride');
  }
  function liyaofei_snapshot() {
    const liyaofei_bar = liyaofei_hurdles[liyaofei_next]?.x ?? null;
    const liyaofei_gap = liyaofei_bar === null ? Infinity : liyaofei_bar - liyaofei_distance;
    const liyaofei_target = liyaofei_speed * (liyaofei_jumpSpeed / liyaofei_gravity);
    const liyaofei_ready = !liyaofei_height && !liyaofei_vy && !liyaofei_stumble && liyaofei_speed >= 1.4
      && Math.abs(liyaofei_gap - liyaofei_target) <= Math.max(.16, liyaofei_speed * .054);
    let liyaofei_cue = liyaofei_next === 10 ? '最后直道 · A / D 冲刺' : 'A / D 交替跑，金线处起跳';
    if (liyaofei_feedbackUntil > liyaofei_time || liyaofei_done) liyaofei_cue = liyaofei_feedback;
    if (liyaofei_ready) liyaofei_cue = '起跳！W / 空格';
    return {score: liyaofei_score, hits: liyaofei_hits, cue: liyaofei_cue, charge: liyaofei_limit(liyaofei_speed / 10.6),
      done: liyaofei_done, ready: liyaofei_ready, distance: liyaofei_distance, speed: liyaofei_speed, height: liyaofei_height,
      nextHurdle: liyaofei_bar, takeoffDistance: liyaofei_target, hurdles: liyaofei_hurdles, perfects: liyaofei_perfects,
      falls: liyaofei_falls, finishBonus: liyaofei_finishBonus, attempts: liyaofei_next, side: liyaofei_side,
      stepAge: (liyaofei_time - liyaofei_lastStep) * 1000, liyaofei_time, liyaofei_vy,
      liyaofei_boost, liyaofei_stumble, liyaofei_dust, liyaofei_seed};
  }
  return {step: liyaofei_dt => liyaofei_advance(liyaofei_dt, liyaofei_tick), act: liyaofei_act, get state() { return liyaofei_snapshot(); }};
}

export function liyaofei_gym(liyaofei_random = Math.random, liyaofei_options = {}) {
  const liyaofei_seed = liyaofei_random();
  const liyaofei_reduced = Boolean(liyaofei_options.reducedMotion);
  let liyaofei_phase = 'ready', liyaofei_time = 0, liyaofei_age = 0, liyaofei_depth = 0, liyaofei_rise = 0;
  let liyaofei_balance = 0, liyaofei_sway = 0, liyaofei_left = false, liyaofei_right = false;
  let liyaofei_hits = 0, liyaofei_score = 0, liyaofei_fails = 0, liyaofei_attempts = 0, liyaofei_weight = 60;
  let liyaofei_wave = 0, liyaofei_feedback = '', liyaofei_lastGain = 0, liyaofei_holdAge = 0;
  const liyaofei_green = () => liyaofei_phase === 'descending' && liyaofei_depth >= liyaofei_greenLow
    && liyaofei_depth <= liyaofei_greenHigh && Math.abs(liyaofei_balance) <= liyaofei_centerBand;
  function liyaofei_start() {
    liyaofei_phase = 'descending';
    liyaofei_age = 0;
    liyaofei_holdAge = 0;
    liyaofei_attempts++;
    liyaofei_wave = liyaofei_random() * liyaofei_tau;
    liyaofei_feedback = '';
  }
  function liyaofei_fail(liyaofei_text) {
    liyaofei_fails++;
    liyaofei_phase = 'recovery';
    liyaofei_age = 0;
    liyaofei_lastGain = 0;
    liyaofei_feedback = liyaofei_text;
  }
  function liyaofei_act(liyaofei_action) {
    if (liyaofei_action === 'left') liyaofei_left = true;
    if (liyaofei_action === 'right') liyaofei_right = true;
    if (liyaofei_action === 'left-up') liyaofei_left = false;
    if (liyaofei_action === 'right-up') liyaofei_right = false;
    if (liyaofei_action === 'cancel') {
      liyaofei_left = liyaofei_right = false;
      if (liyaofei_phase === 'descending' || liyaofei_phase === 'lifting') liyaofei_fail('杠铃归架 · 再试一次');
      return;
    }
    if (liyaofei_action === 'down' && liyaofei_phase === 'ready') liyaofei_start();
    if (liyaofei_action !== 'up' || liyaofei_phase !== 'descending') return;
    if (!liyaofei_green()) {
      liyaofei_fail(Math.abs(liyaofei_balance) > liyaofei_centerBand ? '重心偏移 · 向反侧调节' :
        liyaofei_depth < liyaofei_greenLow ? '下蹲不足 · 等待绿区' : '错过爆发区 · 重新就位');
      return;
    }
    liyaofei_rise = 2.10 - .035 * Math.min(liyaofei_hits, 7) - .32 * Math.abs(liyaofei_balance);
    liyaofei_phase = 'lifting';
    liyaofei_age = 0;
  }
  function liyaofei_tick(liyaofei_h) {
    liyaofei_time += liyaofei_h;
    liyaofei_age += liyaofei_h;
    if (liyaofei_phase === 'ready') {
      if (liyaofei_options.autoSquat !== false && liyaofei_age >= 1.75) liyaofei_start();
      return;
    }
    if (liyaofei_phase === 'recovery') {
      liyaofei_depth = Math.max(0, liyaofei_depth - 2.4 * liyaofei_h);
      liyaofei_balance *= Math.exp(-6 * liyaofei_h);
      if (liyaofei_age >= .68) {
        liyaofei_phase = 'ready';
        liyaofei_age = liyaofei_depth = liyaofei_balance = liyaofei_sway = 0;
      }
      return;
    }
    const liyaofei_tier = Math.min(7, liyaofei_hits);
    liyaofei_wave += (2.8 + .27 * liyaofei_tier) * liyaofei_h;
    const liyaofei_pull = (Math.sin(liyaofei_wave) + .28 * Math.sin(2 * liyaofei_wave + .4))
      * (1.02 + .22 * liyaofei_tier) * (.64 + .55 * liyaofei_depth);
    const liyaofei_drive = Number(liyaofei_right) - Number(liyaofei_left);
    liyaofei_sway += (liyaofei_pull + 3.8 * liyaofei_drive - 2.25 * liyaofei_sway - .80 * liyaofei_balance) * liyaofei_h;
    liyaofei_balance = liyaofei_limit(liyaofei_balance + liyaofei_sway * liyaofei_h, -1, 1);
    if (Math.abs(liyaofei_balance) >= .90) {
      liyaofei_fail('重心失稳 · 杠铃落到保护架');
      return;
    }
    if (liyaofei_phase === 'descending') {
      liyaofei_depth = Math.min(1, liyaofei_depth + (.62 + .019 * liyaofei_tier) * liyaofei_h);
      if (liyaofei_depth === 1) liyaofei_holdAge += liyaofei_h;
      if (liyaofei_holdAge >= .38) liyaofei_fail('停留过久 · 重新挂杠');
      return;
    }
    liyaofei_rise -= (.65 + .11 * liyaofei_tier + .7 * Math.abs(liyaofei_balance)) * liyaofei_h;
    liyaofei_depth = Math.max(0, liyaofei_depth - liyaofei_rise * liyaofei_h);
    if (liyaofei_rise <= 0 || (liyaofei_depth === 0 && Math.abs(liyaofei_balance) > .56)) {
      liyaofei_fail('顶起失稳 · 下次保持居中');
    } else if (liyaofei_depth === 0) {
      liyaofei_hits++;
      liyaofei_lastGain = 10 + 2 * Math.min(liyaofei_hits - 1, 7);
      liyaofei_score += liyaofei_lastGain;
      liyaofei_weight = liyaofei_loads[liyaofei_hits] ?? 150 + 20 * (liyaofei_hits - 4);
      liyaofei_feedback = '完整起身 +' + liyaofei_lastGain + ' · 挂片 ' + liyaofei_weight + ' kg';
      liyaofei_phase = 'recovery';
      liyaofei_age = 0;
    }
  }
  function liyaofei_snapshot() {
    let liyaofei_cue = '↓ 下蹲 · A / D 调重心';
    if (liyaofei_phase === 'recovery') liyaofei_cue = liyaofei_feedback;
    if (liyaofei_phase === 'lifting') liyaofei_cue = '正在顶起 · 保持居中';
    if (liyaofei_phase === 'descending') {
      liyaofei_cue = liyaofei_green() ? '爆发！空格 / ↑' : '蓄力中 · 等待绿区';
      if (Math.abs(liyaofei_balance) > liyaofei_centerBand) liyaofei_cue = liyaofei_balance > 0 ? '重心偏右 · 按 A 向左' : '重心偏左 · 按 D 向右';
    }
    return {score: liyaofei_score, hits: liyaofei_hits, cue: liyaofei_cue, charge: liyaofei_limit(liyaofei_depth),
      done: false, ready: liyaofei_green(), charging: liyaofei_phase === 'descending', phase: liyaofei_phase,
      weight: liyaofei_weight, balance: liyaofei_balance, attempts: liyaofei_attempts, fails: liyaofei_fails,
      liyaofei_time, liyaofei_age, liyaofei_sway, liyaofei_wave, liyaofei_lastGain, liyaofei_seed, liyaofei_reduced};
  }
  return {step: liyaofei_dt => liyaofei_advance(liyaofei_dt, liyaofei_tick), act: liyaofei_act, get state() { return liyaofei_snapshot(); }};
}

const liyaofei_font = '"Arial", "Microsoft YaHei UI", sans-serif';
const liyaofei_cache = new WeakMap();
function liyaofei_vertical(liyaofei_c, liyaofei_top, liyaofei_bottom, ...liyaofei_colors) {
  const liyaofei_g = liyaofei_c.createLinearGradient(0, liyaofei_top, 0, liyaofei_bottom);
  liyaofei_colors.forEach((liyaofei_color, liyaofei_i) => liyaofei_g.addColorStop(liyaofei_i / (liyaofei_colors.length - 1), liyaofei_color));
  return liyaofei_g;
}
function liyaofei_path(liyaofei_c, liyaofei_points, liyaofei_color, liyaofei_width = 0) {
  liyaofei_c.beginPath();
  liyaofei_c.moveTo(...liyaofei_points[0]);
  for (let liyaofei_i = 1; liyaofei_i < liyaofei_points.length; liyaofei_i++) liyaofei_c.lineTo(...liyaofei_points[liyaofei_i]);
  if (liyaofei_width) {
    liyaofei_c.strokeStyle = liyaofei_color; liyaofei_c.lineWidth = liyaofei_width; liyaofei_c.stroke();
  } else {
    liyaofei_c.closePath(); liyaofei_c.fillStyle = liyaofei_color; liyaofei_c.fill();
  }
}
function liyaofei_oval(liyaofei_c, liyaofei_x, liyaofei_y, liyaofei_rx, liyaofei_ry, liyaofei_color) {
  liyaofei_c.beginPath(); liyaofei_c.ellipse(liyaofei_x, liyaofei_y, liyaofei_rx, liyaofei_ry, 0, 0, liyaofei_tau);
  liyaofei_c.fillStyle = liyaofei_color; liyaofei_c.fill();
}
function liyaofei_text(liyaofei_c, liyaofei_value, liyaofei_x, liyaofei_y, liyaofei_size, liyaofei_color, liyaofei_align = 'left', liyaofei_weight = 600) {
  liyaofei_c.font = liyaofei_weight + ' ' + liyaofei_size + 'px ' + liyaofei_font;
  liyaofei_c.textBaseline = 'alphabetic'; liyaofei_c.textAlign = liyaofei_align; liyaofei_c.fillStyle = liyaofei_color;
  liyaofei_c.fillText(String(liyaofei_value), liyaofei_x, liyaofei_y);
}
function liyaofei_staticArt(liyaofei_c, liyaofei_key, liyaofei_draw) {
  if (typeof OffscreenCanvas === 'undefined') { liyaofei_draw(liyaofei_c); return; }
  let liyaofei_art = liyaofei_cache.get(liyaofei_c);
  if (!liyaofei_art) { liyaofei_art = {}; liyaofei_cache.set(liyaofei_c, liyaofei_art); }
  if (!liyaofei_art[liyaofei_key]) {
    const liyaofei_canvas = new OffscreenCanvas(960, 540);
    const liyaofei_layer = liyaofei_canvas.getContext('2d');
    if (!liyaofei_layer) { liyaofei_draw(liyaofei_c); return; }
    liyaofei_draw(liyaofei_layer);
    liyaofei_art[liyaofei_key] = liyaofei_canvas;
  }
  liyaofei_c.drawImage(liyaofei_art[liyaofei_key], 0, 0);
}
function liyaofei_leg(liyaofei_hip, liyaofei_ankle, liyaofei_upper, liyaofei_lower, liyaofei_side) {
  const liyaofei_dx = liyaofei_ankle[0] - liyaofei_hip[0], liyaofei_dy = liyaofei_ankle[1] - liyaofei_hip[1];
  const liyaofei_len = Math.hypot(liyaofei_dx, liyaofei_dy) || 1;
  const liyaofei_d = liyaofei_limit(liyaofei_len, Math.abs(liyaofei_upper - liyaofei_lower) + .001, liyaofei_upper + liyaofei_lower);
  const liyaofei_ax = (liyaofei_d ** 2 + liyaofei_upper ** 2 - liyaofei_lower ** 2) / (2 * liyaofei_d);
  const liyaofei_ay = liyaofei_side * Math.sqrt(Math.max(0, liyaofei_upper ** 2 - liyaofei_ax ** 2));
  return [liyaofei_hip[0] + (liyaofei_dx * liyaofei_ax + liyaofei_dy * liyaofei_ay) / liyaofei_len,
          liyaofei_hip[1] + (liyaofei_dy * liyaofei_ax - liyaofei_dx * liyaofei_ay) / liyaofei_len];
}
function liyaofei_stadium(liyaofei_c) {
  liyaofei_c.fillStyle = liyaofei_vertical(liyaofei_c, 0, 287, '#182238', '#76616a', '#edaa74');
  liyaofei_c.fillRect(0, 0, 960, 540);
  const liyaofei_sun = liyaofei_c.createRadialGradient(784, 174, 3, 784, 174, 105);
  liyaofei_sun.addColorStop(0, '#ffebbc'); liyaofei_sun.addColorStop(.27, '#ffd69a'); liyaofei_sun.addColorStop(.29, '#f8bd7263'); liyaofei_sun.addColorStop(1, '#fdba6a00');
  liyaofei_c.fillStyle = liyaofei_sun; liyaofei_c.fillRect(660, 57, 250, 230);
  for (let liyaofei_i = 0; liyaofei_i < 31; liyaofei_i++) {
    const liyaofei_x = liyaofei_i * 33 - 6, liyaofei_y = 213 - ((liyaofei_i * 37) % 44);
    liyaofei_c.fillStyle = liyaofei_i % 3 ? '#575564' : '#68606a';
    liyaofei_c.fillRect(liyaofei_x, liyaofei_y, 25, 242 - liyaofei_y);
    if (liyaofei_i % 3 === 0) { liyaofei_c.fillStyle = '#bc927c'; liyaofei_c.fillRect(liyaofei_x + 5, liyaofei_y + 6, 12, 2); }
  }
  liyaofei_path(liyaofei_c, [[0,225],[120,212],[205,223],[288,201],[377,218],[510,211],[615,226],[705,212],[822,218],[960,204],[960,280],[0,280]], '#444b50');
}
const liyaofei_laneY = [284, 300, 317, 337, 361, 390, 425, 470, 540];
const liyaofei_runnerX = 251, liyaofei_groundY = 409, liyaofei_metreX = 46, liyaofei_metreY = 56;
function liyaofei_trackArt(liyaofei_c, liyaofei_s) {
  liyaofei_staticArt(liyaofei_c, 'stadium', liyaofei_stadium);
  const liyaofei_shift = liyaofei_s.distance * 6.6;
  liyaofei_c.fillStyle = '#303741'; liyaofei_c.fillRect(0, 225, 960, 59);
  for (let liyaofei_x = -(liyaofei_shift % 214) - 214; liyaofei_x < 970; liyaofei_x += 214) {
    liyaofei_path(liyaofei_c, [[liyaofei_x,222],[liyaofei_x+36,192],[liyaofei_x+98,207],[liyaofei_x+177,188],[liyaofei_x+214,213],[liyaofei_x+214,219]], '#343c47');
    liyaofei_path(liyaofei_c, [[liyaofei_x,222],[liyaofei_x+36,192],[liyaofei_x+98,207],[liyaofei_x+177,188],[liyaofei_x+214,213]], '#e8bc84', 2.1);
    liyaofei_path(liyaofei_c, [[liyaofei_x+32,241],[liyaofei_x+39,167]], '#d0c1a6', 3.2);
    liyaofei_path(liyaofei_c, [[liyaofei_x+5,218],[liyaofei_x+39,167],[liyaofei_x+98,206]], '#bca58b', 1.2);
    for (let liyaofei_row = 0; liyaofei_row < 3; liyaofei_row++) {
      const liyaofei_y = 236 + liyaofei_row * 10;
      liyaofei_c.fillStyle = '#897465'; liyaofei_c.fillRect(liyaofei_x, liyaofei_y + 4, 214, 1);
      for (let liyaofei_j = 0; liyaofei_j < 13; liyaofei_j++) {
        liyaofei_c.fillStyle = (liyaofei_j + liyaofei_row) % 4 ? '#856752' : '#c39a6d';
        liyaofei_c.fillRect(liyaofei_x + 5 + liyaofei_j * 16, liyaofei_y, 10, 3);
      }
    }
  }
  liyaofei_c.fillStyle = '#567058'; liyaofei_c.fillRect(0,270,960,14);
  for (let liyaofei_i = 0; liyaofei_i < 8; liyaofei_i++) {
    const liyaofei_y = liyaofei_laneY[liyaofei_i];
    liyaofei_c.fillStyle = ['#995545','#ab5b47','#a55141','#b35b45','#a8503c','#c66849','#a34c3d','#a95243'][liyaofei_i];
    liyaofei_c.fillRect(0, liyaofei_y, 960, liyaofei_laneY[liyaofei_i + 1] - liyaofei_y);
    liyaofei_c.fillStyle = '#efd4b5'; liyaofei_c.fillRect(0, liyaofei_y, 960, liyaofei_i < 3 ? 1 : 2);
  }
  const liyaofei_start = Math.max(0, Math.floor((liyaofei_s.distance - 8) / 5) * 5);
  for (let liyaofei_m = liyaofei_start; liyaofei_m <= Math.min(110, liyaofei_s.distance + 19); liyaofei_m += 5) {
    const liyaofei_x = liyaofei_runnerX + (liyaofei_m - liyaofei_s.distance) * liyaofei_metreX;
    liyaofei_path(liyaofei_c, [[liyaofei_x + 19,390],[liyaofei_x+10,395]], '#f3d9b4', 2);
    if (liyaofei_m % 10 === 0) liyaofei_text(liyaofei_c, liyaofei_m+' m', liyaofei_x+14, 384, 15, '#ffe6c8', 'center');
    if (liyaofei_m === 0 || liyaofei_m === 110) {
      liyaofei_path(liyaofei_c, [[liyaofei_x+65,284],[liyaofei_x-62,540]], '#fff0d6', liyaofei_m === 110 ? 7 : 4);
    }
  }
  if (liyaofei_s.nextHurdle !== null && liyaofei_s.speed > 1.4) {
    const liyaofei_x = liyaofei_runnerX + (liyaofei_s.nextHurdle - liyaofei_s.takeoffDistance - liyaofei_s.distance) * liyaofei_metreX;
    const liyaofei_w = Math.max(10, liyaofei_s.speed * .108 * liyaofei_metreX);
    liyaofei_path(liyaofei_c, [[liyaofei_x-liyaofei_w/2+8,392],[liyaofei_x+liyaofei_w/2+8,392],
      [liyaofei_x+liyaofei_w/2-8,424],[liyaofei_x-liyaofei_w/2-8,424]], liyaofei_s.ready ? '#fee7a2b8' : '#f0ca747a');
    liyaofei_path(liyaofei_c, [[liyaofei_x+8,392],[liyaofei_x-8,424]], '#ffe4a0', 2);
  }
}
function liyaofei_hurdleArt(liyaofei_c, liyaofei_bar, liyaofei_s) {
  const liyaofei_x = liyaofei_runnerX + (liyaofei_bar.x - liyaofei_s.distance) * liyaofei_metreX;
  if (liyaofei_x < -65 || liyaofei_x > 1015) return;
  liyaofei_c.save(); liyaofei_c.translate(liyaofei_x, liyaofei_groundY);
  liyaofei_path(liyaofei_c, [[-17,6],[4,6],[24,-5]], '#4c3d40', 5);
  if (liyaofei_bar.result === 'fallen') {
    const liyaofei_t = liyaofei_limit((liyaofei_s.liyaofei_time - liyaofei_bar.at) / .33);
    liyaofei_c.rotate(1.44 * (1 - (1-liyaofei_t)**2) + .08 * Math.sin(liyaofei_t * Math.PI * 2));
  }
  const liyaofei_h = liyaofei_barHeight * liyaofei_metreY;
  liyaofei_path(liyaofei_c, [[17,-5],[17,-liyaofei_h-7]], '#716868', 3.6);
  liyaofei_path(liyaofei_c, [[-5,4],[-5,-liyaofei_h+3]], '#e2d7bf', 4.5);
  liyaofei_path(liyaofei_c, [[-9,-liyaofei_h+4],[21,-liyaofei_h-8]], '#fff0d8', 7);
  for (let liyaofei_i=0;liyaofei_i<3;liyaofei_i++) liyaofei_path(liyaofei_c,
    [[-7+liyaofei_i*10,-liyaofei_h+3-liyaofei_i*4],[-3+liyaofei_i*10,-liyaofei_h+1.4-liyaofei_i*4]], '#ba392e', 6);
  liyaofei_c.restore();
}
function liyaofei_runnerArt(liyaofei_c, liyaofei_s) {
  const liyaofei_air = liyaofei_s.height > .015;
  const liyaofei_phase = liyaofei_s.distance * 1.95;
  liyaofei_oval(liyaofei_c, liyaofei_runnerX, liyaofei_groundY+3, 25 - liyaofei_s.height*5, 4, '#392a3477');
  liyaofei_c.save();
  liyaofei_c.translate(liyaofei_runnerX, liyaofei_groundY - liyaofei_s.height * liyaofei_metreY);
  if (liyaofei_s.liyaofei_boost > 0) {
    liyaofei_c.globalAlpha = liyaofei_s.liyaofei_boost / .82 * .7;
    for (let liyaofei_i = 0; liyaofei_i < 3; liyaofei_i++) {
      const liyaofei_y = -64 + liyaofei_i * 11;
      liyaofei_path(liyaofei_c, [[-60 + liyaofei_i * 7, liyaofei_y + 2], [-20, liyaofei_y]], '#ffe1a0', 2);
    }
    liyaofei_c.globalAlpha = 1;
  }
  const liyaofei_bob = liyaofei_air ? 0 : Math.abs(Math.sin(liyaofei_phase)) * 3;
  const liyaofei_trip = liyaofei_s.liyaofei_stumble / .43;
  const liyaofei_hip = [0, -40 - liyaofei_bob + 6 * liyaofei_trip];
  const liyaofei_shoulder = [9 + 13 * liyaofei_trip, liyaofei_hip[1] - 31 + 5 * liyaofei_trip];
  const liyaofei_head = [liyaofei_shoulder[0]+3, liyaofei_shoulder[1]-12];
  const liyaofei_tuck = liyaofei_limit(1 - Math.abs(liyaofei_s.liyaofei_vy) / liyaofei_jumpSpeed);
  for (const liyaofei_side of [-1, 1]) {
    const liyaofei_stride = Math.sin(liyaofei_phase) * liyaofei_side;
    const liyaofei_foot = liyaofei_air ? (liyaofei_side === 1 ? [19+12*liyaofei_tuck,-3-5*liyaofei_tuck] : [-18-7*liyaofei_tuck,-9-13*liyaofei_tuck]) :
      [liyaofei_s.speed < .2 ? liyaofei_side*8 : 23*liyaofei_stride,
       -3 - (liyaofei_s.speed < .2 ? 0 : Math.max(0,-Math.cos(liyaofei_phase)*liyaofei_side)*16)];
    const liyaofei_k = liyaofei_leg(liyaofei_hip,liyaofei_foot,25,26,1);
    const liyaofei_ink = liyaofei_side === 1 ? '#22252e' : '#5f5053';
    liyaofei_path(liyaofei_c, [liyaofei_hip,liyaofei_k,liyaofei_foot], liyaofei_ink, liyaofei_side === 1 ? 9 : 7);
    liyaofei_path(liyaofei_c, [liyaofei_foot,[liyaofei_foot[0]+9,liyaofei_foot[1]+1]], liyaofei_side === 1 ? '#f9d384' : '#b69778', 5);
    const liyaofei_swing = liyaofei_air ? liyaofei_side * .88 : -liyaofei_stride;
    const liyaofei_elbow = [liyaofei_shoulder[0]+12*liyaofei_swing-4,liyaofei_shoulder[1]+17];
    liyaofei_path(liyaofei_c, [liyaofei_shoulder,liyaofei_elbow,[liyaofei_elbow[0]+12,liyaofei_elbow[1]-7-8*liyaofei_swing]], liyaofei_ink, 6);
  }
  liyaofei_path(liyaofei_c, [liyaofei_hip,liyaofei_shoulder], '#b1916b', 17);
  liyaofei_path(liyaofei_c, [liyaofei_hip,liyaofei_shoulder], '#202731', 14);
  liyaofei_path(liyaofei_c, [[liyaofei_hip[0]+4,liyaofei_hip[1]-4],[liyaofei_shoulder[0]+4,liyaofei_shoulder[1]+5]], '#d9ae6d', 3);
  liyaofei_oval(liyaofei_c, ...liyaofei_head, 10.5, 11.5, '#cdab79');
  liyaofei_oval(liyaofei_c, ...liyaofei_head, 9, 10, '#232733');
  liyaofei_path(liyaofei_c, [[liyaofei_head[0]+8,liyaofei_head[1]-2],[liyaofei_head[0]-7,liyaofei_head[1]-5],[liyaofei_head[0]-19,liyaofei_head[1]-1]], '#ffd788', 3.5);
  liyaofei_c.restore();
}
function liyaofei_kickDust(liyaofei_c, liyaofei_s) {
  for (const liyaofei_e of liyaofei_s.liyaofei_dust) {
    const liyaofei_age = liyaofei_s.liyaofei_time - liyaofei_e.at;
    if (liyaofei_age < 0 || liyaofei_age > .62) continue;
    const liyaofei_big = liyaofei_e.kind === 'impact' || liyaofei_e.kind === 'perfect';
    const liyaofei_x = liyaofei_runnerX + (liyaofei_e.x - liyaofei_s.distance) * liyaofei_metreX;
    liyaofei_c.globalAlpha = (1 - liyaofei_age/.62) * .83;
    for (let liyaofei_i=0;liyaofei_i<(liyaofei_big?11:5);liyaofei_i++) {
      const liyaofei_f = (liyaofei_i * .618 + liyaofei_s.liyaofei_seed) % 1;
      const liyaofei_px = liyaofei_x - 7 - (19 + liyaofei_f * 65)*liyaofei_age;
      const liyaofei_py = liyaofei_groundY - (27 + liyaofei_f * (liyaofei_big?98:48))*liyaofei_age + 102*liyaofei_age**2;
      liyaofei_oval(liyaofei_c,liyaofei_px,liyaofei_py,1.4+liyaofei_f*2,1+liyaofei_f,liyaofei_e.kind==='perfect'?'#ffe297':'#eac6ac');
    }
  }
  liyaofei_c.globalAlpha = 1;
}
function liyaofei_caption(liyaofei_c, liyaofei_s, liyaofei_color) {
  liyaofei_c.fillStyle = liyaofei_vertical(liyaofei_c, 458, 540, '#11141b00', '#11141bdc');
  liyaofei_c.fillRect(0,458,960,82);
  liyaofei_text(liyaofei_c,liyaofei_s.cue,30,516,24,liyaofei_color);
  liyaofei_text(liyaofei_c,liyaofei_s.score+' 分',930,516,24,'#fff1ce','right');
}
export function liyaofei_paintRun(liyaofei_c, liyaofei_s, liyaofei_time) {
  liyaofei_c.save();
  liyaofei_c.lineJoin = liyaofei_c.lineCap = 'round';
  liyaofei_trackArt(liyaofei_c, liyaofei_s);
  for (const liyaofei_bar of liyaofei_s.hurdles) liyaofei_hurdleArt(liyaofei_c, liyaofei_bar, liyaofei_s);
  liyaofei_kickDust(liyaofei_c, liyaofei_s);
  liyaofei_runnerArt(liyaofei_c, liyaofei_s);
  liyaofei_c.fillStyle = liyaofei_vertical(liyaofei_c,0,105,'#111a2bed','#17203600');
  liyaofei_c.fillRect(0,0,960,105);
  liyaofei_text(liyaofei_c,liyaofei_s.distance.toFixed(1)+' / 110 m',29,96,18,'#e6d0b4');
  liyaofei_text(liyaofei_c,liyaofei_s.speed.toFixed(1)+' m/s',930,51,33,'#ffe2a3','right');
  liyaofei_text(liyaofei_c,'已过 '+liyaofei_s.hits+' / 10 栏',929,76,16,'#ebd9c0','right');
  for (let liyaofei_i=0;liyaofei_i<liyaofei_s.hurdles.length;liyaofei_i++) {
    const liyaofei_bar=liyaofei_s.hurdles[liyaofei_i];
    liyaofei_c.fillStyle = liyaofei_bar.result==='fallen'?'#ed866e':liyaofei_bar.result==='waiting'?'#827979':'#f4cf89';
    liyaofei_c.fillRect(350+liyaofei_i*26,45,19,5);
  }
  if (liyaofei_s.ready) {
    const liyaofei_pulse=.5+.5*Math.cos((liyaofei_time||0)*12);
    liyaofei_c.globalAlpha=.78+.22*liyaofei_pulse;
    liyaofei_text(liyaofei_c,'起跳',liyaofei_runnerX,liyaofei_groundY-108,23,'#fff2ae','center');liyaofei_c.globalAlpha=1;
  }
  liyaofei_caption(liyaofei_c,liyaofei_s,liyaofei_s.liyaofei_stumble?'#ffb9a0':'#ffdda0');
  liyaofei_c.restore();
}

function liyaofei_weightRoom(liyaofei_c) {
  liyaofei_c.fillStyle = liyaofei_vertical(liyaofei_c,0,540,'#252426','#343437','#3a3632');
  liyaofei_c.fillRect(0,0,960,540);
  // Walnut ribs, a continuous mirror, skylights and an open training platform.
  for (let liyaofei_i=0;liyaofei_i<19;liyaofei_i++) {
    const liyaofei_x=liyaofei_i*11;
    liyaofei_c.fillStyle=liyaofei_i%3?'#514031':'#69513b';liyaofei_c.fillRect(liyaofei_x,110,6,244);
    liyaofei_c.fillStyle='#8e71523b';liyaofei_c.fillRect(liyaofei_x,110,1.4,244);
  }
  const liyaofei_mirror=liyaofei_vertical(liyaofei_c,110,360,'#675c4e','#3e4141','#817363');
  liyaofei_c.fillStyle=liyaofei_mirror;liyaofei_c.fillRect(214,109,538,247);
  liyaofei_c.save();liyaofei_c.beginPath();liyaofei_c.rect(214,109,538,247);liyaofei_c.clip();
  for(let liyaofei_i=0;liyaofei_i<6;liyaofei_i++){
    const liyaofei_x=liyaofei_i*117+159;
    liyaofei_path(liyaofei_c,[[liyaofei_x,108],[liyaofei_x+49,108],[liyaofei_x-38,357],[liyaofei_x-61,357]],'#cbb8951a');
    liyaofei_c.fillStyle='#35373a';liyaofei_c.fillRect(liyaofei_x+54,109,3,247);
  }
  liyaofei_path(liyaofei_c,[[210,233],[753,211]],'#baa78677',6);
  liyaofei_path(liyaofei_c,[[210,240],[753,218]],'#30323588',5);
  for (let liyaofei_j=0;liyaofei_j<9;liyaofei_j++) {
    const liyaofei_x=224+liyaofei_j*61;
    liyaofei_path(liyaofei_c,[[liyaofei_x,239-liyaofei_j*2.3],[liyaofei_x,211-liyaofei_j*2.3]],'#d6b78966',2);
  }
  liyaofei_c.restore();
  liyaofei_c.fillStyle='#333337';liyaofei_c.fillRect(765,103,195,254);
  for(let liyaofei_i=0;liyaofei_i<4;liyaofei_i++){
    liyaofei_c.fillStyle=liyaofei_vertical(liyaofei_c,109,352,'#a5a899','#737c77','#505a59');
    liyaofei_c.fillRect(772+liyaofei_i*52,110,45,240);
  }
  liyaofei_path(liyaofei_c,[[0,98],[215,104],[754,104],[960,80]],'#c29c69',3);
  liyaofei_path(liyaofei_c,[[0,103],[215,109],[754,109],[960,85]],'#f8d49a',2);
  liyaofei_c.fillStyle=liyaofei_vertical(liyaofei_c,352,540,'#4c4339','#292b2d','#1d2024');
  liyaofei_c.fillRect(0,357,960,183);
  for(let liyaofei_i=-1;liyaofei_i<=7;liyaofei_i++) {
    liyaofei_path(liyaofei_c,[[222+liyaofei_i*76,358],[liyaofei_i*162-15,540]],'#a894701e',2);
  }
  liyaofei_path(liyaofei_c,[[202,458],[747,458],[700,378],[257,378]],'#171c20');
  liyaofei_path(liyaofei_c,[[211,451],[736,451],[694,384],[262,384]],'#3b3c3b');
  liyaofei_path(liyaofei_c,[[224,443],[721,443]],'#a1835266',2);
  // Reflected free weights remain subordinate to the playable athlete.
  for (let liyaofei_row=0;liyaofei_row<2;liyaofei_row++){
    const liyaofei_y=294+liyaofei_row*28;
    liyaofei_path(liyaofei_c,[[20,liyaofei_y+7],[178,liyaofei_y+7]],'#846e50',4);
    for(let liyaofei_i=0;liyaofei_i<5;liyaofei_i++){
      const liyaofei_x=32+liyaofei_i*30;
      liyaofei_path(liyaofei_c,[[liyaofei_x,liyaofei_y],[liyaofei_x+13,liyaofei_y]],'#a49e91',3);
      liyaofei_c.fillStyle='#24282c';liyaofei_c.fillRect(liyaofei_x-3,liyaofei_y-6,6,12);liyaofei_c.fillRect(liyaofei_x+10,liyaofei_y-6,6,12);
    }
  }
  for(const liyaofei_x of [307,649]){
    liyaofei_path(liyaofei_c,[[liyaofei_x-26,406],[liyaofei_x+19,406],[liyaofei_x+11,399],[liyaofei_x-20,399]],'#161b20');
    liyaofei_c.fillStyle='#262a2e';liyaofei_c.fillRect(liyaofei_x-7,153,14,250);
    liyaofei_c.fillStyle='#b39a72';liyaofei_c.fillRect(liyaofei_x+4,153,2,243);
    for(let liyaofei_y=176;liyaofei_y<364;liyaofei_y+=16){liyaofei_c.fillStyle='#79776c';liyaofei_c.fillRect(liyaofei_x-2,liyaofei_y,4,3);}
    liyaofei_path(liyaofei_c,[[liyaofei_x-10,336],[liyaofei_x+11,336],[liyaofei_x+16,330]],'#a78c62',4);
  }
  liyaofei_path(liyaofei_c,[[300,154],[648,154]],'#363435',9);
}
function liyaofei_plates(liyaofei_c, liyaofei_s, liyaofei_tilt, liyaofei_x, liyaofei_y) {
  liyaofei_c.save();liyaofei_c.translate(liyaofei_x,liyaofei_y);liyaofei_c.rotate(liyaofei_tilt);
  liyaofei_path(liyaofei_c,[[-173,5],[-101,2],[0,0],[101,2],[173,5]],'#25292b',7);
  liyaofei_path(liyaofei_c,[[-173,3],[-100,1],[0,-1],[100,1],[173,3]],'#d6c8a7',3);
  const liyaofei_count=Math.min(5,1+liyaofei_s.hits);
  const liyaofei_slide=liyaofei_s.phase==='recovery' && liyaofei_s.liyaofei_lastGain && liyaofei_s.liyaofei_age<.28
    ? 24*(1-liyaofei_s.liyaofei_age/.28)**2 : 0;
  for(const liyaofei_side of [-1,1]){
    for(let liyaofei_i=0;liyaofei_i<liyaofei_count;liyaofei_i++){
      const liyaofei_px=liyaofei_side*(109+liyaofei_i*10+(liyaofei_i===liyaofei_count-1?liyaofei_slide:0));
      const liyaofei_r=28-liyaofei_i*1.65;
      liyaofei_c.fillStyle=liyaofei_i%2?'#80613a':'#292b2c';liyaofei_c.fillRect(liyaofei_px-4,3-liyaofei_r,8,2*liyaofei_r);
      liyaofei_oval(liyaofei_c,liyaofei_px+4*liyaofei_side,3,6,liyaofei_r,liyaofei_i%2?'#c79d5d':'#9d8156');
      liyaofei_oval(liyaofei_c,liyaofei_px+5*liyaofei_side,3,4,liyaofei_r-3,liyaofei_i%2?'#755e42':'#393d3d');
      liyaofei_oval(liyaofei_c,liyaofei_px+6*liyaofei_side,3,2,6,'#dbc698');
    }
    const liyaofei_collar=(115+liyaofei_count*10)*liyaofei_side;
    liyaofei_path(liyaofei_c,[[liyaofei_collar,-3],[liyaofei_collar,9]],'#e5c281',4);
  }
  liyaofei_c.restore();
}
function liyaofei_lifterArt(liyaofei_c, liyaofei_s, liyaofei_reduced) {
  const liyaofei_depth=liyaofei_s.charge,liyaofei_center=477+liyaofei_s.balance*32;
  const liyaofei_hip=[liyaofei_center,319+liyaofei_depth*61];
  const liyaofei_shoulder=[liyaofei_center+liyaofei_s.balance*9,liyaofei_hip[1]-73+liyaofei_depth*4];
  const liyaofei_tilt=liyaofei_s.balance*.17 + (liyaofei_reduced?0:.012*liyaofei_s.liyaofei_sway+Math.sin(liyaofei_s.liyaofei_wave*3.2)*(.0018+.00004*liyaofei_s.weight)*liyaofei_depth);
  liyaofei_oval(liyaofei_c,477,426,66,7,'#181d20a6');
  for(const liyaofei_side of [-1,1]){
    const liyaofei_root=[liyaofei_hip[0]+liyaofei_side*11,liyaofei_hip[1]],liyaofei_ankle=[477+liyaofei_side*40,419];
    const liyaofei_knee=liyaofei_leg(liyaofei_root,liyaofei_ankle,55,51,liyaofei_side);
    liyaofei_path(liyaofei_c,[liyaofei_root,liyaofei_knee,liyaofei_ankle],'#10171e',16);
    liyaofei_path(liyaofei_c,[liyaofei_root,liyaofei_knee],liyaofei_side===1?'#404448':'#35393c',10);
    liyaofei_oval(liyaofei_c,...liyaofei_knee,8,7,'#ab8957');
    liyaofei_path(liyaofei_c,[liyaofei_ankle,[liyaofei_ankle[0]+liyaofei_side*15,422]],'#10171e',11);
    liyaofei_path(liyaofei_c,[[liyaofei_ankle[0]-liyaofei_side*3,425],[liyaofei_ankle[0]+liyaofei_side*17,425]],'#e5c785',3);
  }
  liyaofei_path(liyaofei_c,[[liyaofei_hip[0]-14,liyaofei_hip[1]+2],[liyaofei_shoulder[0]-21,liyaofei_shoulder[1]+4],
    [liyaofei_shoulder[0]-12,liyaofei_shoulder[1]-3],[liyaofei_shoulder[0]+15,liyaofei_shoulder[1]-2],
    [liyaofei_shoulder[0]+22,liyaofei_shoulder[1]+7],[liyaofei_hip[0]+13,liyaofei_hip[1]+3]],'#252b32');
  liyaofei_path(liyaofei_c,[[liyaofei_shoulder[0]-14,liyaofei_shoulder[1]+7],[liyaofei_hip[0]-8,liyaofei_hip[1]-11]],'#d0a363',4);
  liyaofei_path(liyaofei_c,[[liyaofei_hip[0]-14,liyaofei_hip[1]-11],[liyaofei_hip[0]+14,liyaofei_hip[1]-11]],'#997449',9);
  liyaofei_plates(liyaofei_c,liyaofei_s,liyaofei_tilt,...liyaofei_shoulder);
  for(const liyaofei_side of [-1,1]){
    const liyaofei_grip=[liyaofei_shoulder[0]+liyaofei_side*49,liyaofei_shoulder[1]+liyaofei_side*49*Math.tan(liyaofei_tilt)];
    const liyaofei_elbow=[liyaofei_shoulder[0]+liyaofei_side*37,liyaofei_shoulder[1]+23+liyaofei_depth*3];
    liyaofei_path(liyaofei_c,[[liyaofei_shoulder[0]+19*liyaofei_side,liyaofei_shoulder[1]+4],liyaofei_elbow,liyaofei_grip],'#131a22',11);
    liyaofei_oval(liyaofei_c,...liyaofei_grip,5,4,'#e8cc97');
  }
  liyaofei_oval(liyaofei_c,liyaofei_shoulder[0],liyaofei_shoulder[1]-18,13,15,'#1a222c');
  liyaofei_path(liyaofei_c,[[liyaofei_shoulder[0]-12,liyaofei_shoulder[1]-23],[liyaofei_shoulder[0]+11,liyaofei_shoulder[1]-23]],'#e9bd77',3);
  if(liyaofei_s.phase==='recovery' && liyaofei_s.liyaofei_age<.52){
    const liyaofei_t=liyaofei_s.liyaofei_age;
    liyaofei_c.save();liyaofei_c.globalAlpha=Math.max(0,1-liyaofei_t/.52);
    for(let liyaofei_k=0;liyaofei_k<12;liyaofei_k++){
      const liyaofei_a=liyaofei_k*2.4+liyaofei_s.liyaofei_seed, liyaofei_side=liyaofei_k%2?1:-1;
      const liyaofei_x=liyaofei_shoulder[0]+liyaofei_side*122+Math.cos(liyaofei_a)*liyaofei_t*93;
      const liyaofei_y=liyaofei_shoulder[1]+Math.sin(liyaofei_a)*liyaofei_t*64+39*liyaofei_t**2;
      liyaofei_oval(liyaofei_c,liyaofei_x,liyaofei_y,2.2,1.6,liyaofei_s.liyaofei_lastGain?'#ffe3a0':'#c7ada0');
    }
    liyaofei_c.restore();
  }
}
export function liyaofei_paintGym(liyaofei_c, liyaofei_s, liyaofei_time) {
  liyaofei_c.save();
  liyaofei_c.lineCap=liyaofei_c.lineJoin='round';
  liyaofei_staticArt(liyaofei_c,'gym',liyaofei_weightRoom);
  liyaofei_lifterArt(liyaofei_c,liyaofei_s,liyaofei_s.liyaofei_reduced);
  liyaofei_c.fillStyle=liyaofei_vertical(liyaofei_c,0,110,'#131820ef','#161b2000');liyaofei_c.fillRect(0,0,960,110);
  liyaofei_text(liyaofei_c,'完成 '+liyaofei_s.hits+' 次',29,96,18,'#dcceb6');
  liyaofei_text(liyaofei_c,liyaofei_s.weight+' kg',930,51,38,'#ffe1a0','right');
  liyaofei_text(liyaofei_c,'当前配重',929,75,16,'#e4d2b4','right');
  const liyaofei_mid=478,liyaofei_half=127;
  liyaofei_text(liyaofei_c,'重心',liyaofei_mid,53,18,'#eadbc3','center');
  liyaofei_c.fillStyle='#3f3731';liyaofei_c.fillRect(liyaofei_mid-liyaofei_half,67,2*liyaofei_half,10);
  liyaofei_c.fillStyle='#859d79';liyaofei_c.fillRect(liyaofei_mid-liyaofei_centerBand*liyaofei_half,67,liyaofei_half*2*liyaofei_centerBand,10);
  liyaofei_c.fillStyle='#d3c8ae';liyaofei_c.fillRect(liyaofei_mid-1,64,2,16);
  const liyaofei_x=liyaofei_mid+liyaofei_s.balance*liyaofei_half;
  liyaofei_path(liyaofei_c,[[liyaofei_x-6,58],[liyaofei_x+6,58],[liyaofei_x,68]],'#ffdd91');
  liyaofei_text(liyaofei_c,'A',liyaofei_mid-liyaofei_half-13,78,16,'#e0d0b4','right');
  liyaofei_text(liyaofei_c,'D',liyaofei_mid+liyaofei_half+13,78,16,'#e0d0b4');
  const liyaofei_top=184,liyaofei_span=170;
  liyaofei_c.fillStyle='#171d22dc';liyaofei_c.fillRect(803,145,118,241);
  liyaofei_text(liyaofei_c,'下蹲深度',862,171,18,'#f4e3bd','center');
  liyaofei_c.fillStyle='#505050';liyaofei_c.fillRect(826,liyaofei_top,10,liyaofei_span);
  liyaofei_c.fillStyle='#93b780';liyaofei_c.fillRect(826,liyaofei_top+liyaofei_span*liyaofei_greenLow,10,liyaofei_span*(liyaofei_greenHigh-liyaofei_greenLow));
  liyaofei_text(liyaofei_c,'爆发区',850,liyaofei_top+liyaofei_span*.79,16,'#bfdaa5');
  const liyaofei_y=liyaofei_top+liyaofei_span*liyaofei_s.charge;
  liyaofei_path(liyaofei_c,[[815,liyaofei_y-5],[825,liyaofei_y],[815,liyaofei_y+5]],'#ffdf94');
  liyaofei_text(liyaofei_c,Math.round(liyaofei_s.charge*100)+'%',862,375,19,'#fff0cf','center');
  if(liyaofei_s.ready){
    liyaofei_c.globalAlpha=.85+.15*Math.cos((liyaofei_time||0)*10);
    liyaofei_text(liyaofei_c,'爆发 ↑',478,135,23,'#f8e6a6','center');liyaofei_c.globalAlpha=1;
  }
  liyaofei_caption(liyaofei_c,liyaofei_s,liyaofei_s.phase==='recovery'&&!liyaofei_s.liyaofei_lastGain?'#ffc2aa':'#ffe0a4');
  liyaofei_c.restore();
}
