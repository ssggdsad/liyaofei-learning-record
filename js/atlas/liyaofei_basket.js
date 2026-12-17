// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-13 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// Metres, seconds, Y up. The east hoop and glass face use the arena GLB's world coordinates.
const liyaofei_target = Object.freeze({
  x: 12.425, y: 3.05, z: 0, radius: .225, rimTube: .010,
  boardX: 12.80, boardBack: 12.85, boardBottom: 2.91, boardTop: 3.96, boardHalfWidth: .90,
});
const liyaofei_gravity = 9.81;
const liyaofei_ballRadius = .12;
const liyaofei_spots = Object.freeze([
  Object.freeze({ id: 'free', label: '正面罚球', x: 8.225, z: 0 }),
  Object.freeze({ id: 'left', label: '左翼 45°', x: 8.625, z: -3.80 }),
  Object.freeze({ id: 'right', label: '右翼 45°', x: 8.625, z: 3.80 }),
  Object.freeze({ id: 'three', label: '三分弧顶', x: 5.675, z: 0 }),
]);
const liyaofei_clamp = (liyaofei_n, liyaofei_lo, liyaofei_hi) => Math.min(liyaofei_hi, Math.max(liyaofei_lo, liyaofei_n));
const liyaofei_idealCharge = .65;
// Both gauges use the same suggested range. Aim and the flight simulation still decide each shot.
export const liyaofei_basketBand = Object.freeze({ low: .615, high: .695 });
const liyaofei_launchAngle = 60 * Math.PI / 180;

// Sweep the centre against the exact rounded offset of the glass. Each supporting
// plane gives a lower bound on first contact, including for edge and corner hits.
export function liyaofei_boardContact(liyaofei_x, liyaofei_y, liyaofei_z, liyaofei_end) {
  const liyaofei_t = liyaofei_target, liyaofei_r = liyaofei_ballRadius;
  if (Math.max(liyaofei_x, liyaofei_end.x) < liyaofei_t.boardX - liyaofei_r ||
      Math.min(liyaofei_x, liyaofei_end.x) > liyaofei_t.boardBack + liyaofei_r ||
      Math.max(liyaofei_y, liyaofei_end.y) < liyaofei_t.boardBottom - liyaofei_r ||
      Math.min(liyaofei_y, liyaofei_end.y) > liyaofei_t.boardTop + liyaofei_r) return null;
  const liyaofei_dx = liyaofei_end.x - liyaofei_x, liyaofei_dy = liyaofei_end.y - liyaofei_y, liyaofei_dz = liyaofei_end.z - liyaofei_z;
  let liyaofei_u = 0;
  for (let liyaofei_i = 0; liyaofei_i < 20 && liyaofei_u <= 1; liyaofei_i++) {
    const liyaofei_px = liyaofei_x + liyaofei_u * liyaofei_dx;
    const liyaofei_py = liyaofei_y + liyaofei_u * liyaofei_dy;
    const liyaofei_pz = liyaofei_z + liyaofei_u * liyaofei_dz;
    const liyaofei_ax = liyaofei_px - liyaofei_clamp(liyaofei_px, liyaofei_t.boardX, liyaofei_t.boardBack);
    const liyaofei_ay = liyaofei_py - liyaofei_clamp(liyaofei_py, liyaofei_t.boardBottom, liyaofei_t.boardTop);
    const liyaofei_az = liyaofei_pz - liyaofei_clamp(liyaofei_pz, -liyaofei_t.boardHalfWidth, liyaofei_t.boardHalfWidth);
    const liyaofei_d = Math.hypot(liyaofei_ax, liyaofei_ay, liyaofei_az);
    const liyaofei_approach = -(liyaofei_dx * liyaofei_ax + liyaofei_dy * liyaofei_ay + liyaofei_dz * liyaofei_az);
    if (liyaofei_d < 1e-10) return null;
    if (liyaofei_d <= liyaofei_r + 1e-8) {
      if (liyaofei_approach <= 0 && liyaofei_d >= liyaofei_r) return null;
      return { u: liyaofei_u, nx: liyaofei_ax / liyaofei_d, ny: liyaofei_ay / liyaofei_d,
        nz: liyaofei_az / liyaofei_d, offset: liyaofei_r - liyaofei_d + 1e-6 };
    }
    if (liyaofei_approach <= 0) break;
    liyaofei_u += (liyaofei_d - liyaofei_r) * liyaofei_d / liyaofei_approach;
  }
  return null;
}

