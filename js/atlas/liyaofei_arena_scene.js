// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
import { liyaofei_createQuality } from './liyaofei_quality.js';
// 李垚飞 · 24001010723 · 2026-12-09 · v6.1 单馆空间网格双面防穿模、独显高帧率与星夜光晕
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';
import { liyaofei_buildRoom } from './liyaofei_room.js';
import { liyaofei_loadGlb, liyaofei_releaseModel } from './liyaofei_glb.js';
import { liyaofei_colors } from './liyaofei_area.js';
import { liyaofei_createAtmosphereController, liyaofei_isSoftwareRenderer, liyaofei_probeGpuTier } from './liyaofei_lighting.js';
import { liyaofei_basket } from './liyaofei_basket.js';
import { liyaofei_createTriGrid } from './liyaofei_physics.js';

// Peak ceiling intensity for the built-in surfaces. Uploaded models use the neutral gallery setting.
const liyaofei_ceilingPower = Object.freeze({ run: 1080, basket: 170, badminton: 240, gym: 240 });

export function liyaofei_makeArena(liyaofei_stage, liyaofei_code, liyaofei_options) {
  const {onPick:liyaofei_onPick,onLost:liyaofei_onLost} = liyaofei_options;
  const liyaofei_canvas=liyaofei_stage.querySelector('canvas'), liyaofei_layer=liyaofei_stage.querySelector('[data-markers]');
  const liyaofei_igpu=liyaofei_probeGpuTier().igpu;
  const liyaofei_gl=liyaofei_canvas.getContext('webgl2',{antialias:!liyaofei_igpu,alpha:false,powerPreference:'high-performance'});
  if(!liyaofei_gl || liyaofei_gl.isContextLost()) throw Error('此设备未开启 WebGL 2。');
  const liyaofei_renderer=new liyaofei_T.WebGLRenderer({canvas:liyaofei_canvas,context:liyaofei_gl,antialias:!liyaofei_igpu});
  liyaofei_renderer.outputColorSpace=liyaofei_T.SRGBColorSpace;
  liyaofei_renderer.toneMapping=liyaofei_T.ACESFilmicToneMapping;
  const liyaofei_world=new liyaofei_T.Scene(), liyaofei_camera=new liyaofei_T.PerspectiveCamera(42,1,.25,240);
  const liyaofei_normalFov = liyaofei_camera.fov, liyaofei_normalNear = liyaofei_camera.near;
  const liyaofei_motion = matchMedia('(prefers-reduced-motion: reduce)');
  const liyaofei_room=liyaofei_buildRoom(liyaofei_code);
  liyaofei_world.add(liyaofei_room.root);
  const liyaofei_software=liyaofei_isSoftwareRenderer(liyaofei_gl);
  // The shared controller bakes the two gallery PMREMs on hardware and leaves the lite environment empty.
  const liyaofei_trackGlows = liyaofei_code === 'run'
    ? [[-15.85, 7.05, -8.35], [15.85, 7.05, -8.35], [-15.85, 7.05, 8.35], [15.85, 7.05, 8.35]].map(([x, y, z]) => ({
        pos: new liyaofei_T.Vector3(x, y, z), scale: 3.4, color: 0xffe8bd, opacity: 0.56, zone: 'track', kind: 'flood',
      }))
    : [];
  const liyaofei_atmosphere=liyaofei_createAtmosphereController(liyaofei_renderer,liyaofei_world,{
    center:new liyaofei_T.Vector3(0,.7,0),indoor:true,skyDome:liyaofei_code==='run',boost:liyaofei_software?2.1:1.15,
    quality:liyaofei_software?'lite':'full',
    reducedMotion:liyaofei_motion.matches,
    glows:liyaofei_trackGlows,
  });
  const liyaofei_bounce = new liyaofei_T.HemisphereLight(0xfff7eb, 0xd9ccba, 0);
  const liyaofei_ceiling = new liyaofei_T.PointLight(0xffedd5, 0, 0, 2);
  liyaofei_ceiling.position.set(-7, 8, -2);
  liyaofei_world.add(liyaofei_bounce, liyaofei_ceiling);
  let liyaofei_asset=null, liyaofei_view='overhead', liyaofei_play=false, liyaofei_dead=false, liyaofei_dirty=0;
  let liyaofei_areas=[],liyaofei_status=new Map(),liyaofei_selected='',liyaofei_markers=[];
  let liyaofei_yaw=.47, liyaofei_pitch=-.12,liyaofei_orbit=.36,liyaofei_elev=.99,liyaofei_zoom=1.23;
  let liyaofei_drag=null, liyaofei_demoStart=null,liyaofei_visible=true;
  const liyaofei_eyes=new liyaofei_T.Vector3(0,1.76,8.8),liyaofei_center=new liyaofei_T.Vector3(0,.7,0);
  const liyaofei_proj=new liyaofei_T.Vector3(),liyaofei_ray=new liyaofei_T.Raycaster(),liyaofei_ndc=new liyaofei_T.Vector2();
  const liyaofei_signal=new AbortController(),liyaofei_listen=(liyaofei_node,liyaofei_type,liyaofei_cb)=>liyaofei_node.addEventListener(liyaofei_type,liyaofei_cb,{signal:liyaofei_signal.signal});
  const liyaofei_savedWalk=new liyaofei_T.Vector3(), liyaofei_defaultSize=new liyaofei_T.Vector3(35,5,23);
  const liyaofei_originals=new Map(),liyaofei_tints=new Map();
  let liyaofei_walkGrid = null;
  const liyaofei_walkOut = { x: 0, z: 0, blocked: false };
  function liyaofei_collectWalkObstacles() {
    const liyaofei_meshes = [];
    liyaofei_room.root.updateMatrixWorld(true);
    liyaofei_room.root.traverse(liyaofei_n => {
      if (!liyaofei_n.isMesh || !liyaofei_n.visible) return;
      const liyaofei_box = new liyaofei_T.Box3().setFromObject(liyaofei_n);
      if (liyaofei_box.isEmpty()) return;
      if (liyaofei_box.max.y < .22 || liyaofei_box.min.y > 2.25) return;
      liyaofei_meshes.push(liyaofei_n);
    });
    liyaofei_walkGrid = liyaofei_meshes.length ? liyaofei_createTriGrid(liyaofei_meshes, { cellSize: 1.4, minNormalY: -2 }) : null;
  }
  function liyaofei_slideArenaWalk(liyaofei_dx, liyaofei_dz) {
    const liyaofei_r = .55;
    let liyaofei_cx = liyaofei_eyes.x, liyaofei_cz = liyaofei_eyes.z;
    if (liyaofei_walkGrid && liyaofei_walkGrid.count) {
      liyaofei_walkGrid.syncVis();
      const liyaofei_len = Math.hypot(liyaofei_dx, liyaofei_dz);
      const liyaofei_steps = Math.max(1, Math.min(8, Math.ceil(liyaofei_len / .22)));
      const liyaofei_sx = liyaofei_dx / liyaofei_steps, liyaofei_sz = liyaofei_dz / liyaofei_steps;
      for (let liyaofei_i = 0; liyaofei_i < liyaofei_steps; liyaofei_i++) {
        const liyaofei_res = liyaofei_walkGrid.resolveCylinder(
          liyaofei_cx + liyaofei_sx, liyaofei_cz + liyaofei_sz,
          .22, 1.92, liyaofei_r, liyaofei_sx, liyaofei_sz, liyaofei_walkOut
        );
        liyaofei_cx = liyaofei_res.x;
        liyaofei_cz = liyaofei_res.z;
      }
    } else {
      liyaofei_cx += liyaofei_dx;
      liyaofei_cz += liyaofei_dz;
    }
    const liyaofei_size = liyaofei_bounds();
    const liyaofei_padX = liyaofei_code === 'run' ? .85 : 1.15;
    const liyaofei_padZ = liyaofei_code === 'run' ? .85 : 1.15;
    liyaofei_eyes.x = liyaofei_T.MathUtils.clamp(liyaofei_cx, -liyaofei_size.x * .5 + liyaofei_padX, liyaofei_size.x * .5 - liyaofei_padX);
    liyaofei_eyes.z = liyaofei_T.MathUtils.clamp(liyaofei_cz, -liyaofei_size.z * .5 + liyaofei_padZ, liyaofei_size.z * .5 - liyaofei_padZ);
  }
  const liyaofei_firstShot = liyaofei_code === 'basket' ? liyaofei_basket().state : null;
  let liyaofei_shot = null, liyaofei_demoBasket = null, liyaofei_demoSeconds = 0, liyaofei_shotClock = 0;
  const liyaofei_shootEye = new liyaofei_T.Vector3(), liyaofei_shootLook = new liyaofei_T.Vector3();
  const liyaofei_shootRotation = new liyaofei_T.Matrix4(), liyaofei_shootOrientation = new liyaofei_T.Quaternion();
  function liyaofei_mode() {return liyaofei_asset && !liyaofei_play ? 'model' : 'course';}
  function liyaofei_bounds() {return liyaofei_mode()==='model' ? liyaofei_asset.size : liyaofei_defaultSize;}
  function liyaofei_lightRoom() {
    // The overhead wash follows the master dimmer, independently of the campus plaza switch.
    const liyaofei_level = liyaofei_atmosphere.lightsEnabled ? liyaofei_atmosphere.lightLevel / 100 : 0;
    const liyaofei_fill = (.20 + .80 * liyaofei_level) * (liyaofei_software ? 1.12 : 1);
    const liyaofei_course = liyaofei_mode() === 'course';
    const liyaofei_field = liyaofei_course && liyaofei_code === 'run';
    // The open field needs more light than the reflective gallery floors. The off-axis ceiling wash
    // falls off across the court so the maple grain, green mat and charcoal rubber retain contrast.
    liyaofei_bounce.intensity = (liyaofei_field ? 3.6 : .74) * liyaofei_fill;
    const liyaofei_power = liyaofei_course ? liyaofei_ceilingPower[liyaofei_code] ?? 240 : 240;
    liyaofei_ceiling.intensity = liyaofei_power * liyaofei_fill;
  }
  function liyaofei_shootCamera(liyaofei_now) {
    const liyaofei_spot = liyaofei_shot.spot, liyaofei_target = liyaofei_shot.target;
    const liyaofei_distance = Math.hypot(liyaofei_target.x - liyaofei_spot.x, liyaofei_target.z - liyaofei_spot.z);
    const liyaofei_dx = (liyaofei_target.x - liyaofei_spot.x) / liyaofei_distance;
    const liyaofei_dz = (liyaofei_target.z - liyaofei_spot.z) / liyaofei_distance;
    // Eye sits behind and to the left of the shooting hand, keeping the rim and ball separately visible.
    const liyaofei_side = .47 * Math.min(1, liyaofei_camera.aspect / 1.12);
    const liyaofei_back = .43 + Math.max(0, .98 - liyaofei_camera.aspect) * 1.65;
    liyaofei_shootEye.set(liyaofei_spot.x - liyaofei_back * liyaofei_dx + liyaofei_side * liyaofei_dz, 1.94,
      liyaofei_spot.z - liyaofei_back * liyaofei_dz - liyaofei_side * liyaofei_dx);
    liyaofei_shootLook.set(liyaofei_target.x, liyaofei_target.y + .26, liyaofei_target.z);
    liyaofei_shootRotation.lookAt(liyaofei_shootEye, liyaofei_shootLook, liyaofei_camera.up);
    liyaofei_shootOrientation.setFromRotationMatrix(liyaofei_shootRotation);
    if (!liyaofei_shotClock) {
      // Start at the line: even the first interactive frame includes the shooting hand and hoop.
      liyaofei_camera.position.copy(liyaofei_shootEye);
      liyaofei_camera.position.x -= .38 * liyaofei_dx;
      liyaofei_camera.position.z -= .38 * liyaofei_dz;
      liyaofei_camera.quaternion.copy(liyaofei_shootOrientation);
      liyaofei_camera.fov = 64;
    }
    const liyaofei_dt = liyaofei_shotClock ? Math.min(.12, Math.max(0, (liyaofei_now - liyaofei_shotClock) / 1000)) : 1 / 60;
    liyaofei_shotClock = liyaofei_now;
    const liyaofei_blend = liyaofei_motion.matches ? 1 : -Math.expm1(-10 * liyaofei_dt);
    liyaofei_camera.position.lerp(liyaofei_shootEye, liyaofei_blend);
    liyaofei_camera.quaternion.slerp(liyaofei_shootOrientation, liyaofei_blend);
    liyaofei_camera.near = .055;
    liyaofei_camera.fov += (60 - liyaofei_camera.fov) * liyaofei_blend;
    liyaofei_camera.updateProjectionMatrix();
    liyaofei_camera.updateMatrixWorld(true);
    return liyaofei_camera.position.distanceToSquared(liyaofei_shootEye) > 1e-6 ||
      liyaofei_camera.quaternion.angleTo(liyaofei_shootOrientation) > .001 || Math.abs(60 - liyaofei_camera.fov) > .01;
  }
  function liyaofei_syncCamera(liyaofei_now){
    if (liyaofei_play && liyaofei_shot) return liyaofei_shootCamera(liyaofei_now);
    const liyaofei_size=liyaofei_bounds();
    if(liyaofei_play){
      const liyaofei_positions={run:[[13,13,20],[0,.3,1]],badminton:[[-4,6.6,14],[-6.8,1,0]],gym:[[1.5,3.3,4.8],[-4,1.3,-2.6]]};
      const [liyaofei_eye,liyaofei_at]=liyaofei_positions[liyaofei_code];
      liyaofei_camera.position.set(...liyaofei_eye); liyaofei_camera.lookAt(...liyaofei_at);
    }else if(liyaofei_view==='walk'){
      liyaofei_camera.position.copy(liyaofei_eyes); liyaofei_camera.rotation.order='YXZ'; liyaofei_camera.rotation.set(liyaofei_pitch,liyaofei_yaw,0,'YXZ');
    }else{
      const liyaofei_radius=Math.hypot(liyaofei_size.x,liyaofei_size.z)*.5+liyaofei_size.y*.25;
      const liyaofei_half=Math.atan(Math.tan(Math.PI*42/360)*Math.min(1,liyaofei_camera.aspect));
      const liyaofei_dist=liyaofei_radius/Math.sin(liyaofei_half)/liyaofei_zoom;
      liyaofei_camera.position.set(liyaofei_dist*Math.sin(liyaofei_orbit)*Math.cos(liyaofei_elev),liyaofei_dist*Math.sin(liyaofei_elev),liyaofei_dist*Math.cos(liyaofei_orbit)*Math.cos(liyaofei_elev)).add(liyaofei_center);
      liyaofei_camera.lookAt(liyaofei_center);
    }
    liyaofei_camera.updateMatrixWorld(true);
  }
  function liyaofei_paintMarkers(){
    for(const {node:liyaofei_node,position:liyaofei_p} of liyaofei_markers){
      liyaofei_proj.copy(liyaofei_p).project(liyaofei_camera);
      liyaofei_node.hidden=liyaofei_play||liyaofei_proj.z<=-1||liyaofei_proj.z>=1||Math.abs(liyaofei_proj.x)>.95||Math.abs(liyaofei_proj.y)>.91;
      if(!liyaofei_node.hidden){liyaofei_node.style.left=(liyaofei_proj.x*50+50)+'%';liyaofei_node.style.top=(50-liyaofei_proj.y*50)+'%';}
    }
  }
  const liyaofei_quality = liyaofei_createQuality(liyaofei_stage.parentElement, liyaofei_resize);
  function liyaofei_draw(liyaofei_now){
    liyaofei_dirty=0;if(liyaofei_dead||document.hidden||!liyaofei_visible)return;
    if(liyaofei_demoStart!==null){
      const liyaofei_elapsed=liyaofei_now-liyaofei_demoStart, liyaofei_t=(liyaofei_elapsed%1500)/1500;
      if (liyaofei_demoBasket && liyaofei_elapsed < 2600) {
        const liyaofei_seconds = Math.max(liyaofei_demoSeconds, liyaofei_elapsed / 1000);
        if (liyaofei_demoSeconds < .65) {
          liyaofei_demoBasket.step(Math.min(liyaofei_seconds, .65) - liyaofei_demoSeconds);
          if (liyaofei_seconds >= .65) liyaofei_demoBasket.act('release');
        }
        liyaofei_demoBasket.step(liyaofei_seconds - Math.max(.65, liyaofei_demoSeconds));
        liyaofei_demoSeconds = liyaofei_seconds;
        liyaofei_room.animate(liyaofei_demoBasket.state);
        liyaofei_queue();
      } else if (!liyaofei_demoBasket && liyaofei_elapsed < 4500) {
        liyaofei_room.animate({hits:Math.floor(liyaofei_elapsed/480),stepAge:liyaofei_elapsed%480,side:Math.floor(liyaofei_elapsed/480)%2?'left':'right',flight:liyaofei_t*1.5,landed:true,beat:liyaofei_t,charge:Math.sin(Math.PI*liyaofei_t)*.8,charging:liyaofei_t<.9});
        liyaofei_queue();
      } else { liyaofei_room.animate(); liyaofei_demoStart = liyaofei_demoBasket = null; }
    }
    const liyaofei_cameraBusy = liyaofei_syncCamera(liyaofei_now);
    if (liyaofei_shot || liyaofei_demoBasket) {
      liyaofei_room.liyaofei_faceBasketCamera(liyaofei_camera, liyaofei_stage.clientWidth, liyaofei_stage.clientHeight, liyaofei_play);
    }
    liyaofei_atmosphere.update(liyaofei_now);
    liyaofei_lightRoom();
    liyaofei_renderer.render(liyaofei_world, liyaofei_camera);
    if (!liyaofei_play) liyaofei_paintMarkers();
    liyaofei_quality.sample(liyaofei_now, Boolean(liyaofei_shot || liyaofei_demoBasket || liyaofei_cameraBusy || liyaofei_drag || liyaofei_pinch));
    if(liyaofei_atmosphere.transitioning || liyaofei_cameraBusy)liyaofei_queue();
  }
  function liyaofei_queue(){if(!liyaofei_dead&&!liyaofei_dirty)liyaofei_dirty=requestAnimationFrame(liyaofei_draw);}
  function liyaofei_resize(){
    const liyaofei_w=liyaofei_stage.clientWidth,liyaofei_h=liyaofei_stage.clientHeight;if(!liyaofei_w||!liyaofei_h)return;
    liyaofei_renderer.setPixelRatio(liyaofei_quality.dpr((liyaofei_software || (liyaofei_igpu && liyaofei_quality.automatic)) ? 1 : 1.5)); liyaofei_renderer.setSize(liyaofei_w,liyaofei_h,false);
    liyaofei_camera.aspect=liyaofei_w/liyaofei_h;liyaofei_camera.updateProjectionMatrix();liyaofei_queue();
  }
  function liyaofei_mark(liyaofei_kind,liyaofei_id,liyaofei_label,liyaofei_pos,liyaofei_short){
    const liyaofei_b=document.createElement('button');liyaofei_b.type='button';liyaofei_b.hidden=true;liyaofei_b.dataset[liyaofei_kind]=liyaofei_id;
    liyaofei_b.setAttribute('aria-label',liyaofei_label);liyaofei_b.title=liyaofei_label;liyaofei_b.textContent=liyaofei_short;
    if(liyaofei_kind==='area'){liyaofei_b.setAttribute('aria-pressed',String(liyaofei_id===liyaofei_selected));liyaofei_b.style.setProperty('--liyaofei_pin',liyaofei_colors[liyaofei_status.get(liyaofei_id)]||liyaofei_colors.unknown);}
    liyaofei_layer.append(liyaofei_b);liyaofei_markers.push({node:liyaofei_b,position:liyaofei_pos});
  }
  function liyaofei_setAreas(liyaofei_list,liyaofei_colorsById,liyaofei_active) {
    liyaofei_areas=liyaofei_list;liyaofei_status=liyaofei_colorsById;liyaofei_selected=liyaofei_active;
    const liyaofei_zones=liyaofei_room.setAreas(liyaofei_list,liyaofei_status,liyaofei_active);
    liyaofei_layer.replaceChildren();liyaofei_markers=[];
    if(liyaofei_mode()==='course'){
      liyaofei_list.forEach((liyaofei_a,liyaofei_i)=>liyaofei_mark('area',String(liyaofei_a.id),liyaofei_a.name,liyaofei_zones[liyaofei_i].position.clone().add(new liyaofei_T.Vector3(0,.42,0)),String(liyaofei_i+1)));
      for(const [liyaofei_id,liyaofei_pos] of liyaofei_room.spots){const liyaofei_name=liyaofei_options.facilities.find(liyaofei_f=>liyaofei_f[0]===liyaofei_id)?.[1];liyaofei_mark('facility',liyaofei_id,liyaofei_name,liyaofei_pos,liyaofei_name);}
    }else{
      const liyaofei_boxes=new Map();
      for(const liyaofei_m of liyaofei_asset.meshes){
        const liyaofei_id=liyaofei_m.userData.liyaofei_areaId;
        if(!liyaofei_status.has(liyaofei_id))continue;
        if(!liyaofei_boxes.has(liyaofei_id))liyaofei_boxes.set(liyaofei_id,new liyaofei_T.Box3());
        liyaofei_boxes.get(liyaofei_id).union(new liyaofei_T.Box3().setFromObject(liyaofei_m));
        if(!liyaofei_originals.has(liyaofei_m)){
          liyaofei_originals.set(liyaofei_m,liyaofei_m.material);
          const liyaofei_clone=liyaofei_mat=>liyaofei_mat.clone();
          liyaofei_m.material=Array.isArray(liyaofei_m.material)?liyaofei_m.material.map(liyaofei_clone):liyaofei_clone(liyaofei_m.material);
          liyaofei_tints.set(liyaofei_m,[].concat(liyaofei_m.material));
        }
        for(const liyaofei_mat of liyaofei_tints.get(liyaofei_m)){
          liyaofei_mat.emissive?.set(liyaofei_colors[liyaofei_status.get(liyaofei_id)]||liyaofei_colors.unknown);
          liyaofei_mat.emissiveIntensity=liyaofei_id === liyaofei_active ? .48 : .18;
        }
      }
      liyaofei_list.forEach((liyaofei_a,liyaofei_i)=>{
        const liyaofei_id=String(liyaofei_a.id),liyaofei_box=liyaofei_boxes.get(liyaofei_id);if(!liyaofei_box)return;
        const liyaofei_p=liyaofei_box.getCenter(new liyaofei_T.Vector3());liyaofei_p.y=liyaofei_box.max.y+.24;
        liyaofei_mark('area',liyaofei_id,liyaofei_a.name,liyaofei_p,String(liyaofei_i+1));
      });
    }
    liyaofei_queue();
  }
  function liyaofei_resetWalk(){liyaofei_yaw=0;liyaofei_pitch=-.11;liyaofei_eyes.set(liyaofei_center.x,liyaofei_mode()==='model'?Math.max(.6,liyaofei_bounds().y*.28):1.75,liyaofei_center.z+liyaofei_bounds().z*.4);}
  function liyaofei_move(liyaofei_dir){
    if(liyaofei_play)return;
    if(liyaofei_view==='walk'){
      const liyaofei_d=liyaofei_dir==='forward'?.85:liyaofei_dir==='back'?-.85:0,liyaofei_side=liyaofei_dir==='right'?.65:liyaofei_dir==='left'?-.65:0;
      const liyaofei_dx = -Math.sin(liyaofei_yaw)*liyaofei_d + Math.cos(liyaofei_yaw)*liyaofei_side;
      const liyaofei_dz = -Math.cos(liyaofei_yaw)*liyaofei_d - Math.sin(liyaofei_yaw)*liyaofei_side;
      if (liyaofei_mode() === 'course' && liyaofei_walkGrid?.count) liyaofei_slideArenaWalk(liyaofei_dx, liyaofei_dz);
      else {
        liyaofei_eyes.x += liyaofei_dx; liyaofei_eyes.z += liyaofei_dz;
        const liyaofei_size=liyaofei_bounds(); liyaofei_eyes.x=liyaofei_T.MathUtils.clamp(liyaofei_eyes.x,-liyaofei_size.x*.47-.5,liyaofei_size.x*.47+.5);liyaofei_eyes.z=liyaofei_T.MathUtils.clamp(liyaofei_eyes.z,-liyaofei_size.z*.47-.5,liyaofei_size.z*.47+.5);
      }
    }else{
      if(liyaofei_dir==='left')liyaofei_orbit-=.14;if(liyaofei_dir==='right')liyaofei_orbit+=.14;
      if(liyaofei_dir==='forward'||liyaofei_dir==='back')liyaofei_zoom=liyaofei_T.MathUtils.clamp(liyaofei_zoom*(liyaofei_dir==='forward'?1.12:1/1.12),.65,2.5);
    }
    liyaofei_queue();
  }
  let liyaofei_pinch = 0;
  const liyaofei_span = ([liyaofei_a, liyaofei_b]) => Math.hypot(liyaofei_a.clientX - liyaofei_b.clientX, liyaofei_a.clientY - liyaofei_b.clientY);
  liyaofei_canvas.addEventListener('touchstart', liyaofei_e => {
    if (liyaofei_play || liyaofei_view === 'walk' || liyaofei_e.touches.length !== 2) return;
    liyaofei_e.preventDefault();
    liyaofei_drag = null;
    liyaofei_pinch = liyaofei_span(liyaofei_e.touches);
  }, {passive:false, signal:liyaofei_signal.signal});
  liyaofei_canvas.addEventListener('touchmove', liyaofei_e => {
    if (liyaofei_play || liyaofei_view === 'walk' || !liyaofei_pinch || liyaofei_e.touches.length !== 2) return;
    liyaofei_e.preventDefault();
    const liyaofei_next = liyaofei_span(liyaofei_e.touches);
    liyaofei_zoom = liyaofei_T.MathUtils.clamp(liyaofei_zoom * liyaofei_next / liyaofei_pinch, .65, 2.5);
    liyaofei_pinch = liyaofei_next;
    liyaofei_queue();
  }, {passive:false, signal:liyaofei_signal.signal});
  for (const liyaofei_event of ['touchend','touchcancel']) liyaofei_listen(liyaofei_canvas,liyaofei_event,()=>{liyaofei_pinch=0;});
  liyaofei_listen(liyaofei_canvas,'pointerdown',liyaofei_e=>{
    if(liyaofei_play||!liyaofei_e.isPrimary||liyaofei_e.button!==0)return;
    liyaofei_drag={id:liyaofei_e.pointerId,x:liyaofei_e.clientX,y:liyaofei_e.clientY,sx:liyaofei_e.clientX,sy:liyaofei_e.clientY,moved:false};liyaofei_canvas.setPointerCapture(liyaofei_e.pointerId);
  });
  liyaofei_listen(liyaofei_canvas,'pointermove',liyaofei_e=>{
    if(!liyaofei_drag||liyaofei_drag.id!==liyaofei_e.pointerId)return;
    const liyaofei_dx=liyaofei_e.clientX-liyaofei_drag.x,liyaofei_dy=liyaofei_e.clientY-liyaofei_drag.y;
    if(Math.hypot(liyaofei_e.clientX-liyaofei_drag.sx,liyaofei_e.clientY-liyaofei_drag.sy)>5)liyaofei_drag.moved=true;
    if(!liyaofei_drag.moved)return;
    if(liyaofei_view==='walk'){liyaofei_yaw-=liyaofei_dx*.006;liyaofei_pitch=liyaofei_T.MathUtils.clamp(liyaofei_pitch-liyaofei_dy*.006,-1.08,1.08);}
    else {liyaofei_orbit-=liyaofei_dx*.008;liyaofei_elev=liyaofei_T.MathUtils.clamp(liyaofei_elev+liyaofei_dy*.006,.34,1.52);}
    liyaofei_drag.x=liyaofei_e.clientX;liyaofei_drag.y=liyaofei_e.clientY;liyaofei_queue();
  });
  liyaofei_listen(liyaofei_canvas,'pointerup',liyaofei_e=>{
    if(!liyaofei_drag||liyaofei_drag.id!==liyaofei_e.pointerId)return;
    const liyaofei_tap=!liyaofei_drag.moved;liyaofei_drag=null;if(!liyaofei_tap)return;
    const liyaofei_rect=liyaofei_canvas.getBoundingClientRect();
    liyaofei_ndc.set(2*(liyaofei_e.clientX-liyaofei_rect.left)/liyaofei_rect.width-1,1-2*(liyaofei_e.clientY-liyaofei_rect.top)/liyaofei_rect.height);
    liyaofei_ray.setFromCamera(liyaofei_ndc,liyaofei_camera);
    const liyaofei_hit=liyaofei_ray.intersectObject(liyaofei_mode()==='model'?liyaofei_asset.root:liyaofei_room.root,true)[0];
    for(let liyaofei_n=liyaofei_hit?.object;liyaofei_n;liyaofei_n=liyaofei_n.parent){
      if(liyaofei_n.userData.liyaofei_areaId){liyaofei_onPick('area',liyaofei_n.userData.liyaofei_areaId);break;}
      if(liyaofei_n.userData.liyaofei_facility){liyaofei_onPick('facility',liyaofei_n.userData.liyaofei_facility);break;}
    }
  });
  liyaofei_listen(liyaofei_canvas,'pointercancel',()=>{liyaofei_drag=null;});
  liyaofei_listen(liyaofei_canvas,'keydown',liyaofei_e=>{
    const liyaofei_k={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'}[liyaofei_e.code];
    if(liyaofei_k&&!liyaofei_play){liyaofei_e.preventDefault();liyaofei_move(liyaofei_k);}
  });
  const liyaofei_ro=new ResizeObserver(liyaofei_resize);liyaofei_ro.observe(liyaofei_stage);
  const liyaofei_io=new IntersectionObserver(([liyaofei_entry])=>{liyaofei_visible=liyaofei_entry.isIntersecting;if(liyaofei_visible)liyaofei_queue();});liyaofei_io.observe(liyaofei_stage);
  liyaofei_listen(document,'visibilitychange',liyaofei_queue);
  liyaofei_listen(liyaofei_canvas,'webglcontextlost',liyaofei_e=>{liyaofei_e.preventDefault();liyaofei_onLost();});
  function liyaofei_show(){
    const liyaofei_model=liyaofei_mode()==='model';liyaofei_room.root.visible=!liyaofei_model;
    if(liyaofei_asset)liyaofei_asset.root.visible=liyaofei_model;
    liyaofei_center.set(0,liyaofei_model?liyaofei_asset.size.y/2:.7,0);
    liyaofei_setAreas(liyaofei_areas,liyaofei_status,liyaofei_selected);
  }
  liyaofei_resetWalk();liyaofei_resize();
  liyaofei_atmosphere.liyaofei_prepareLightPrograms(liyaofei_camera);
  // The Blender cutaway diorama replaces the procedural room as soon as it is available.
  liyaofei_room.loadDiorama(liyaofei_signal.signal).then(liyaofei_ok=>{
    if(!liyaofei_ok||liyaofei_dead)return;
    const liyaofei_mats={};
    liyaofei_room.root.traverse(liyaofei_n=>{if(liyaofei_n.isMesh)for(const liyaofei_m of [].concat(liyaofei_n.material||[]))liyaofei_mats[liyaofei_m.name||liyaofei_m.uuid]=liyaofei_m;});
    liyaofei_atmosphere.registerMaterials(liyaofei_mats);
    liyaofei_collectWalkObstacles();
    liyaofei_show();liyaofei_queue();
  }).catch(()=>{/* keep the procedural room */});
  return {
    setAreas:liyaofei_setAreas,move:liyaofei_move,
    get atmosphere(){return liyaofei_atmosphere.mode;},
    get lightsEnabled(){return liyaofei_atmosphere.lightsEnabled;},
    get lightLevel(){return liyaofei_atmosphere.lightLevel;},
    setAtmosphere(liyaofei_mode){liyaofei_atmosphere.set(liyaofei_mode);liyaofei_queue();return liyaofei_atmosphere.mode;},
    setLightsEnabled(liyaofei_on){const liyaofei_v=liyaofei_atmosphere.setLightsEnabled(liyaofei_on);liyaofei_queue();return liyaofei_v;},
    setLightLevel(liyaofei_lvl){const liyaofei_v=liyaofei_atmosphere.setLightLevel(liyaofei_lvl);liyaofei_queue();return liyaofei_v;},
    setView(liyaofei_next){liyaofei_view=liyaofei_next;liyaofei_queue();},
    async load(liyaofei_cfg,liyaofei_abort){
      const liyaofei_loaded=await liyaofei_loadGlb(liyaofei_cfg,liyaofei_abort);
      if(liyaofei_dead){liyaofei_releaseModel(liyaofei_loaded.root);return;}
      // Inspect the uploaded geometry at a readable scale independently of its placement on the campus map.
      const liyaofei_r=liyaofei_loaded.root;liyaofei_r.rotation.y=liyaofei_T.MathUtils.degToRad(Number(liyaofei_cfg.yaw)||0);liyaofei_r.updateMatrixWorld(true);
      const liyaofei_box=new liyaofei_T.Box3().setFromObject(liyaofei_r), liyaofei_size=liyaofei_box.getSize(new liyaofei_T.Vector3()),liyaofei_mid=liyaofei_box.getCenter(new liyaofei_T.Vector3());
      const liyaofei_scale=26/Math.max(liyaofei_size.x,liyaofei_size.y,liyaofei_size.z,.0001);
      liyaofei_r.scale.setScalar(liyaofei_scale);liyaofei_r.position.set(-liyaofei_mid.x*liyaofei_scale,-liyaofei_box.min.y*liyaofei_scale,-liyaofei_mid.z*liyaofei_scale);liyaofei_r.updateMatrixWorld(true);
      liyaofei_asset={...liyaofei_loaded,size:liyaofei_size.multiplyScalar(liyaofei_scale)};liyaofei_world.add(liyaofei_r);liyaofei_show();liyaofei_resetWalk();
    },
    play(liyaofei_active) {
      liyaofei_demoStart = liyaofei_demoBasket = null;
      if (liyaofei_active && !liyaofei_play) liyaofei_savedWalk.copy(liyaofei_eyes);
      if (!liyaofei_active && liyaofei_play) liyaofei_eyes.copy(liyaofei_savedWalk);
      liyaofei_play = liyaofei_active;
      liyaofei_shot = liyaofei_active ? liyaofei_firstShot : null;
      liyaofei_shotClock = 0;
      if (!liyaofei_active && liyaofei_code === 'basket') {
        liyaofei_camera.fov = liyaofei_normalFov;
        liyaofei_camera.near = liyaofei_normalNear;
        liyaofei_camera.updateProjectionMatrix();
      }
      liyaofei_room.animate(liyaofei_shot);
      liyaofei_show();
    },
    gameFrame(liyaofei_state) {
      if (!liyaofei_play || liyaofei_code !== 'basket' || !liyaofei_state?.ball) return;
      // The HUD runs on the game clock. An unchanged ready pose needs no WebGL pass.
      if (liyaofei_shot?.phase === 'ready' && liyaofei_state.phase === 'ready' &&
          !liyaofei_shot.charging && !liyaofei_state.charging && !liyaofei_shot.pulse && !liyaofei_shot.boardPulse &&
          liyaofei_shot.aim === liyaofei_state.aim && liyaofei_shot.spot === liyaofei_state.spot) return;
      liyaofei_shot = liyaofei_state;
      liyaofei_room.animate(liyaofei_state);
      liyaofei_queue();
    },
    demo() {
      if (liyaofei_play) return;
      if (liyaofei_code === 'basket') {
        liyaofei_demoBasket = liyaofei_basket();
        liyaofei_demoBasket.act('hold');
        liyaofei_demoSeconds = 0;
      }
      liyaofei_demoStart = performance.now();
      liyaofei_queue();
    },
    dispose(){
      if(liyaofei_dead)return;liyaofei_dead=true;cancelAnimationFrame(liyaofei_dirty);liyaofei_signal.abort();liyaofei_ro.disconnect();liyaofei_io.disconnect();liyaofei_layer.replaceChildren();
      for(const [liyaofei_mesh,liyaofei_original] of liyaofei_originals){for(const liyaofei_mat of liyaofei_tints.get(liyaofei_mesh))liyaofei_mat.dispose();liyaofei_mesh.material=liyaofei_original;}
      liyaofei_quality.dispose();
      liyaofei_bounce.dispose();
      liyaofei_ceiling.dispose();
      liyaofei_room.liyaofei_disposeBasket();
      liyaofei_releaseModel(liyaofei_room.root);if(liyaofei_asset)liyaofei_releaseModel(liyaofei_asset.root);liyaofei_atmosphere.dispose();liyaofei_renderer.dispose();
    }
  };
}
