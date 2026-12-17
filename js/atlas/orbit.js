// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版（保留原 orbitLimits 契约，新增全屏超近距 3.85x、平移与掀顶透视机位）
const liyaofei_tau = Math.PI * 2;
const liyaofei_bound = (liyaofei_value,liyaofei_lo,liyaofei_hi)=>Math.min(liyaofei_hi,Math.max(liyaofei_lo,liyaofei_value));
const liyaofei_angle = (liyaofei_value)=>((liyaofei_value+Math.PI)%liyaofei_tau+liyaofei_tau)%liyaofei_tau-Math.PI;
export const liyaofei_orbitHome = Object.freeze({ azimuth: 0.50, polar: 0.99, zoom: 1 });
export const liyaofei_orbitLimits = Object.freeze({ minPolar: 0.55, maxPolar: 1.27, minZoom: 0.73, maxZoom: 1.63 });
export const liyaofei_extendedLimits = Object.freeze({ minPolar: 0.24, maxPolar: 1.42, minZoom: 0.38, maxZoom: 3.85 });
export const liyaofei_orbitCenter = Object.freeze([0, -0.87, 0.13]);
// Preset 45° close-up shots. Angles stay inside liyaofei_orbitLimits so the orbit contract is unchanged.
export const liyaofei_focusShots = Object.freeze({
  'library': Object.freeze({azimuth:.26,polar:.94,zoom:1.5,center:Object.freeze([0,.60,-6.95])}),
  'teaching': Object.freeze({azimuth:.26,polar:.94,zoom:1.5,center:Object.freeze([-8.8,.60,-4.6])}),
  'teaching-east': Object.freeze({azimuth:.26,polar:.94,zoom:1.5,center:Object.freeze([8.8,.60,-4.6])}),
  'dance': Object.freeze({azimuth:.26,polar:.94,zoom:1.5,center:Object.freeze([-8.9,.60,3.15])}),
  'gate': Object.freeze({azimuth:.26,polar:.94,zoom:1.5,center:Object.freeze([0,.60,8.2])}),
  'canteen': Object.freeze({azimuth:-.32,polar:.90,zoom:1.45,center:Object.freeze([9.90,.50,2.75])}),
  'amphitheater': Object.freeze({azimuth:.48,polar:.90,zoom:1.45,center:Object.freeze([-9.20,.45,7.90])}),
  'clocktower': Object.freeze({azimuth:-.28,polar:.88,zoom:1.50,center:Object.freeze([9.10,1.15,-0.90])}),
  track: Object.freeze({ azimuth: 0.86, polar: 0.86, zoom: 1.50, center: Object.freeze([-3.35, -0.52, -1.10]) }),
  'basketball-court': Object.freeze({ azimuth: 0.16, polar: 0.88, zoom: 1.56, center: Object.freeze([3.72, -0.56, 2.39]) }),
  'badminton-hall': Object.freeze({ azimuth: 0.92, polar: 0.90, zoom: 1.50, center: Object.freeze([3.32, -0.10, -2.38]) }),
  'fitness-center': Object.freeze({ azimuth: 0.06, polar: 0.90, zoom: 1.54, center: Object.freeze([-3.80, -0.22, 3.15]) }),
  plaza: Object.freeze({ azimuth: 0.35, polar: 0.76, zoom: 1.60, center: Object.freeze([-0.87, -0.25, 3.50]) }),
});
// Deep interior cutaway inspection shots (used in fullscreen / roof-lift mode)
export const liyaofei_cutawayShots = Object.freeze({
  'library': Object.freeze({azimuth:.26,polar:.67,zoom:1.85,center:Object.freeze([0,.60,-6.95])}),
  'teaching': Object.freeze({azimuth:.26,polar:.67,zoom:1.85,center:Object.freeze([-8.8,.60,-4.6])}),
  'teaching-east': Object.freeze({azimuth:.26,polar:.67,zoom:1.85,center:Object.freeze([8.8,.60,-4.6])}),
  'dance': Object.freeze({azimuth:.26,polar:.67,zoom:3.8,center:Object.freeze([-8.9,.60,3.15])}),
  'gate': Object.freeze({azimuth:.26,polar:.67,zoom:1.85,center:Object.freeze([0,.60,8.2])}),
  'canteen': Object.freeze({azimuth:-.32,polar:.66,zoom:2.10,center:Object.freeze([9.90,.55,2.75])}),
  'amphitheater': Object.freeze({azimuth:.48,polar:.66,zoom:2.10,center:Object.freeze([-9.20,.45,7.90])}),
  'clocktower': Object.freeze({azimuth:-.28,polar:.68,zoom:2.05,center:Object.freeze([9.10,1.15,-0.90])}),
  track: Object.freeze({ azimuth: 0.78, polar: 0.72, zoom: 2.35, center: Object.freeze([-3.35, -0.45, -1.10]) }),
  'basketball-court': Object.freeze({ azimuth: 0.24, polar: 0.72, zoom: 2.55, center: Object.freeze([3.72, -0.45, 2.39]) }),
  'badminton-hall': Object.freeze({ azimuth: 0.48, polar: 0.64, zoom: 2.75, center: Object.freeze([3.32, -0.15, -2.38]) }),
  'fitness-center': Object.freeze({ azimuth: 0.32, polar: 0.66, zoom: 2.85, center: Object.freeze([-3.80, -0.18, 3.15]) }),
  plaza: Object.freeze({ azimuth: 0.42, polar: 0.74, zoom: 3.15, center: Object.freeze([-0.87, -0.15, 3.50]) }),
});