// The dotted guide ends at the first obstacle. Skip the empty part of the court.
function liyaofei_clipGuide(liyaofei_p) {
  const liyaofei_b = { ...liyaofei_p, radius: liyaofei_ballRadius };
  let liyaofei_t = Math.max(0, (liyaofei_target.x - .4 - liyaofei_p.x) / liyaofei_p.vx);
  liyaofei_b.x += liyaofei_p.vx * liyaofei_t;
  liyaofei_b.y += liyaofei_p.vy * liyaofei_t - .5 * liyaofei_gravity * liyaofei_t ** 2;
  liyaofei_b.z += liyaofei_p.vz * liyaofei_t;
  while (liyaofei_t < liyaofei_p.duration) {
    const liyaofei_dt = Math.min(1 / 240, liyaofei_p.duration - liyaofei_t);
    const { x: liyaofei_x, y: liyaofei_y, z: liyaofei_z } = liyaofei_b;
    liyaofei_b.x += liyaofei_dt * liyaofei_p.vx;
    liyaofei_b.y += liyaofei_dt * (liyaofei_p.vy - liyaofei_gravity * (liyaofei_t + .5 * liyaofei_dt));
    liyaofei_b.z += liyaofei_dt * liyaofei_p.vz;
    const liyaofei_hit = liyaofei_boardContact(liyaofei_x, liyaofei_y, liyaofei_z, liyaofei_b);
    if (liyaofei_hit) return liyaofei_t + liyaofei_dt * liyaofei_hit.u;
    if (liyaofei_rimContact(liyaofei_b)) return liyaofei_t;
    liyaofei_t += liyaofei_dt;
  }
  return liyaofei_p.duration;
}

function liyaofei_prepareShot(liyaofei_s) {
  const liyaofei_spot = liyaofei_s.spot, liyaofei_ball = liyaofei_s.ball, liyaofei_path = liyaofei_s.trajectory;
  const liyaofei_heading = Math.atan2(liyaofei_target.z - liyaofei_spot.z, liyaofei_target.x - liyaofei_spot.x);
  const liyaofei_dx = Math.cos(liyaofei_heading), liyaofei_dz = Math.sin(liyaofei_heading);
  const liyaofei_q = liyaofei_s.charging ? liyaofei_s.charge : liyaofei_idealCharge;
  liyaofei_path.x = liyaofei_spot.x + .42 * liyaofei_dx;
  liyaofei_path.z = liyaofei_spot.z + .42 * liyaofei_dz;
  liyaofei_path.y = 1.79 + .35 * liyaofei_q;
  const liyaofei_range = Math.hypot(liyaofei_target.x - liyaofei_path.x, liyaofei_target.z - liyaofei_path.z);
  // Vertical displacement at the hoop fixes the nominal speed at the chosen launch angle.
  const liyaofei_nominalHoriz = Math.sqrt(liyaofei_gravity * liyaofei_range ** 2 /
    (2 * (liyaofei_range * Math.tan(liyaofei_launchAngle) - (liyaofei_target.y - liyaofei_path.y))));
  const liyaofei_speed = liyaofei_nominalHoriz * (.46 + (.54 / liyaofei_idealCharge) * liyaofei_q);
  const liyaofei_angle = liyaofei_heading + liyaofei_s.aim * .18;
  liyaofei_path.vx = liyaofei_speed * Math.cos(liyaofei_angle);
  liyaofei_path.vz = liyaofei_speed * Math.sin(liyaofei_angle);
  liyaofei_path.vy = liyaofei_speed * Math.tan(liyaofei_launchAngle);
  const liyaofei_groundTime = (liyaofei_path.vy + Math.sqrt(liyaofei_path.vy ** 2 + 2 * liyaofei_gravity * (liyaofei_path.y - liyaofei_ballRadius))) / liyaofei_gravity;
  liyaofei_path.duration = Math.min(liyaofei_groundTime, liyaofei_range / liyaofei_speed + .12);
  liyaofei_path.duration = liyaofei_clipGuide(liyaofei_path);
  liyaofei_ball.x = liyaofei_path.x;
  liyaofei_ball.y = liyaofei_path.y;
  liyaofei_ball.z = liyaofei_path.z;
}

// Resolve sphere contact at the nearest point on the tube's circular centreline.
function liyaofei_rimContact(liyaofei_ball) {
  const liyaofei_dx = liyaofei_ball.x - liyaofei_target.x, liyaofei_dz = liyaofei_ball.z - liyaofei_target.z;
  const liyaofei_radial = Math.hypot(liyaofei_dx, liyaofei_dz);
  const liyaofei_tube = liyaofei_target.rimTube, liyaofei_contact = liyaofei_ball.radius + liyaofei_tube;
  const liyaofei_radialGap = liyaofei_radial - (liyaofei_target.radius + liyaofei_tube);
  const liyaofei_yGap = liyaofei_ball.y - liyaofei_target.y;
  const liyaofei_gap = Math.hypot(liyaofei_radialGap, liyaofei_yGap);
  if (liyaofei_gap >= liyaofei_contact || liyaofei_radial < 1e-8) return false;
  const liyaofei_normalR = liyaofei_gap > 1e-8 ? liyaofei_radialGap / liyaofei_gap : 0;
  const liyaofei_nx = liyaofei_normalR * liyaofei_dx / liyaofei_radial;
  const liyaofei_nz = liyaofei_normalR * liyaofei_dz / liyaofei_radial;
  const liyaofei_ny = liyaofei_gap > 1e-8 ? liyaofei_yGap / liyaofei_gap : 1;
  const liyaofei_overlap = liyaofei_contact - liyaofei_gap + 1e-6;
  liyaofei_ball.x += liyaofei_overlap * liyaofei_nx;
  liyaofei_ball.y += liyaofei_overlap * liyaofei_ny;
  liyaofei_ball.z += liyaofei_overlap * liyaofei_nz;
  const liyaofei_vn = liyaofei_ball.vx * liyaofei_nx + liyaofei_ball.vy * liyaofei_ny + liyaofei_ball.vz * liyaofei_nz;
  if (liyaofei_vn < 0) {
    const liyaofei_impulse = 1.56 * liyaofei_vn;
    liyaofei_ball.vx = (liyaofei_ball.vx - liyaofei_impulse * liyaofei_nx) * .96;
    liyaofei_ball.vy = (liyaofei_ball.vy - liyaofei_impulse * liyaofei_ny) * .96;
    liyaofei_ball.vz = (liyaofei_ball.vz - liyaofei_impulse * liyaofei_nz) * .96;
  }
  return true;
}