// Input changes the target; only animation frames advance the current camera.
export function liyaofei_createOrbit() {
  let liyaofei_view={...liyaofei_orbitHome};
  let liyaofei_target={...liyaofei_orbitHome};
  let liyaofei_centerView=[...liyaofei_orbitCenter],liyaofei_centerTarget=[...liyaofei_orbitCenter];
  let liyaofei_extended = false;
  const liyaofei_lim = () => (liyaofei_extended ? liyaofei_extendedLimits : liyaofei_orbitLimits);
  return {
    get target() { return { ...liyaofei_target};},
    get center() { return [...liyaofei_centerView];},
    get extended() { return liyaofei_extended; },
    get limits() { return liyaofei_lim(); },
    get focused() { return liyaofei_centerTarget.some((liyaofei_v,liyaofei_i)=>liyaofei_v!==liyaofei_orbitCenter[liyaofei_i]);},
    setExtended(liyaofei_on) {
      liyaofei_extended = Boolean(liyaofei_on);
      const liyaofei_b = liyaofei_lim();
      liyaofei_target.polar = liyaofei_bound(liyaofei_target.polar, liyaofei_b.minPolar, liyaofei_b.maxPolar);
      liyaofei_target.zoom = liyaofei_bound(liyaofei_target.zoom, liyaofei_b.minZoom, liyaofei_b.maxZoom);
      return liyaofei_extended;
    },
    rotate(liyaofei_dx,liyaofei_dy){
      const liyaofei_b = liyaofei_lim();
      liyaofei_target.azimuth=liyaofei_angle(liyaofei_target.azimuth-liyaofei_dx*0.0072);
      liyaofei_target.polar=liyaofei_bound(liyaofei_target.polar-liyaofei_dy*0.0066,liyaofei_b.minPolar,liyaofei_b.maxPolar);
    },
    nudgeAzimuth(liyaofei_rad) {
      liyaofei_target.azimuth = liyaofei_angle(liyaofei_target.azimuth + liyaofei_rad);
    },
    pan(liyaofei_dx, liyaofei_dy) {
      const liyaofei_step = 0.015 / Math.max(0.7, liyaofei_view.zoom);
      const liyaofei_ca = Math.cos(liyaofei_view.azimuth);
      const liyaofei_sa = Math.sin(liyaofei_view.azimuth);
      const liyaofei_rx = liyaofei_ca * (-liyaofei_dx * liyaofei_step) + liyaofei_sa * (-liyaofei_dy * liyaofei_step);
      const liyaofei_rz = -liyaofei_sa * (-liyaofei_dx * liyaofei_step) + liyaofei_ca * (-liyaofei_dy * liyaofei_step);
      liyaofei_centerTarget[0] = liyaofei_bound(liyaofei_centerTarget[0] + liyaofei_rx, -12.5, 12.5);
      liyaofei_centerTarget[2] = liyaofei_bound(liyaofei_centerTarget[2] + liyaofei_rz, -9.4, 9.4);
    },
    scale(liyaofei_factor){
      if (!Number.isFinite(liyaofei_factor)||liyaofei_factor<=0)return;
      const liyaofei_b = liyaofei_lim();
      liyaofei_target.zoom=liyaofei_bound(liyaofei_target.zoom*liyaofei_factor,liyaofei_b.minZoom,liyaofei_b.maxZoom);
    },
    focusVenue(liyaofei_id, liyaofei_deep = false){
      const liyaofei_shot=(liyaofei_deep && liyaofei_extended ? liyaofei_cutawayShots : liyaofei_focusShots)[liyaofei_id];
      if(!liyaofei_shot)return false;
      const liyaofei_b = liyaofei_lim();
      liyaofei_target={
        azimuth:liyaofei_shot.azimuth,
        polar:liyaofei_bound(liyaofei_shot.polar, liyaofei_b.minPolar, liyaofei_b.maxPolar),
        zoom:liyaofei_bound(liyaofei_shot.zoom, liyaofei_b.minZoom, liyaofei_b.maxZoom),
      };
      liyaofei_centerTarget=[...liyaofei_shot.center];
      return true;
    },
    reset() { liyaofei_target={...liyaofei_orbitHome};liyaofei_centerTarget=[...liyaofei_orbitCenter];},
    advance(liyaofei_ms,liyaofei_snap=false){
      const liyaofei_da=liyaofei_angle(liyaofei_target.azimuth-liyaofei_view.azimuth);
      const liyaofei_dp=liyaofei_target.polar-liyaofei_view.polar;
      const liyaofei_dz=liyaofei_target.zoom-liyaofei_view.zoom;
      const liyaofei_dc=Math.max(...liyaofei_centerTarget.map((liyaofei_v,liyaofei_i)=>Math.abs(liyaofei_v-liyaofei_centerView[liyaofei_i])));
      if (liyaofei_snap||Math.max(Math.abs(liyaofei_da),Math.abs(liyaofei_dp),Math.abs(liyaofei_dz),liyaofei_dc)<=0.0008){
        liyaofei_view={...liyaofei_target};
        liyaofei_centerView=[...liyaofei_centerTarget];
        return { ...liyaofei_view,moving:false};
      }
      const liyaofei_t=1-Math.exp(-liyaofei_bound(liyaofei_ms,8,50)/58);
      liyaofei_view={azimuth:liyaofei_angle(liyaofei_view.azimuth+liyaofei_da*liyaofei_t),polar:liyaofei_view.polar+liyaofei_dp*liyaofei_t,zoom:liyaofei_view.zoom+liyaofei_dz*liyaofei_t};
      liyaofei_centerView=liyaofei_centerTarget.map((liyaofei_v,liyaofei_i)=>liyaofei_centerView[liyaofei_i]+(liyaofei_v-liyaofei_centerView[liyaofei_i])*liyaofei_t);
      return { ...liyaofei_view,moving:true};
    },
  };
}