export function liyaofei_basket(liyaofei_random = Math.random, liyaofei_options = {}) {
  const liyaofei_ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, radius: liyaofei_ballRadius, spin: 0 };
  const liyaofei_s = {
    score: 0, hits: 0, attempts: 0, cue: '正面罚球 · 按住蓄力', charge: 0, done: false, charging: false,
    phase: 'ready', aim: 0, streak: 0, result: '', spot: liyaofei_spots[0], ball: liyaofei_ball, target: liyaofei_target,
    trajectory: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gravity: liyaofei_gravity, duration: 0 },
    boardHit: false, boardPulse: 0, rimHit: false, flight: 0, pulse: 0, awarded: 0,
  };
  let liyaofei_spotIndex = 0, liyaofei_left = false, liyaofei_right = false, liyaofei_resolved = false;
  let liyaofei_floorAge = 0, liyaofei_ground = false, liyaofei_spinRate = 0;
  const liyaofei_roll = typeof liyaofei_random === 'function' ? liyaofei_random : Math.random;
  liyaofei_prepareShot(liyaofei_s);

  function liyaofei_act(liyaofei_action) {
    if (liyaofei_action === 'cancel') {
      liyaofei_left = liyaofei_right = false;
      if (liyaofei_s.phase === 'ready') {
        liyaofei_s.charging = false;
        liyaofei_s.charge = 0;
        liyaofei_s.cue = liyaofei_s.spot.label + ' · 按住蓄力';
        liyaofei_prepareShot(liyaofei_s);
      }
      return;
    }
    if (liyaofei_action === 'left-up') { liyaofei_left = false; return; }
    if (liyaofei_action === 'right-up') { liyaofei_right = false; return; }
    if (liyaofei_s.phase !== 'ready' || typeof liyaofei_action !== 'string') return;
    if (liyaofei_action === 'hold' && !liyaofei_s.charging) {
      liyaofei_s.charging = true;
      liyaofei_s.charge = 0;
      liyaofei_s.cue = '蓄力中';
    } else if (liyaofei_action === 'release' && liyaofei_s.charging) {
      liyaofei_prepareShot(liyaofei_s);
      liyaofei_ball.vx = liyaofei_s.trajectory.vx;
      liyaofei_ball.vy = liyaofei_s.trajectory.vy;
      liyaofei_ball.vz = liyaofei_s.trajectory.vz;
      liyaofei_spinRate = 9 + liyaofei_roll() * 3;
      liyaofei_s.attempts++;
      liyaofei_s.phase = 'flight';
      liyaofei_s.cue = '出手';
      liyaofei_s.charging = liyaofei_left = liyaofei_right = false;
      liyaofei_s.boardHit = liyaofei_s.rimHit = liyaofei_resolved = liyaofei_ground = false;
      liyaofei_s.flight = liyaofei_floorAge = 0;
      return;
    } else if (liyaofei_action === 'left' || liyaofei_action === 'right') {
      if (liyaofei_action === 'left' ? liyaofei_left : liyaofei_right) return;
      const liyaofei_sign = liyaofei_action === 'left' ? -1 : 1;
      liyaofei_s.aim = liyaofei_clamp(liyaofei_s.aim + liyaofei_sign * .035, -1, 1);
      if (liyaofei_sign < 0) liyaofei_left = true; else liyaofei_right = true;
    } else if (liyaofei_action.startsWith('aim:')) {
      const liyaofei_input = liyaofei_action.slice(4).trim();
      const liyaofei_aim = Number(liyaofei_input);
      if (!liyaofei_input || !Number.isFinite(liyaofei_aim)) return;
      liyaofei_s.aim = liyaofei_clamp(liyaofei_aim, -1, 1);
    } else return;
    liyaofei_prepareShot(liyaofei_s);
  }

  function liyaofei_basketMade() {
    liyaofei_resolved = true;
    liyaofei_s.result = liyaofei_s.boardHit ? 'Bank' : liyaofei_s.rimHit ? 'Rim' : 'Swish';
    liyaofei_s.streak++;
    liyaofei_s.hits++;
    liyaofei_s.awarded = (liyaofei_s.result === 'Swish' ? 3 : 2) * (liyaofei_s.streak >= 3 ? 2 : 1);
    liyaofei_s.score += liyaofei_s.awarded;
    liyaofei_s.cue = (liyaofei_s.streak >= 3 ? 'Fire Streak · ' : '') + liyaofei_s.result + ' +' + liyaofei_s.awarded;
    liyaofei_s.pulse = 1;
  }
  function liyaofei_returnBall() {
    if (liyaofei_resolved) {
      liyaofei_spotIndex = (liyaofei_spotIndex + 1) % liyaofei_spots.length;
      liyaofei_s.spot = liyaofei_spots[liyaofei_spotIndex];
    } else {
      liyaofei_s.result = 'Miss';
      liyaofei_s.streak = liyaofei_s.awarded = 0;
      liyaofei_s.cue = '未中 · 再来一次';
    }
    liyaofei_s.aim = liyaofei_s.charge = liyaofei_s.flight = 0;
    liyaofei_s.charging = false;
    liyaofei_s.phase = 'ready';
    liyaofei_ball.vx = liyaofei_ball.vy = liyaofei_ball.vz = 0;
    liyaofei_prepareShot(liyaofei_s);
  }

  function liyaofei_advanceBall(liyaofei_dt) {
    const liyaofei_b = liyaofei_ball, liyaofei_x = liyaofei_b.x, liyaofei_y = liyaofei_b.y, liyaofei_z = liyaofei_b.z;
    liyaofei_b.x += liyaofei_b.vx * liyaofei_dt;
    liyaofei_b.z += liyaofei_b.vz * liyaofei_dt;
    liyaofei_b.y += liyaofei_b.vy * liyaofei_dt - .5 * liyaofei_gravity * liyaofei_dt ** 2;
    liyaofei_b.vy -= liyaofei_gravity * liyaofei_dt;
    liyaofei_s.flight += liyaofei_dt;
    liyaofei_b.spin += liyaofei_spinRate * liyaofei_dt;

    const liyaofei_hit = liyaofei_boardContact(liyaofei_x, liyaofei_y, liyaofei_z, liyaofei_b);
    if (liyaofei_hit) {
      const { u: liyaofei_u, nx: liyaofei_nx, ny: liyaofei_ny, nz: liyaofei_nz, offset: liyaofei_offset } = liyaofei_hit;
      const liyaofei_rest = liyaofei_dt * (1 - liyaofei_u);
      liyaofei_b.x = liyaofei_x + (liyaofei_b.x - liyaofei_x) * liyaofei_u + liyaofei_offset * liyaofei_nx;
      liyaofei_b.y = liyaofei_y + (liyaofei_b.y - liyaofei_y) * liyaofei_u + liyaofei_offset * liyaofei_ny;
      liyaofei_b.z = liyaofei_z + (liyaofei_b.z - liyaofei_z) * liyaofei_u + liyaofei_offset * liyaofei_nz;
      liyaofei_b.vy += liyaofei_gravity * liyaofei_rest;
      const liyaofei_vn = liyaofei_b.vx * liyaofei_nx + liyaofei_b.vy * liyaofei_ny + liyaofei_b.vz * liyaofei_nz;
      if (liyaofei_vn < 0) {
        // Retain the original flat bank shot restitution and tangential drag.
        liyaofei_b.vx = .94 * liyaofei_b.vx - 1.70 * liyaofei_vn * liyaofei_nx;
        liyaofei_b.vy = .90 * liyaofei_b.vy - 1.66 * liyaofei_vn * liyaofei_ny;
        liyaofei_b.vz = .94 * liyaofei_b.vz - 1.70 * liyaofei_vn * liyaofei_nz;
        liyaofei_s.boardHit = true;
        liyaofei_s.boardPulse = 1;
      }
      liyaofei_b.x += liyaofei_b.vx * liyaofei_rest;
      liyaofei_b.y += liyaofei_b.vy * liyaofei_rest - .5 * liyaofei_gravity * liyaofei_rest ** 2;
      liyaofei_b.z += liyaofei_b.vz * liyaofei_rest;
      liyaofei_b.vy -= liyaofei_gravity * liyaofei_rest;
    }
    if (liyaofei_rimContact(liyaofei_b)) liyaofei_s.rimHit = true;
    if (!liyaofei_resolved && !liyaofei_ground && liyaofei_y >= liyaofei_target.y && liyaofei_b.y < liyaofei_target.y && liyaofei_b.vy < 0) {
      const liyaofei_u = (liyaofei_y - liyaofei_target.y) / (liyaofei_y - liyaofei_b.y);
      const liyaofei_gap = Math.hypot(liyaofei_x + (liyaofei_b.x - liyaofei_x) * liyaofei_u - liyaofei_target.x,
        liyaofei_z + (liyaofei_b.z - liyaofei_z) * liyaofei_u - liyaofei_target.z);
      if (liyaofei_gap <= liyaofei_target.radius - liyaofei_b.radius) liyaofei_basketMade();
    }
    if (liyaofei_b.y < liyaofei_b.radius && liyaofei_b.vy < 0) {
      liyaofei_b.y = liyaofei_b.radius;
      liyaofei_b.vy *= -.42;
      liyaofei_b.vx *= .70;
      liyaofei_b.vz *= .70;
      liyaofei_ground = true;
    }
    if (liyaofei_ground) liyaofei_floorAge += liyaofei_dt;
    if (liyaofei_floorAge > .32 || liyaofei_s.flight >= 4) liyaofei_returnBall();
  }
  function liyaofei_step(liyaofei_dt) {
    if (!Number.isFinite(liyaofei_dt) || liyaofei_dt <= 0) return;
    liyaofei_s.boardPulse = Math.max(0, liyaofei_s.boardPulse - liyaofei_dt / .16);
    liyaofei_s.pulse = Math.max(0, liyaofei_s.pulse - liyaofei_dt / .72);
    if (liyaofei_s.phase === 'ready') {
      const liyaofei_input = Number(liyaofei_right) - Number(liyaofei_left);
      if (liyaofei_s.charging) liyaofei_s.charge = Math.min(1, liyaofei_s.charge + liyaofei_dt);
      if (liyaofei_input) liyaofei_s.aim = liyaofei_clamp(liyaofei_s.aim + liyaofei_input * liyaofei_dt * .85, -1, 1);
      if (liyaofei_s.charging || liyaofei_input) liyaofei_prepareShot(liyaofei_s);
      return;
    }
    // Microsteps are shorter than one tube/ball contact at the highest game speed.
    const liyaofei_time = Math.min(liyaofei_dt, 4);
    const liyaofei_n = Math.ceil(liyaofei_time * 240);
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_n && liyaofei_s.phase === 'flight'; liyaofei_i++) liyaofei_advanceBall(liyaofei_time / liyaofei_n);
  }
  return { step: liyaofei_step, act: liyaofei_act, get state() { return liyaofei_s; } };
}