const liyaofei_distance = (liyaofei_a,liyaofei_b)=>Math.hypot(liyaofei_a.x-liyaofei_b.x,liyaofei_a.y-liyaofei_b.y);
const liyaofei_DRAG_THRESHOLD = 7;
export function liyaofei_createGestures() {
  const liyaofei_points=new Map();
  let liyaofei_intent='',liyaofei_moved=false,liyaofei_multitouch=false;
  let liyaofei_resetTimer;
  const liyaofei_release=()=>{clearTimeout(liyaofei_resetTimer);liyaofei_moved=false;liyaofei_multitouch=false;liyaofei_intent='';};
  const liyaofei_locations=()=>[...liyaofei_points.values()].slice(0,2);
  return {
    get active() { return liyaofei_points.size>0;},
    get suppressClick() { return liyaofei_moved||liyaofei_multitouch||liyaofei_intent==='scroll';},
    consumeSuppress(){const liyaofei_previous=this.suppressClick;if(!this.active)liyaofei_release();return liyaofei_previous;},
    start(liyaofei_id,liyaofei_x,liyaofei_y,liyaofei_kind,liyaofei_full){
      if (!liyaofei_points.size) liyaofei_release();
      liyaofei_points.set(liyaofei_id,{x:liyaofei_x,y:liyaofei_y,startX:liyaofei_x,startY:liyaofei_y,kind:liyaofei_kind,full:liyaofei_full});
      if (liyaofei_points.size>1)liyaofei_multitouch=true;
    },
    move(liyaofei_id,liyaofei_x,liyaofei_y){
      const liyaofei_p=liyaofei_points.get(liyaofei_id);
      if (!liyaofei_p)return null;
      const liyaofei_multi=liyaofei_locations();
      const liyaofei_oldGap=liyaofei_multi.length===2?liyaofei_distance(...liyaofei_multi):0;
      const liyaofei_dx=liyaofei_x-liyaofei_p.x,liyaofei_dy=liyaofei_y-liyaofei_p.y;
      const liyaofei_sx=liyaofei_x-liyaofei_p.startX,liyaofei_sy=liyaofei_y-liyaofei_p.startY;
      liyaofei_p.x=liyaofei_x;liyaofei_p.y=liyaofei_y;
      if (liyaofei_multi.length===2){
        liyaofei_moved=true;
        if (!liyaofei_multi.every(liyaofei_point=>liyaofei_point.kind==='touch'&&liyaofei_point.full)||liyaofei_oldGap<8)return null;
        const liyaofei_gap=liyaofei_distance(...liyaofei_multi);
        return { dx: 0, dy: 0, scale: liyaofei_gap>=8?liyaofei_gap/liyaofei_oldGap:1,
          pan: [liyaofei_dx / 2, liyaofei_dy / 2] };
      }
      if (!liyaofei_intent&&!liyaofei_multitouch){
        if (Math.hypot(liyaofei_sx,liyaofei_sy)<liyaofei_DRAG_THRESHOLD)return null;
        liyaofei_intent=liyaofei_p.kind==='touch'&&!liyaofei_p.full&&Math.abs(liyaofei_sy)>=Math.abs(liyaofei_sx)?'scroll':'rotate';
        liyaofei_moved=true;
        if (liyaofei_intent==='scroll')return null;
        return { dx: liyaofei_sx,dy:liyaofei_p.kind==='touch'&&!liyaofei_p.full?0:liyaofei_sy,scale:1};
      }
      if (liyaofei_intent==='scroll')return null;
      liyaofei_moved=true;
      return { dx:liyaofei_dx,dy:liyaofei_p.kind==='touch'&&!liyaofei_p.full?0:liyaofei_dy,scale:1};
    },
    finish(liyaofei_id,liyaofei_x,liyaofei_y,liyaofei_cancelled=false){
      const liyaofei_p=liyaofei_points.get(liyaofei_id);
      if (!liyaofei_p)return{tap:false};
      if (liyaofei_cancelled||Math.hypot(liyaofei_x-liyaofei_p.startX,liyaofei_y-liyaofei_p.startY)>=liyaofei_DRAG_THRESHOLD)liyaofei_moved=true;
      liyaofei_points.delete(liyaofei_id);
      if (!this.active && this.suppressClick) liyaofei_resetTimer=setTimeout(liyaofei_release,120);
      return { tap: !this.suppressClick && !liyaofei_points.size};
    },
    clear() { liyaofei_points.clear();liyaofei_release();},
  };
}
