// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-16 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
import { liyaofei_createQuality } from './liyaofei_quality.js';
// 李垚飞 · 24001010723 · 2026-12-06
// 8 分区灯控、中央三层喷泉、悬浮微光粒子、屋顶平滑「掀顶透视 (Roof-Lift Cutaway)」、
// 实时 3D 场馆余量垫块、全屏 3.85x 超近距缩放/右键平移与电影自动巡航。
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';
import { liyaofei_buildSite, liyaofei_glowRing } from './model.js';
import { liyaofei_createOrbit, liyaofei_createGestures, liyaofei_orbitCenter, liyaofei_focusShots, liyaofei_cutawayShots } from './orbit.js';
import { liyaofei_createAtmosphereController, liyaofei_isSoftwareRenderer, liyaofei_probeGpuTier } from './liyaofei_lighting.js';
import { liyaofei_createFountainJets, liyaofei_fountainLayout } from './liyaofei_fountain.js';
import { liyaofei_createRoam } from './liyaofei_roam.js';

const liyaofei_SITE_GLB = 'assets/models/liyaofei_campus_site.glb';
const liyaofei_roamModes = new Set(['orbit', 'fpv', 'tpv', 'drone']);
const liyaofei_roamStops = new Set(['fountain', 'library', 'library-2f', 'fitness', 'fitness-2f', 'dance', 'badminton', 'track', 'canteen', 'amphitheater']);
const liyaofei_roamRooms = new Set(['fitness-center', 'badminton-hall', 'dance']);
const liyaofei_roamKeys = Object.freeze({
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'fast', ShiftRight: 'fast', KeyQ: 'up', KeyE: 'down',
});
const liyaofei_roamActions = new Set(Object.values(liyaofei_roamKeys));
const liyaofei_LANDMARK_XZ = Object.freeze({
  plaza: liyaofei_fountainLayout.liyaofei_center, gate: [0, 9.65], library: [0, -7.40],
  teaching: [-9.10, -4.60], 'teaching-east': [9.10, -4.60], dance: [-9.10, 3.15],
  canteen: [9.90, 2.75], amphitheater: [-9.20, 7.90], clocktower: [9.10, -0.90],
});
const liyaofei_VENUE_POS = Object.freeze({
  track: [-3.35, -1.10],
  'basketball-court': [3.72, 2.39],
  'badminton-hall': [3.32, -2.38],
  'fitness-center': [-3.80, 3.15],
});

// Fixed campus lighting rig (v6.1: streamlined to 6 local PointLights + 0 SpotLights — exact 5 ws1 indoor-fill + 1 warm Fountain light, cutting fragment ALU ~68% with batched glow/pool shaders!)
const liyaofei_SPOT_RIGS = [
  // East Track 4 high-mast stadium floodlights (volumetric beams + emissive heads + warm turf washes, 0 SpotLight shader loops)
  ...[[-6.40, 1.38, -3.05], [-0.30, 1.38, -3.05], [-6.40, 1.38, 0.85], [-0.30, 1.38, 0.85]].map(([x, y, z]) => ({
    from: new liyaofei_T.Vector3(x, y, z),
    to: new liyaofei_T.Vector3(-3.35 + (x > -3.35 ? 0.65 : -0.65), 0.08, -1.10 + (z > -1.10 ? 0.35 : -0.35)),
    radius: 0.78, power: 24, distance: 16, zone: 'track', color: 0xffe4b4, peak: 0.11, noLight: true,
  })),
  // West Basketball 4 dual-arm court masts (volumetric beams + emissive lamps + warm ground pool, zero extra SpotLight shader loops)
  ...[[1.36, 1.06, 0.93], [6.08, 1.06, 0.93], [1.36, 1.06, 3.85], [6.08, 1.06, 3.85]].map(([x, y, z]) => ({
    from: new liyaofei_T.Vector3(x, y, z),
    to: new liyaofei_T.Vector3(3.72 + (x > 3.72 ? 0.55 : -0.55), 0.08, 2.39 + (z > 2.39 ? 0.25 : -0.25)),
    radius: 0.62, power: 16, distance: 12, zone: 'basketball', color: 0xffdfa2, peak: 0.09, noLight: true,
  })),
];

const liyaofei_POINT_RIGS = [
  ...['library', 'teaching', 'teaching-east', 'dance'].map(liyaofei_id => {
    const [liyaofei_x, liyaofei_z] = liyaofei_LANDMARK_XZ[liyaofei_id];
    const liyaofei_isLib = liyaofei_id === 'library';
    const liyaofei_isTeach = liyaofei_id === 'teaching' || liyaofei_id === 'teaching-east';
    return { zone: liyaofei_isTeach ? 'teaching' : liyaofei_id,
      pos: new liyaofei_T.Vector3(liyaofei_x, liyaofei_isLib ? 1.55 : 1.35, liyaofei_z), color: 0xffda99,
      power: liyaofei_isLib ? 16.5 : 9.5, distance: liyaofei_isLib ? 7.4 : 5.2,
      liyaofei_fillRange: liyaofei_id === 'dance' ? 2.6 : 0,
      noLight: liyaofei_isTeach || liyaofei_isLib,
      poolRadius: liyaofei_isLib ? 2.8 : (liyaofei_isTeach ? 2.1 : 0),
      poolY: liyaofei_isLib ? 0.448 : 0.09, poolPeak: liyaofei_isLib ? 0.24 : 0.16 };
  }),
  // East Track stadium warm turf washes (batched ground decals — zero SpotLight fragment loop)
  { pos: new liyaofei_T.Vector3(-4.55, 0.90, -1.10), color: 0xffe4b2, power: 0, zone: 'track', poolRadius: 2.35, poolY: 0.094, poolPeak: 0.15, noLight: true },
  { pos: new liyaofei_T.Vector3(-2.15, 0.90, -1.10), color: 0xffe4b2, power: 0, zone: 'track', poolRadius: 2.35, poolY: 0.094, poolPeak: 0.15, noLight: true },
  // West Basketball warm court center wash (ground pool decal — zero extra PointLight cost)
  { pos: new liyaofei_T.Vector3(3.72, 1.28, 2.39), color: 0xffe1a8, power: 9.0, distance: 7.4, zone: 'basketball', poolRadius: 2.45, poolY: 0.092, poolPeak: 0.16, noLight: true },
  // Badminton Hall 2 warm indoor architectural lights + entrance canopy wash
  { pos: new liyaofei_T.Vector3(2.18, 0.96, -2.38), color: 0xffd592, power: 11.5, distance: 6.5, zone: 'badminton', poolRadius: 1.75, poolY: 0.188, poolPeak: 0.20, liyaofei_fillRange: 2.8 },
  { pos: new liyaofei_T.Vector3(4.46, 0.96, -2.38), color: 0xffd592, power: 11.5, distance: 6.5, zone: 'badminton', poolRadius: 1.75, poolY: 0.188, poolPeak: 0.20, liyaofei_fillRange: 2.8 },
  { pos: new liyaofei_T.Vector3(3.37, 0.68, -0.72), color: 0xffd99e, power: 5.0, distance: 4.4, zone: 'badminton', poolRadius: 1.10, poolY: 0.090, poolPeak: 0.18, noLight: true },
  // Fitness Center 2 double-height indoor lights + front glass terrace glow
  { pos: new liyaofei_T.Vector3(-4.62, 0.90, 3.15), color: 0xffcf88, power: 10.5, distance: 6.2, zone: 'fitness', poolRadius: 1.55, poolY: 0.205, poolPeak: 0.14, liyaofei_fillRange: 2.6 },
  { pos: new liyaofei_T.Vector3(-2.98, 0.90, 3.15), color: 0xffcf88, power: 10.5, distance: 6.2, zone: 'fitness', poolRadius: 1.55, poolY: 0.205, poolPeak: 0.14, liyaofei_fillRange: 2.6 },
  { pos: new liyaofei_T.Vector3(-2.90, 0.60, 4.48), color: 0xffd796, power: 4.5, distance: 4.0, zone: 'fitness', poolRadius: 1.05, poolY: 0.090, poolPeak: 0.24, noLight: true },
  // Plaza central fountain real PointLight + promenade/gate/new-campus zero-light ground pools
  { pos: new liyaofei_T.Vector3(0, 1.25, liyaofei_LANDMARK_XZ.plaza[1]), color: 0xffe2a6, power: 11.5, distance: 7.2, zone: 'plaza' },
  { pos: new liyaofei_T.Vector3(0.42, 1.10, 0.55), color: 0xffdba0, power: 7.5, distance: 6.2, zone: 'plaza', poolRadius: 1.85, poolY: 0.088, poolPeak: 0.24, noLight: true },
  { pos: new liyaofei_T.Vector3(0, 0.95, liyaofei_LANDMARK_XZ.gate[1]), color: 0xffdba0, power: 6.5, distance: 5.2, zone: 'plaza', poolRadius: 1.55, poolY: 0.088, poolPeak: 0.24, noLight: true },
  { pos: new liyaofei_T.Vector3(0.42, 0.95, -2.65), color: 0xffdba0, power: 6.0, distance: 5.2, zone: 'plaza', poolRadius: 1.45, poolY: 0.088, poolPeak: 0.20, noLight: true },
  // Soft warm ground washes for new v6.1 campus zones (zero extra shader lights)
  { pos: new liyaofei_T.Vector3(9.90, 0.90, 2.75), color: 0xffd896, power: 0, zone: 'plaza', poolRadius: 2.60, poolY: 0.090, poolPeak: 0.18, noLight: true },
  { pos: new liyaofei_T.Vector3(-9.20, 0.80, 7.90), color: 0xffd690, power: 0, zone: 'dance', poolRadius: 2.40, poolY: 0.090, poolPeak: 0.18, noLight: true },
  { pos: new liyaofei_T.Vector3(9.60, 0.85, 7.75), color: 0xffe1a6, power: 0, zone: 'basketball', poolRadius: 2.50, poolY: 0.090, poolPeak: 0.15, noLight: true },
  { pos: new liyaofei_T.Vector3(9.10, 0.95, -0.90), color: 0xffdc98, power: 0, zone: 'plaza', poolRadius: 1.80, poolY: 0.090, poolPeak: 0.22, noLight: true },
  // 12 Architectural Garden Bollard soft ground pools (zero extra shader lights, pure additive decals)
  ...[
    [-0.22, 1.45], [1.05, 1.45], [-0.22, 4.25], [1.05, 4.25], [0.08, -0.35], [1.05, -0.55],
    [-1.45, 2.02], [6.55, 0.30], [-3.85, 1.48], [3.40, 0.56], [0.08, -3.65], [1.05, -3.65],
  ].map(([x, z]) => ({
    pos: new liyaofei_T.Vector3(x, 0.45, z), color: 0xffd590, power: 0, zone: 'plaza', poolRadius: 0.56, poolY: 0.088, poolPeak: 0.28, noLight: true,
  })),
];

// Native zero-light additive glow halos for floodlights, fountain crown, South Gate piers, library chandeliers & bollards
const liyaofei_GLOW_RIGS = [
  // Track 4 stadium floodlight heads
  ...[[-6.40, 1.42, -3.05], [-0.30, 1.42, -3.05], [-6.40, 1.42, 0.85], [-0.30, 1.42, 0.85]].map(([x, y, z]) => ({
    pos: new liyaofei_T.Vector3(x, y, z), scale: 1.55, color: 0xffe8bd, opacity: 0.72, zone: 'track', kind: 'flood',
  })),
  // Basketball 4 dual-arm flood heads
  ...[[1.36, 1.09, 0.93], [6.08, 1.09, 0.93], [1.36, 1.09, 3.85], [6.08, 1.09, 3.85]].map(([x, y, z]) => ({
    pos: new liyaofei_T.Vector3(x, y, z), scale: 1.05, color: 0xffdfa4, opacity: 0.58, zone: 'basketball', kind: 'lamp',
  })),
  // Fountain central golden sculpture glow + basin uplight bloom
  { pos: new liyaofei_T.Vector3(0, 1.05, 5.85), scale: 2.35, color: 0xffd892, opacity: 0.46, zone: 'plaza', kind: 'lamp' },
  // South Gate central arch keystone & pier uplight blooms
  { pos: new liyaofei_T.Vector3(0, 1.92, 9.65), scale: 1.45, color: 0xffd896, opacity: 0.36, zone: 'plaza', kind: 'lamp' },
  { pos: new liyaofei_T.Vector3(-0.99, 0.42, 9.92), scale: 0.78, color: 0xffd286, opacity: 0.38, zone: 'plaza', kind: 'lamp' },
  { pos: new liyaofei_T.Vector3(0.99, 0.42, 9.92), scale: 0.78, color: 0xffd286, opacity: 0.38, zone: 'plaza', kind: 'lamp' },
  // Chongshi Library atrium chandelier cluster warm bloom
  { pos: new liyaofei_T.Vector3(0.49, 1.88, -7.53), scale: 1.85, color: 0xffdc9a, opacity: 0.44, zone: 'library', kind: 'interior' },
  // Dance Studio golden arch entrance lantern glow
  { pos: new liyaofei_T.Vector3(-9.10, 0.72, 4.46), scale: 1.05, color: 0xffd996, opacity: 0.36, zone: 'dance', kind: 'interior' },
  // v6.1 New Campus Landmarks zero-light additive glow halos (Clock Tower, Canteen Terrace, Amphitheater Stage, Tennis Park Lamps)
  { pos: new liyaofei_T.Vector3(9.10, 2.88, -0.90), scale: 1.70, color: 0xffe0a0, opacity: 0.52, zone: 'plaza', kind: 'lamp' },
  { pos: new liyaofei_T.Vector3(9.90, 1.28, 2.75), scale: 1.50, color: 0xffd894, opacity: 0.40, zone: 'plaza', kind: 'interior' },
  { pos: new liyaofei_T.Vector3(-8.40, 0.55, 8.20), scale: 1.40, color: 0xffda98, opacity: 0.42, zone: 'dance', kind: 'lamp' },
  ...[[7.20, 1.18, 6.05], [12.35, 1.18, 6.05], [7.20, 1.18, 9.45], [12.35, 1.18, 9.45]].map(([x, y, z]) => ({
    pos: new liyaofei_T.Vector3(x, y, z), scale: 0.96, color: 0xffe0a6, opacity: 0.52, zone: 'basketball', kind: 'lamp',
  })),
  // Garden lamp bollard halo tips
  ...[[-0.22, 1.45], [1.05, 1.45], [-0.22, 4.25], [1.05, 4.25], [0.08, -0.35], [1.05, -0.55],
      [-1.45, 2.02], [6.55, 0.30], [-3.85, 1.48], [3.40, 0.56], [0.08, -3.65], [1.05, -3.65]].map(([x, z]) => ({
    pos: new liyaofei_T.Vector3(x, 0.56, z), scale: 0.48, color: 0xffda94, opacity: 0.42, zone: 'plaza', kind: 'lamp',
  })),
];

// 3D Live Availability Floor Pad layout inside each venue (local coordinates matching Blender GLB)
const liyaofei_PAD_LAYOUT = {
  'badminton-hall': [
    { x: -1.38, y: 0.192, z: 0, w: 0.96, d: 2.02 },
    { x: 0.0, y: 0.192, z: 0, w: 0.96, d: 2.02 },
    { x: 1.38, y: 0.192, z: 0, w: 0.96, d: 2.02 },
  ],
  'fitness-center': [
    { x: -0.78, y: 0.212, z: 0.12, w: 1.52, d: 1.65 },
    { x: 0.84, y: 0.212, z: 0.12, w: 1.42, d: 1.65 },
  ],
  'basketball-court': [
    { x: -1.12, y: 0.100, z: 0, w: 2.16, d: 2.66 },
    { x: 1.12, y: 0.100, z: 0, w: 2.16, d: 2.66 },
  ],
  track: [
    { x: 0.0, y: 0.102, z: -1.48, w: 3.10, d: 0.82 },
    { x: 0.0, y: 0.102, z: 1.48, w: 3.10, d: 0.82 },
  ],
};

function liyaofei_createDustMotes() {
  const liyaofei_n = 96;
  const liyaofei_pos = new Float32Array(liyaofei_n * 3);
  const liyaofei_phase = new Float32Array(liyaofei_n);
  const liyaofei_centers = [...Object.values(liyaofei_VENUE_POS), liyaofei_LANDMARK_XZ.plaza];
  for (let liyaofei_i = 0; liyaofei_i < liyaofei_n; liyaofei_i++) {
    const [cx, cz] = liyaofei_centers[liyaofei_i % liyaofei_centers.length];
    const liyaofei_a = ((liyaofei_i * 73.13) % 360) * Math.PI / 180;
    const liyaofei_rad = 0.35 + ((liyaofei_i * 19.37) % 100) / 100 * 2.4;
    liyaofei_pos[liyaofei_i * 3] = cx + Math.cos(liyaofei_a) * liyaofei_rad;
    liyaofei_pos[liyaofei_i * 3 + 1] = 0.25 + ((liyaofei_i * 37.1) % 100) / 100 * 1.95;
    liyaofei_pos[liyaofei_i * 3 + 2] = cz + Math.sin(liyaofei_a) * liyaofei_rad;
    liyaofei_phase[liyaofei_i] = (liyaofei_i * 0.618) % 6.283;
  }
  const liyaofei_geo = new liyaofei_T.BufferGeometry();
  liyaofei_geo.setAttribute('position', new liyaofei_T.BufferAttribute(liyaofei_pos, 3));
  liyaofei_geo.setAttribute('aPhase', new liyaofei_T.BufferAttribute(liyaofei_phase, 1));
  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.45 },
      uColor: { value: new liyaofei_T.Color(0xf6dfb0) },
    },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.y += mod(uTime * 0.14 + aPhase * 0.3, 1.45) * 0.55;
        p.x += sin(uTime * 0.45 + aPhase) * 0.14;
        p.z += cos(uTime * 0.38 + aPhase * 1.3) * 0.14;
        vAlpha = sin(fract((uTime * 0.14 + aPhase * 0.3) / 1.45) * 3.14159);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(24.0 / -mv.z, 1.5, 4.2);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float m = smoothstep(0.5, 0.08, d);
        float a = m * vAlpha * uOpacity;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
    transparent: true,
    blending: liyaofei_T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const liyaofei_pts = new liyaofei_T.Points(liyaofei_geo, liyaofei_mat);
  liyaofei_pts.renderOrder = 6;
  return liyaofei_pts;
}

export function liyaofei_mountCampusScene({ area:liyaofei_area, canvas:liyaofei_canvas, pins:liyaofei_pins, selected:liyaofei_selected, onPick:liyaofei_onPick, onMode:liyaofei_onMode }) {
  const liyaofei_motion = matchMedia('(prefers-reduced-motion: reduce)');
  const liyaofei_compact = matchMedia('(max-width: 760px)');
  const liyaofei_gpuInfo = liyaofei_probeGpuTier();
  const liyaofei_igpu = liyaofei_gpuInfo.igpu;
  // CPU 光栅化禁用多重采样，防止大量着色工作阻塞输入及页面导航。
  const liyaofei_antialias = !liyaofei_igpu && !liyaofei_gpuInfo.software;
  const liyaofei_gl = liyaofei_canvas.getContext('webgl2', { alpha: false, antialias: liyaofei_antialias, powerPreference: 'high-performance' });
  if (!liyaofei_gl) throw new Error('WebGL 2 unavailable');
  const liyaofei_renderer = new liyaofei_T.WebGLRenderer({ canvas: liyaofei_canvas, context: liyaofei_gl, alpha: false, antialias: liyaofei_antialias, powerPreference: 'high-performance' });
  liyaofei_renderer.setClearColor(0x08101e, 1);
  const liyaofei_lite = liyaofei_isSoftwareRenderer(liyaofei_gl);
  let liyaofei_gpuRenderer = liyaofei_gpuInfo.renderer || 'WebGL2';
  try {
    const liyaofei_dbgExt = liyaofei_gl.getExtension('WEBGL_debug_renderer_info');
    liyaofei_gpuRenderer = String(liyaofei_gl.getParameter(liyaofei_dbgExt ? liyaofei_dbgExt.UNMASKED_RENDERER_WEBGL : liyaofei_gl.RENDERER) || liyaofei_gpuRenderer);
  } catch { /* ignore */ }
  liyaofei_renderer.outputColorSpace = liyaofei_T.SRGBColorSpace;
  liyaofei_renderer.toneMapping = liyaofei_T.ACESFilmicToneMapping;
  liyaofei_renderer.toneMappingExposure = 0.96;
  liyaofei_renderer.shadowMap.enabled = !liyaofei_lite;
  liyaofei_renderer.shadowMap.type = liyaofei_igpu ? liyaofei_T.BasicShadowMap : liyaofei_T.PCFSoftShadowMap;
  liyaofei_renderer.shadowMap.autoUpdate = false;

  const liyaofei_world = new liyaofei_T.Scene();
  const liyaofei_camera = new liyaofei_T.PerspectiveCamera(30, 1, 1.2, 72);
  const liyaofei_orbitNear = liyaofei_camera.near, liyaofei_orbitFar = liyaofei_camera.far;
  const liyaofei_orbitOrder = liyaofei_camera.rotation.order;
  const liyaofei_roam = liyaofei_createRoam({ world: liyaofei_world, camera: liyaofei_camera });
  const liyaofei_center = new liyaofei_T.Vector3(...liyaofei_orbitCenter);
  const liyaofei_eye = new liyaofei_T.Spherical(22.4, 0.99, 0.50);
  const liyaofei_orbit = liyaofei_createOrbit();
  const liyaofei_viewOffset = new liyaofei_T.Vector3(), liyaofei_targetOffset = new liyaofei_T.Vector3();
  // Keep orbit angles, zoom and pan, and retarget the landmark presets to the current campus footprint.
  function liyaofei_focusShot(liyaofei_id, liyaofei_deep) {
    const liyaofei_key = liyaofei_id === 'fountain' ? 'plaza' : liyaofei_id;
    if (!liyaofei_orbit.focusVenue(liyaofei_key, liyaofei_deep)) return false;
    liyaofei_targetOffset.set(0, 0, 0);
    const liyaofei_xz = liyaofei_LANDMARK_XZ[liyaofei_key];
    if (liyaofei_xz) {
      const liyaofei_shots = liyaofei_deep && liyaofei_orbit.extended ? liyaofei_cutawayShots : liyaofei_focusShots;
      const [liyaofei_x, liyaofei_y, liyaofei_z] = liyaofei_shots[liyaofei_key].center;
      liyaofei_targetOffset.set(liyaofei_xz[0] - liyaofei_x, liyaofei_key === 'plaza' ? .92 - liyaofei_y : 0, liyaofei_xz[1] - liyaofei_z);
    }
    return true;
  }
  function liyaofei_resetOrbit() {
    liyaofei_targetOffset.set(0, 0, 0);
    liyaofei_orbit.reset();
  }
  const liyaofei_gestures = liyaofei_createGestures();
  const liyaofei_site = liyaofei_buildSite(liyaofei_world, liyaofei_renderer);

  const liyaofei_zoneRoot = Object.create(null);
  for (const [liyaofei_id, liyaofei_group] of Object.entries(liyaofei_site.groups)) {
    const liyaofei_root = new liyaofei_T.Group();
    liyaofei_root.name = 'liyaofei_zone_' + liyaofei_id;
    liyaofei_root.add(liyaofei_group);
    liyaofei_world.add(liyaofei_root);
    liyaofei_zoneRoot[liyaofei_id] = liyaofei_root;
  }

  const liyaofei_atmosphere = liyaofei_createAtmosphereController(liyaofei_renderer, liyaofei_world, {
    center: liyaofei_center,
    reducedMotion: liyaofei_motion.matches,
    quality: liyaofei_lite ? 'lite' : 'full',
    floodlights: liyaofei_SPOT_RIGS,
    pointLights: liyaofei_POINT_RIGS,
    glows: liyaofei_GLOW_RIGS,
  });

  // Atmospheric golden dust motes (disabled on software SwiftShader & reduced-motion)
  const liyaofei_motes = (!liyaofei_lite && !liyaofei_motion.matches) ? liyaofei_createDustMotes() : null;
  if (liyaofei_motes) liyaofei_world.add(liyaofei_motes);

  // Liftable roof registry & smooth cutaway animation state
  const liyaofei_roofs = {}; // key: 'badminton-hall' | 'fitness-center' | 'track' -> { node, baseY, lift: 0, target: 0, mats: [] }
  let liyaofei_cutawayMode = null; // null | 'all' | venueId
  let liyaofei_roamingVenue = null;
  const liyaofei_fountain = liyaofei_createFountainJets(liyaofei_lite);
  liyaofei_world.add(liyaofei_fountain.liyaofei_group);
  let liyaofei_fullscreen = false;
  let liyaofei_lookPointer = null;
  const liyaofei_heldKeys = new Set(), liyaofei_heldControls = new Set();
  let liyaofei_cruise = false;
  let liyaofei_heatmap = false;
  let liyaofei_panPointer = null;

  // Live 3D Availability Floor Pads
  const liyaofei_padRoot = new liyaofei_T.Group();
  liyaofei_padRoot.name = 'liyaofei_area_pads';
  liyaofei_padRoot.visible = false;
  liyaofei_world.add(liyaofei_padRoot);
  const liyaofei_padHits = [];
  const liyaofei_padGeo = new liyaofei_T.PlaneGeometry(1, 1);
  liyaofei_padGeo.rotateX(-Math.PI / 2);
  const liyaofei_padMaterial = new liyaofei_T.MeshBasicMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  });

  const liyaofei_uploads = [];
  const liyaofei_ray = new liyaofei_T.Raycaster();
  const liyaofei_ndc = new liyaofei_T.Vector2();
  const liyaofei_proj = new liyaofei_T.Vector3();
  const liyaofei_pointers = new Map();
  let liyaofei_activeId = liyaofei_selected, liyaofei_width = 960, liyaofei_height = 540;
  let liyaofei_frameId = 0, liyaofei_last = 0, liyaofei_pulseUntil = 0, liyaofei_fullTouch = false, liyaofei_disposed = false, liyaofei_unavailable = false, liyaofei_paused = false;
  const liyaofei_pulse = new Map();
  for (const [liyaofei_id, liyaofei_badge] of Object.entries(liyaofei_site.badges)) liyaofei_pulse.set(liyaofei_id, liyaofei_badge.frame);

  const liyaofei_landmarkHits = [];
  const liyaofei_hoverBoxes = [];
  let liyaofei_pinsDirty = true;
  let liyaofei_lastPinKey = '';
  const liyaofei_pinCache = new WeakMap();
  let liyaofei_onScreen = true;
  const liyaofei_frameDts = [];
  let liyaofei_lastDrawMs = 0;
  function liyaofei_prepareRoofPrograms() {
    for (const liyaofei_roof of Object.values(liyaofei_roofs)) {
      // Prepare both closed and fading variants against the real campus lights before interaction.
      try {
        for (const liyaofei_entry of liyaofei_roof.mats) liyaofei_entry.mat.transparent = liyaofei_entry.baseTransparent;
        liyaofei_renderer.compile(liyaofei_roof.node, liyaofei_camera, liyaofei_world);
        for (const liyaofei_entry of liyaofei_roof.mats) liyaofei_entry.mat.transparent = true;
        liyaofei_renderer.compile(liyaofei_roof.node, liyaofei_camera, liyaofei_world);
      } finally {
        for (const liyaofei_entry of liyaofei_roof.mats) liyaofei_entry.mat.transparent = liyaofei_entry.baseTransparent;
      }
    }
  }

  function liyaofei_prepareLightPrograms() {
    liyaofei_atmosphere.liyaofei_prepareLightPrograms(liyaofei_camera);
    liyaofei_renderer.compile(liyaofei_fountain.liyaofei_group, liyaofei_camera, liyaofei_world);
    if (liyaofei_motes) liyaofei_renderer.compile(liyaofei_motes, liyaofei_camera, liyaofei_world);
    // A retained pad material also covers the first cutaway when availability arrives after the GLB.
    liyaofei_renderer.compile(new liyaofei_T.Mesh(liyaofei_padGeo, liyaofei_padMaterial), liyaofei_camera, liyaofei_world);
  }

  function liyaofei_registerRoof(liyaofei_venueId, liyaofei_node) {
    if (!liyaofei_node) return;
    const liyaofei_mats = [];
    liyaofei_node.traverse(liyaofei_child => {
      if (!liyaofei_child.isMesh) return;
      const liyaofei_cloned = Array.isArray(liyaofei_child.material)
        ? liyaofei_child.material.map(liyaofei_m => liyaofei_m.clone())
        : liyaofei_child.material.clone();
      liyaofei_child.material = liyaofei_cloned;
      for (const liyaofei_m of [].concat(liyaofei_cloned)) {
        liyaofei_mats.push({ mat: liyaofei_m, baseOpacity: liyaofei_m.opacity ?? 1, baseTransparent: Boolean(liyaofei_m.transparent) });
      }
    });
    liyaofei_roofs[liyaofei_venueId] = { node: liyaofei_node, baseY: liyaofei_node.position.y, lift: 0, target: 0, mats: liyaofei_mats };
  }

  async function liyaofei_loadSite(liyaofei_signal, liyaofei_progress) {
    const { liyaofei_loadGlb, liyaofei_releaseModel } = await import('./liyaofei_glb.js');
    const liyaofei_model = await liyaofei_loadGlb({ url: liyaofei_SITE_GLB }, liyaofei_signal, liyaofei_progress);
    if (liyaofei_disposed || liyaofei_unavailable) { liyaofei_releaseModel(liyaofei_model.root); return; }
    const liyaofei_releaseWater = liyaofei_fountain.liyaofei_bindWater(liyaofei_model.root);
    const liyaofei_materials = {};
    const liyaofei_igpuMatCache = new Map();
    // Traverse BEFORE reparenting Zone_* nodes so ALL zone floodlights, lamps, interiors & court markings are registered
    liyaofei_model.root.traverse(liyaofei_node => {
      if (!liyaofei_node.isMesh) return;
      if (liyaofei_node.material === liyaofei_fountain.liyaofei_water) return;
      // On integrated GPUs (Intel UHD/Iris/Vega), upgrade strictly matte OptiX-baked surfaces to MeshLambertMaterial
      // while preserving full MeshStandardMaterial PBR on metallic gold/bronze/chrome, glass, marble, maple & emissives!
      if ((liyaofei_igpu || liyaofei_lite) && liyaofei_node.material && !Array.isArray(liyaofei_node.material) && liyaofei_node.material.isMeshStandardMaterial) {
        const liyaofei_src = liyaofei_node.material;
        if (liyaofei_igpuMatCache.has(liyaofei_src)) {
          liyaofei_node.material = liyaofei_igpuMatCache.get(liyaofei_src);
        } else {
          const liyaofei_ln = String(liyaofei_src.name || '').toLowerCase();
          const liyaofei_keepPbr = liyaofei_src.transparent
            || (liyaofei_src.metalness ?? 0) >= 0.28
            || /gold|brass|bronze|chrome|mirror|glass|water|maple/.test(liyaofei_ln);
          if (!liyaofei_keepPbr) {
            const liyaofei_isMarble = /marble|plaza/.test(liyaofei_ln);
            const liyaofei_fastMat = liyaofei_isMarble
              ? new liyaofei_T.MeshPhongMaterial({
                  name: liyaofei_src.name, color: liyaofei_src.color, map: liyaofei_src.map, normalMap: liyaofei_src.normalMap,
                  specular: new liyaofei_T.Color(0x524638), shininess: 32,
                  emissive: liyaofei_src.emissive, emissiveMap: liyaofei_src.emissiveMap, emissiveIntensity: liyaofei_src.emissiveIntensity,
                  side: liyaofei_src.side,
                })
              : new liyaofei_T.MeshLambertMaterial({
                  name: liyaofei_src.name, color: liyaofei_src.color, map: liyaofei_src.map,
                  emissive: liyaofei_src.emissive, emissiveMap: liyaofei_src.emissiveMap, emissiveIntensity: liyaofei_src.emissiveIntensity,
                  alphaTest: liyaofei_src.alphaTest, side: liyaofei_src.side,
                });
            liyaofei_igpuMatCache.set(liyaofei_src, liyaofei_fastMat);
            liyaofei_node.material = liyaofei_fastMat;
            liyaofei_src.dispose();
          } else {
            liyaofei_igpuMatCache.set(liyaofei_src, liyaofei_src);
          }
        }
      }
      for (const liyaofei_mat of [].concat(liyaofei_node.material || [])) {
        liyaofei_materials[liyaofei_mat.name || liyaofei_mat.uuid] = liyaofei_mat;
        const liyaofei_n = String(liyaofei_mat.name || '').toLowerCase();
        if (liyaofei_n.includes('line') || liyaofei_n.includes('chalk') || liyaofei_n.includes('paint') || liyaofei_n.includes('lane') || liyaofei_n.includes('key')) {
          liyaofei_mat.polygonOffset = true; liyaofei_mat.polygonOffsetFactor = -1; liyaofei_mat.polygonOffsetUnits = -1;
        }
      }
      const liyaofei_pName = String(liyaofei_node.parent?.name || '');
      const liyaofei_skipShadow = liyaofei_pName.startsWith('Walkable_') || liyaofei_pName.startsWith('Foliage_')
        || liyaofei_pName.startsWith('Water_') || liyaofei_pName === 'Base' || liyaofei_mat_isEmissive(liyaofei_node.material);
      liyaofei_node.castShadow = !liyaofei_skipShadow;
      liyaofei_node.receiveShadow = liyaofei_igpu
        ? (liyaofei_pName === 'Base' || liyaofei_pName.startsWith('Walkable_'))
        : !liyaofei_pName.startsWith('Foliage_');
    });

    // Attach liftable roof nodes before or after reparenting Zone_*
    liyaofei_registerRoof('badminton-hall', liyaofei_model.root.getObjectByName('Roof_badminton-hall'));
    liyaofei_registerRoof('fitness-center', liyaofei_model.root.getObjectByName('Roof_fitness-center'));
    for (const [liyaofei_id, liyaofei_gName] of [
      ['library', 'Landmark_library'], ['teaching', 'Landmark_teaching'], ['dance', 'Landmark_dance'],
      ['gate', 'Landmark_gate'], ['fountain', 'Landmark_fountain'],
      ['canteen', 'Landmark_canteen'], ['amphitheater', 'Landmark_west_campus'], ['clocktower', 'Landmark_east_park'],
    ]) {
      const liyaofei_group = liyaofei_model.root.getObjectByName(liyaofei_gName);
      if (!liyaofei_group) continue;
      liyaofei_group.traverse(liyaofei_n => { if (liyaofei_n.isMesh) { liyaofei_n.userData.site = liyaofei_id; liyaofei_landmarkHits.push(liyaofei_n); } });
    }
    liyaofei_registerRoof('dance',liyaofei_model.root.getObjectByName('Roof_dance'));
    liyaofei_registerRoof('track', liyaofei_model.root.getObjectByName('Canopy_track'));

    // Re-collect cloned roof emissive materials so interior roof pendants also dim & switch per zone!
    for (const liyaofei_r of Object.values(liyaofei_roofs)) {
      for (const liyaofei_entry of liyaofei_r.mats) {
        if (liyaofei_entry.mat?.emissive) liyaofei_materials[liyaofei_entry.mat.uuid] = liyaofei_entry.mat;
      }
    }

    for (const liyaofei_id of Object.keys(liyaofei_zoneRoot)) {
      const liyaofei_node = liyaofei_model.root.getObjectByName('Zone_' + liyaofei_id);
      if (!liyaofei_node) continue;
      liyaofei_zoneRoot[liyaofei_id].add(liyaofei_node);
      liyaofei_site.groups[liyaofei_id].visible = false;
    }
    // Hide the entire procedural fallback plinth, lawns, roads and trees so zero coplanar faces Z-fight
    if (liyaofei_site.fallbackRoot) liyaofei_site.fallbackRoot.visible = false;

    liyaofei_atmosphere.registerMaterials(liyaofei_materials);
    liyaofei_world.add(liyaofei_model.root); liyaofei_world.updateMatrixWorld(true);
    // Register GLB walkable decks/stairs and solid obstacle meshes for real 1P/3P collision & stair climbing.
    const liyaofei_walkables = [], liyaofei_obstacles = [];
    const liyaofei_hasPrefix = (liyaofei_n, liyaofei_pre) => {
      for (let liyaofei_c = liyaofei_n; liyaofei_c; liyaofei_c = liyaofei_c.parent) {
        if (String(liyaofei_c.name || '').startsWith(liyaofei_pre)) return true;
      }
      return false;
    };
    const liyaofei_collectCollider = liyaofei_root => liyaofei_root.traverse(liyaofei_n => {
      if (!liyaofei_n.isMesh) return;
      if (liyaofei_hasPrefix(liyaofei_n, 'Walkable_')) {
        liyaofei_walkables.push(liyaofei_n);
        return;
      }
      if (liyaofei_hasPrefix(liyaofei_n, 'Roof_') || liyaofei_hasPrefix(liyaofei_n, 'Canopy_')
        || liyaofei_hasPrefix(liyaofei_n, 'Water_') || liyaofei_hasPrefix(liyaofei_n, 'Foliage_')) return;
      const liyaofei_low = String(liyaofei_n.name || '').toLowerCase();
      // Exclude pure decorative light strips/emissives (step LED noses, cove strips, lamp bulbs) from blocking stairs
      if (liyaofei_low.includes('__interior_') || liyaofei_low.includes('__plinth_glow')
        || liyaofei_low.includes('__led_') || liyaofei_low.includes('__flood_')) return;
      liyaofei_obstacles.push(liyaofei_n);
    });
    liyaofei_collectCollider(liyaofei_model.root);
    for (const liyaofei_zRoot of Object.values(liyaofei_zoneRoot)) {
      for (const liyaofei_child of liyaofei_zRoot.children) {
        if (String(liyaofei_child.name || '').startsWith('Zone_')) liyaofei_collectCollider(liyaofei_child);
      }
    }
    liyaofei_roam.setCollider({ walkables: liyaofei_walkables, obstacles: liyaofei_obstacles, fountainGuard: true });
    // Precompute world AABBs for zero-cost mouse hover hit testing (eliminates 60,000-tri hover raycasts).
    liyaofei_hoverBoxes.length = 0;
    for (const liyaofei_m of [...liyaofei_site.hits, ...liyaofei_landmarkHits]) {
      const liyaofei_b = new liyaofei_T.Box3().setFromObject(liyaofei_m);
      if (!liyaofei_b.isEmpty()) liyaofei_hoverBoxes.push({ box: liyaofei_b, site: liyaofei_m.userData.site });
    }
    liyaofei_pinsDirty = true;
    liyaofei_uploads.push(() => { liyaofei_releaseWater(); liyaofei_releaseModel(liyaofei_model.root); });
    liyaofei_renderer.shadowMap.needsUpdate = true;
    liyaofei_prepareRoofPrograms();
    liyaofei_applyCutawayTargets();
    liyaofei_frameDts.length = 0;
    liyaofei_area.dataset.campusLoaded='true';
    liyaofei_queue();
  }

  function liyaofei_mat_isEmissive(liyaofei_material) {
    const liyaofei_list = [].concat(liyaofei_material || []);
    return liyaofei_list.some(liyaofei_m => liyaofei_m.transparent || (liyaofei_m.emissiveIntensity > 1.2));
  }

  function liyaofei_applyCutawayTargets() {
    liyaofei_atmosphere.liyaofei_setInteriorContext(liyaofei_cutawayMode, liyaofei_roamingVenue);
    for (const [liyaofei_id, liyaofei_r] of Object.entries(liyaofei_roofs)) {
      liyaofei_r.target = Number(liyaofei_cutawayMode === 'all' || liyaofei_cutawayMode === liyaofei_id || liyaofei_roamingVenue === liyaofei_id);
    }
  }

  // Roaming callers pass the current indoor venue ID, or null on exit or return to overview.
  function liyaofei_setRoamingVenue(liyaofei_venueId = null) {
    if (liyaofei_roam.mode !== 'orbit') liyaofei_venueId = liyaofei_roam.room;
    if (!liyaofei_roamRooms.has(liyaofei_venueId)) liyaofei_venueId = null;
    if (liyaofei_disposed || liyaofei_venueId === liyaofei_roamingVenue) return;
    liyaofei_roamingVenue = liyaofei_venueId;
    liyaofei_applyCutawayTargets();
    liyaofei_queue();
  }

  function liyaofei_syncRoamState() {
    const liyaofei_mode = liyaofei_roam.mode;
    const liyaofei_room = liyaofei_mode !== 'orbit' && liyaofei_roamRooms.has(liyaofei_roam.room) ? liyaofei_roam.room : '';
    if (liyaofei_area.dataset.roamActive !== liyaofei_mode) liyaofei_area.dataset.roamActive = liyaofei_mode;
    if (liyaofei_area.dataset.roamRoom !== liyaofei_room) liyaofei_area.dataset.roamRoom = liyaofei_room;
    liyaofei_setRoamingVenue(liyaofei_room);
  }

  function liyaofei_setCutaway(liyaofei_mode) {
    liyaofei_cutawayMode = liyaofei_mode || null;
    liyaofei_applyCutawayTargets();
    if (liyaofei_cutawayMode) {
      liyaofei_orbit.setExtended(true);
      if (liyaofei_cutawayMode !== 'all' && liyaofei_roam.mode === 'orbit') liyaofei_focusShot(liyaofei_cutawayMode, true);
    } else if (!liyaofei_fullscreen) {
      liyaofei_orbit.setExtended(false);
    }
    liyaofei_padRoot.visible = Boolean(liyaofei_cutawayMode || liyaofei_heatmap);
    liyaofei_queue();
    return liyaofei_cutawayMode;
  }

  function liyaofei_setAreaPads(liyaofei_entries = []) {
    while (liyaofei_padRoot.children.length) {
      const liyaofei_c = liyaofei_padRoot.children.pop();
      liyaofei_c.material?.dispose();
    }
    liyaofei_padHits.length = 0;
    const liyaofei_byVenue = new Map();
    for (const liyaofei_e of liyaofei_entries) {
      if (!liyaofei_byVenue.has(liyaofei_e.venueId)) liyaofei_byVenue.set(liyaofei_e.venueId, []);
      liyaofei_byVenue.get(liyaofei_e.venueId).push(liyaofei_e);
    }
    for (const [liyaofei_vId, liyaofei_list] of liyaofei_byVenue.entries()) {
      const liyaofei_slots = liyaofei_PAD_LAYOUT[liyaofei_vId];
      const liyaofei_orig = liyaofei_VENUE_POS[liyaofei_vId];
      if (!liyaofei_slots || !liyaofei_orig) continue;
      liyaofei_list.slice(0, liyaofei_slots.length).forEach((liyaofei_areaItem, liyaofei_i) => {
        const liyaofei_p = liyaofei_slots[liyaofei_i];
        const liyaofei_col = liyaofei_areaItem.selected ? 0xf5d696
          : liyaofei_areaItem.state === 'available' ? 0x7ec4a8
            : liyaofei_areaItem.state === 'late' ? 0xe8b468 : 0xe4887c;
        const liyaofei_mat = liyaofei_padMaterial.clone();
        liyaofei_mat.color.setHex(liyaofei_col);
        liyaofei_mat.opacity = liyaofei_areaItem.selected ? 0.56 : 0.34;
        const liyaofei_mesh = new liyaofei_T.Mesh(liyaofei_padGeo, liyaofei_mat);
        liyaofei_mesh.position.set(liyaofei_orig[0] + liyaofei_p.x, liyaofei_p.y, liyaofei_orig[1] + liyaofei_p.z);
        liyaofei_mesh.scale.set(liyaofei_p.w, 1, liyaofei_p.d);
        liyaofei_mesh.renderOrder = 4;
        liyaofei_mesh.userData = { site: liyaofei_vId, liyaofei_areaId: String(liyaofei_areaItem.areaId) };
        liyaofei_padRoot.add(liyaofei_mesh);
        liyaofei_padHits.push(liyaofei_mesh);
      });
    }
    liyaofei_queue();
  }

  async function liyaofei_loadModel(liyaofei_id, liyaofei_config, liyaofei_signal) {
    const { liyaofei_loadGlb, liyaofei_placeModel, liyaofei_releaseModel } = await import('./liyaofei_glb.js');
    const liyaofei_model = await liyaofei_loadGlb(liyaofei_config, liyaofei_signal);
    if (liyaofei_disposed) { liyaofei_releaseModel(liyaofei_model.root); return; }
    liyaofei_placeModel(liyaofei_model.root, liyaofei_config);
    const liyaofei_group = liyaofei_zoneRoot[liyaofei_id];
    if (liyaofei_group) liyaofei_group.visible = false;
    const liyaofei_oldIndex = liyaofei_site.hits.findIndex(liyaofei_mesh => liyaofei_mesh.userData.site === liyaofei_id);
    if (liyaofei_oldIndex >= 0) liyaofei_site.hits.splice(liyaofei_oldIndex, 1);
    for (const liyaofei_mesh of liyaofei_model.meshes) {
      liyaofei_mesh.userData.site = liyaofei_id;
      liyaofei_site.hits.push(liyaofei_mesh);
    }
    liyaofei_world.add(liyaofei_model.root);
    liyaofei_world.updateMatrixWorld(true);
    const liyaofei_bounds = new liyaofei_T.Box3().setFromObject(liyaofei_model.root);
    const liyaofei_top = liyaofei_bounds.getCenter(new liyaofei_T.Vector3());
    liyaofei_top.y = liyaofei_bounds.max.y;
    const liyaofei_frame = liyaofei_glowRing(liyaofei_bounds);
    liyaofei_frame.visible = liyaofei_activeId === liyaofei_id;
    liyaofei_world.add(liyaofei_frame);
    liyaofei_site.badges[liyaofei_id] = { frame: liyaofei_frame, anchor: liyaofei_top };
    liyaofei_pulse.set(liyaofei_id, liyaofei_frame);
    liyaofei_uploads.push(() => liyaofei_releaseModel(liyaofei_model.root));
    const liyaofei_pin = liyaofei_pins.find(liyaofei_node => liyaofei_node.dataset.pin === liyaofei_id);
    if (liyaofei_pin) liyaofei_pin.dataset.model = 'uploaded';
    liyaofei_renderer.shadowMap.needsUpdate = true;
    liyaofei_queue();
  }

  function liyaofei_positionPins() {
    if (liyaofei_roam.mode !== 'orbit') {
      if (liyaofei_lastPinKey !== 'roam') {
        for (const liyaofei_pin of liyaofei_pins) liyaofei_pin.hidden = true;
        liyaofei_lastPinKey = 'roam';
        liyaofei_pinsDirty = false;
      }
      return;
    }
    const liyaofei_p = liyaofei_camera.position, liyaofei_q = liyaofei_camera.quaternion;
    const liyaofei_key = `${liyaofei_p.x.toFixed(4)}|${liyaofei_p.y.toFixed(4)}|${liyaofei_p.z.toFixed(4)}|${liyaofei_q.x.toFixed(4)}|${liyaofei_q.y.toFixed(4)}|${liyaofei_q.z.toFixed(4)}|${liyaofei_camera.zoom.toFixed(4)}|${liyaofei_width}|${liyaofei_height}|${liyaofei_activeId}`;
    if (!liyaofei_pinsDirty && liyaofei_key === liyaofei_lastPinKey) return;
    liyaofei_lastPinKey = liyaofei_key;
    liyaofei_pinsDirty = false;

    const liyaofei_seen = [];
    const liyaofei_lead = liyaofei_pins.find(liyaofei_pin => liyaofei_pin.dataset.pin === liyaofei_activeId);
    for (const liyaofei_pin of liyaofei_lead ? [liyaofei_lead, ...liyaofei_pins.filter(liyaofei_pin => liyaofei_pin !== liyaofei_lead)] : liyaofei_pins) {
      const liyaofei_id = liyaofei_pin.dataset.pin;
      const liyaofei_spot = liyaofei_site.badges[liyaofei_id];
      if (!liyaofei_spot) { liyaofei_pin.hidden = true; continue; }
      liyaofei_proj.copy(liyaofei_spot.anchor).project(liyaofei_camera);
      const liyaofei_x = (liyaofei_proj.x + 1) * liyaofei_width / 2;
      const liyaofei_y = (1 - liyaofei_proj.y) * liyaofei_height / 2;
      const liyaofei_half = liyaofei_pin.textContent.trim().length * 5.5 + 9;
      let liyaofei_visible = liyaofei_x >= liyaofei_half && liyaofei_x <= liyaofei_width - liyaofei_half && liyaofei_y >= 40 && liyaofei_y <= liyaofei_height - 8 && Math.abs(liyaofei_proj.z) <= 1;
      if (liyaofei_visible) {
        liyaofei_ndc.set(liyaofei_proj.x, liyaofei_proj.y);
        liyaofei_ray.setFromCamera(liyaofei_ndc, liyaofei_camera);
        const liyaofei_front = liyaofei_ray.intersectObjects(liyaofei_site.hits, false)[0]?.object.userData.site;
        liyaofei_visible = (!liyaofei_front || liyaofei_front === liyaofei_id) && !liyaofei_seen.some(liyaofei_other => Math.abs(liyaofei_y - liyaofei_other.y) < 25 && Math.abs(liyaofei_x - liyaofei_other.x) < liyaofei_half + liyaofei_other.half + 4);
      }
      if (liyaofei_visible) liyaofei_seen.push({ x: liyaofei_x, y: liyaofei_y, half: liyaofei_half });
      const liyaofei_prev = liyaofei_pinCache.get(liyaofei_pin);
      const liyaofei_sx = liyaofei_x.toFixed(2) + 'px', liyaofei_sy = liyaofei_y.toFixed(2) + 'px';
      if (!liyaofei_prev || liyaofei_prev.h !== !liyaofei_visible) liyaofei_pin.hidden = !liyaofei_visible;
      if (!liyaofei_prev || liyaofei_prev.x !== liyaofei_sx) liyaofei_pin.style.setProperty('--liyaofei_x', liyaofei_sx);
      if (!liyaofei_prev || liyaofei_prev.y !== liyaofei_sy) liyaofei_pin.style.setProperty('--liyaofei_y', liyaofei_sy);
      liyaofei_pinCache.set(liyaofei_pin, { h: !liyaofei_visible, x: liyaofei_sx, y: liyaofei_sy });
    }
  }

  const liyaofei_quality = liyaofei_createQuality(liyaofei_area.closest('.liyaofei_stage') || liyaofei_area, liyaofei_resize);
  let liyaofei_idleTimer=0, liyaofei_hoverAt=-Infinity;
  function liyaofei_queue() {
    clearTimeout(liyaofei_idleTimer);
    if (!document.hidden && !liyaofei_paused && (liyaofei_onScreen || liyaofei_fullscreen) && !liyaofei_frameId && !liyaofei_disposed && !liyaofei_unavailable) liyaofei_frameId = requestAnimationFrame(liyaofei_draw);
  }

  function liyaofei_updateCamera(liyaofei_dt, liyaofei_snap = false) {
    if (liyaofei_roam.mode !== 'orbit') {
      const liyaofei_updating = liyaofei_roam.update(Math.min(liyaofei_dt, 64) / 1000);
      liyaofei_camera.updateMatrixWorld(true);
      liyaofei_syncRoamState();
      return liyaofei_updating || liyaofei_roam.moving;
    }
    const liyaofei_instant = liyaofei_snap || liyaofei_motion.matches || (liyaofei_lite && liyaofei_dt > 80);
    const liyaofei_state = liyaofei_orbit.advance(liyaofei_dt, liyaofei_instant);
    liyaofei_eye.theta = liyaofei_state.azimuth;
    liyaofei_eye.phi = liyaofei_state.polar;
    const liyaofei_offsetMoving = !liyaofei_instant && liyaofei_viewOffset.distanceToSquared(liyaofei_targetOffset) > .00000064;
    if (liyaofei_offsetMoving) liyaofei_viewOffset.lerp(liyaofei_targetOffset, 1 - Math.exp(-Math.max(8, Math.min(50, liyaofei_dt)) / 58));
    else liyaofei_viewOffset.copy(liyaofei_targetOffset);
    liyaofei_center.fromArray(liyaofei_orbit.center).add(liyaofei_viewOffset);
    liyaofei_camera.position.setFromSpherical(liyaofei_eye).add(liyaofei_center);
    liyaofei_camera.zoom = liyaofei_state.zoom;
    liyaofei_camera.lookAt(liyaofei_center);
    liyaofei_camera.updateProjectionMatrix();
    liyaofei_camera.updateMatrixWorld(true);
    return liyaofei_state.moving || liyaofei_offsetMoving;
  }

  function liyaofei_draw(liyaofei_now) {
    liyaofei_frameId = 0;
    if (liyaofei_disposed || liyaofei_unavailable || liyaofei_paused || document.hidden) return;
    const liyaofei_dt = liyaofei_last ? liyaofei_now - liyaofei_last : 16.67;
    liyaofei_last = liyaofei_now;
    if (liyaofei_cruise && !liyaofei_pointers.size && !liyaofei_motion.matches) {
      liyaofei_orbit.nudgeAzimuth(Math.min(liyaofei_dt, 40) * 0.00024);
    }
    const liyaofei_cameraBusy = liyaofei_updateCamera(liyaofei_dt);
    const liyaofei_atmoBusy = liyaofei_atmosphere.update(liyaofei_now);

    // Smooth roof-lift cutaway animation
    let liyaofei_roofBusy = false;
    const liyaofei_step = liyaofei_motion.matches ? 1 : 1 - Math.exp(-Math.min(liyaofei_dt, 50) / 140);
    for (const liyaofei_r of Object.values(liyaofei_roofs)) {
      const liyaofei_diff = liyaofei_r.target - liyaofei_r.lift;
      if (Math.abs(liyaofei_diff) > 0.002) {
        liyaofei_r.lift += liyaofei_diff * liyaofei_step;
        liyaofei_roofBusy = true;
      } else {
        liyaofei_r.lift = liyaofei_r.target;
      }
      liyaofei_r.node.position.y = liyaofei_r.baseY + liyaofei_r.lift * 1.65;
      liyaofei_r.node.visible = liyaofei_r.lift < 0.96;
      if(liyaofei_r===liyaofei_roofs.dance)liyaofei_area.dataset.danceRoof=liyaofei_r.node.visible?'closed':'open';
      for (const liyaofei_entry of liyaofei_r.mats) {
        if (liyaofei_r.lift > 0.01) {
          liyaofei_entry.mat.transparent = true;
          liyaofei_entry.mat.opacity = liyaofei_entry.baseOpacity * (1 - liyaofei_r.lift * 0.88);
        } else {
          liyaofei_entry.mat.transparent = liyaofei_entry.baseTransparent;
          liyaofei_entry.mat.opacity = liyaofei_entry.baseOpacity;
        }
      }
    }

    // Water and spray share one clock on both quality paths.
    const liyaofei_tSec = liyaofei_now * 0.001;
    // Keep the continuous water arcs. Drop sub-pixel spray and dust on distant,
    // low resolution views without removing the fountain itself.
    const liyaofei_spray = liyaofei_fountain.liyaofei_points;
    liyaofei_spray.visible = !liyaofei_quality.smooth || liyaofei_camera.position.distanceToSquared(liyaofei_fountain.liyaofei_group.position) < 144;
    liyaofei_fountain.liyaofei_update(liyaofei_dt * .001, liyaofei_atmosphere.plazaEff,
      liyaofei_atmosphere.mode, liyaofei_motion.matches, liyaofei_canvas.height);
    if (liyaofei_motes) {
      liyaofei_motes.material.uniforms.uTime.value = liyaofei_tSec;
      liyaofei_motes.material.uniforms.uOpacity.value = 0.08 + liyaofei_atmosphere.overallEff * 0.48;
      liyaofei_motes.material.uniforms.uColor.value.setHex(liyaofei_atmosphere.mode === 'dusk' ? 0xffcaa0 : 0xf6dfb0);
      liyaofei_motes.visible = !liyaofei_quality.smooth && liyaofei_atmosphere.overallEff > 0.04;
    }

    const liyaofei_pulsing = !liyaofei_lite && liyaofei_now < liyaofei_pulseUntil && !liyaofei_motion.matches;
    for (const liyaofei_frame of liyaofei_pulse.values()) {
      const liyaofei_ring = liyaofei_frame.userData.liyaofei_ring;
      if (liyaofei_ring && liyaofei_frame.visible) {
        liyaofei_ring.material.opacity = liyaofei_motion.matches ? 0.85 : 0.62 + 0.3 * Math.sin(liyaofei_now / 420);
      }
    }
    const liyaofei_drawStart = performance.now();
    liyaofei_renderer.render(liyaofei_world, liyaofei_camera);
    liyaofei_positionPins();
    liyaofei_lastDrawMs = performance.now() - liyaofei_drawStart;
    if (liyaofei_dt > 0 && liyaofei_dt < 250) {
      liyaofei_frameDts.push(liyaofei_dt);
      if (liyaofei_frameDts.length > 60) liyaofei_frameDts.shift();
    }

    const liyaofei_active = liyaofei_cameraBusy || liyaofei_pulsing || liyaofei_atmoBusy || liyaofei_roofBusy ||
      liyaofei_pointers.size > 0 || (liyaofei_cruise && !liyaofei_motion.matches);
    liyaofei_quality.sample(liyaofei_now, liyaofei_active);
    if (liyaofei_active) {
      liyaofei_queue();
    } else if (!liyaofei_motion.matches) {
      // Keep the fountain moving while leaving thermal headroom on touch devices.
      if (liyaofei_quality.mobile && !liyaofei_lite) liyaofei_idleTimer = setTimeout(liyaofei_queue, liyaofei_quality.smooth ? 40 : 24);
      else if (!liyaofei_lite) liyaofei_queue();
      // 软件渲染的后台帧只负责水景，不让持续绘制挤压点击和导航。
      else liyaofei_idleTimer = setTimeout(liyaofei_queue, 500);
    } else {
      liyaofei_last = 0;
    }
  }

  function liyaofei_setProjection() {
    const liyaofei_overhead = liyaofei_roam.mode === 'orbit';
    const liyaofei_ratio = liyaofei_width / liyaofei_height;
    const liyaofei_half = 6.18 * Math.max(1, (920 / 530) / liyaofei_ratio);
    liyaofei_camera.aspect = liyaofei_ratio;
    liyaofei_camera.near = liyaofei_overhead ? liyaofei_orbitNear : .035;
    liyaofei_camera.far = liyaofei_overhead ? liyaofei_orbitFar : 160;
    liyaofei_camera.fov = liyaofei_overhead ? liyaofei_T.MathUtils.radToDeg(2 * Math.atan(liyaofei_half / liyaofei_eye.radius)) : 60;
    if (!liyaofei_overhead) liyaofei_camera.zoom = 1;
    liyaofei_camera.updateProjectionMatrix();
  }

  function liyaofei_resize() {
    // 投影、标签与点选共用实际画布尺寸，排除手机端容器的边框。
    const liyaofei_rect = liyaofei_canvas.getBoundingClientRect();
    if (liyaofei_rect.width < 1 || liyaofei_rect.height < 1) return;
    liyaofei_width = liyaofei_rect.width;
    liyaofei_height = liyaofei_rect.height;
    liyaofei_setProjection();
    // 只对软件渲染的自动/流畅档控制像素预算。CSS 投影和输入仍使用完整画布。
    const liyaofei_pixelCount = liyaofei_width * liyaofei_height;
    const liyaofei_maxDpr = liyaofei_lite
      ? (liyaofei_quality.automatic || liyaofei_quality.smooth ? Math.min(1, Math.sqrt(210000 / liyaofei_pixelCount)) : 1)
      : (liyaofei_igpu && liyaofei_quality.automatic ? 1 : (liyaofei_pixelCount > 2_400_000 ? 1.25 : 1.5));
    const liyaofei_shadow = !liyaofei_lite && !liyaofei_quality.smooth;
    if (liyaofei_renderer.shadowMap.enabled !== liyaofei_shadow) {
      liyaofei_renderer.shadowMap.enabled = liyaofei_shadow;
      liyaofei_renderer.shadowMap.needsUpdate = true;
    }
    liyaofei_renderer.setPixelRatio(liyaofei_quality.dpr(liyaofei_maxDpr));
    liyaofei_renderer.setSize(liyaofei_width, liyaofei_height, false);
    liyaofei_pinsDirty = true;
    liyaofei_queue();
  }

  function liyaofei_hoverPick(liyaofei_clientX, liyaofei_clientY) {
    const liyaofei_rect = liyaofei_canvas.getBoundingClientRect();
    if (!liyaofei_rect.width || !liyaofei_rect.height) return false;
    liyaofei_ndc.set((liyaofei_clientX - liyaofei_rect.left) / liyaofei_rect.width * 2 - 1, 1 - (liyaofei_clientY - liyaofei_rect.top) / liyaofei_rect.height * 2);
    liyaofei_ray.setFromCamera(liyaofei_ndc, liyaofei_camera);
    for (const liyaofei_entry of liyaofei_hoverBoxes) {
      if (liyaofei_ray.ray.intersectsBox(liyaofei_entry.box)) return true;
    }
    return false;
  }

  function liyaofei_pick(liyaofei_clientX, liyaofei_clientY) {
    const liyaofei_rect = liyaofei_canvas.getBoundingClientRect();
    if (!liyaofei_rect.width || !liyaofei_rect.height) return undefined;
    if (liyaofei_clientX < liyaofei_rect.left || liyaofei_clientX > liyaofei_rect.right || liyaofei_clientY < liyaofei_rect.top || liyaofei_clientY > liyaofei_rect.bottom) return undefined;
    // A visible venue marker owns its small screen-space anchor, even when the distant gate overlaps it.
    if(!liyaofei_cutawayMode && !liyaofei_heatmap){for(const liyaofei_pin of liyaofei_pins){
      if(liyaofei_pin.hidden)continue;const liyaofei_x=parseFloat(liyaofei_pin.style.getPropertyValue('--liyaofei_x')),liyaofei_y=parseFloat(liyaofei_pin.style.getPropertyValue('--liyaofei_y'));
      if(Math.hypot(liyaofei_clientX-liyaofei_rect.left-liyaofei_x,liyaofei_clientY-liyaofei_rect.top-liyaofei_y)<=8)return {site:liyaofei_pin.dataset.pin};
    }}
    liyaofei_ndc.set((liyaofei_clientX - liyaofei_rect.left) / liyaofei_rect.width * 2 - 1, 1 - (liyaofei_clientY - liyaofei_rect.top) / liyaofei_rect.height * 2);
    liyaofei_ray.setFromCamera(liyaofei_ndc, liyaofei_camera);
    if (liyaofei_padRoot.visible && liyaofei_padHits.length) {
      const liyaofei_padHit = liyaofei_ray.intersectObjects(liyaofei_padHits, false)[0];
      if (liyaofei_padHit) return liyaofei_padHit.object.userData;
    }
    const liyaofei_hit=liyaofei_ray.intersectObjects([...liyaofei_site.hits,...liyaofei_landmarkHits],false).find(liyaofei_h=>{if(liyaofei_site.hits.includes(liyaofei_h.object))return true;let liyaofei_n=liyaofei_h.object;while(liyaofei_n){if(!liyaofei_n.visible)return false;liyaofei_n=liyaofei_n.parent;}return true;});
    if(liyaofei_hit?.object.userData.site==='teaching' && liyaofei_hit.point.x>0)return {site:'teaching-east'};
    return liyaofei_hit?.object.userData;
  }

  function liyaofei_select(liyaofei_id) {
    liyaofei_activeId = liyaofei_id;
    for (const [liyaofei_key, liyaofei_frame] of liyaofei_pulse) liyaofei_frame.visible = liyaofei_key === liyaofei_activeId;
    liyaofei_pulseUntil = liyaofei_motion.matches ? 0 : performance.now() + 1800;
    liyaofei_queue();
  }

  function liyaofei_clearPointers() {
    const liyaofei_captures = [...liyaofei_pointers];
    for (const liyaofei_drag of [liyaofei_panPointer, liyaofei_lookPointer]) {
      if (liyaofei_drag) liyaofei_captures.push([liyaofei_drag.id, { node: liyaofei_canvas }]);
    }
    liyaofei_pointers.clear(); liyaofei_gestures.clear();
    liyaofei_panPointer = null;
    liyaofei_lookPointer = null;
    delete liyaofei_area.dataset.dragging;
    for (const [liyaofei_id, liyaofei_item] of liyaofei_captures) {
      if (liyaofei_item.node.hasPointerCapture(liyaofei_id)) liyaofei_item.node.releasePointerCapture(liyaofei_id);
    }
  }

  function liyaofei_roamActive() {
    return liyaofei_fullscreen && !liyaofei_unavailable && !liyaofei_disposed && liyaofei_roam.mode !== 'orbit' && !document.hidden;
  }
  function liyaofei_clearInput() {
    liyaofei_clearPointers();
    liyaofei_heldKeys.clear();
    liyaofei_heldControls.clear();
    liyaofei_roam.clear();
  }
  function liyaofei_setRoamMode(liyaofei_next) {
    if (liyaofei_next === 'fps') liyaofei_next = 'fpv';
    if (liyaofei_disposed || !liyaofei_roamModes.has(liyaofei_next) || liyaofei_next === liyaofei_roam.mode) return liyaofei_roam.mode;
    if (liyaofei_next !== 'orbit' && (!liyaofei_fullscreen || liyaofei_unavailable)) return liyaofei_roam.mode;
    liyaofei_clearInput();
    liyaofei_cruise = false;
    liyaofei_last = 0;
    liyaofei_roam.setMode(liyaofei_next);
    if (liyaofei_roam.mode === 'orbit') {
      liyaofei_resetOrbit();
      liyaofei_camera.rotation.order = liyaofei_orbitOrder;
      liyaofei_camera.up.set(0, 1, 0);
    }
    liyaofei_canvas.classList.remove('liyaofei_hot');
    liyaofei_area.dataset.touch = liyaofei_fullTouch || liyaofei_roam.mode !== 'orbit' ? 'orbit' : 'page';
    liyaofei_setProjection();
    liyaofei_updateCamera(0, true);
    liyaofei_syncRoamState();
    if (liyaofei_roam.mode !== 'orbit') liyaofei_area.focus({ preventScroll: true });
    liyaofei_queue();
    return liyaofei_roam.mode;
  }
  function liyaofei_teleportRoam(liyaofei_stop) {
    if (!liyaofei_roamActive() || !liyaofei_roamStops.has(liyaofei_stop)) return false;
    liyaofei_clearInput();
    liyaofei_roam.teleport(liyaofei_stop);
    liyaofei_updateCamera(0);
    liyaofei_queue();
    return true;
  }
  function liyaofei_syncMove(liyaofei_action) {
    const liyaofei_on = liyaofei_heldControls.has(liyaofei_action)
      || Array.from(liyaofei_heldKeys).some(liyaofei_key => liyaofei_roamKeys[liyaofei_key] === liyaofei_action);
    liyaofei_roam.move(liyaofei_action, liyaofei_on);
    liyaofei_queue();
  }
  function liyaofei_moveRoam(liyaofei_action, liyaofei_pressed) {
    if (!liyaofei_roamActive() || !liyaofei_roamActions.has(liyaofei_action)) return false;
    if ((liyaofei_action === 'up' || liyaofei_action === 'down') && liyaofei_roam.mode !== 'drone') return false;
    if (liyaofei_pressed) liyaofei_heldControls.add(liyaofei_action);
    else liyaofei_heldControls.delete(liyaofei_action);
    liyaofei_syncMove(liyaofei_action);
    return true;
  }

  function liyaofei_uiTarget(liyaofei_target) {
    return liyaofei_target?.isContentEditable || liyaofei_target?.closest?.(
      'input,textarea,select,button,a[href],summary,[contenteditable]:not([contenteditable="false"]),[role="slider"],[role="textbox"],[role="combobox"],[role="dialog"]');
  }
  function liyaofei_roamKey(liyaofei_event) {
    const liyaofei_key = liyaofei_event.code;
    const liyaofei_action = liyaofei_roamKeys[liyaofei_key];
    if (!liyaofei_action || !liyaofei_roamActive()) return;
    if (liyaofei_event.type === 'keyup') {
      if (liyaofei_heldKeys.delete(liyaofei_key)) liyaofei_syncMove(liyaofei_action);
      return;
    }
    if (liyaofei_event.defaultPrevented || liyaofei_event.isComposing || liyaofei_event.ctrlKey || liyaofei_event.metaKey || liyaofei_event.altKey
      || liyaofei_uiTarget(liyaofei_event.target) || liyaofei_uiTarget(document.activeElement)) return;
    if ((liyaofei_action === 'up' || liyaofei_action === 'down') && liyaofei_roam.mode !== 'drone') return;
    liyaofei_event.preventDefault();
    if (!liyaofei_heldKeys.has(liyaofei_key)) {
      liyaofei_heldKeys.add(liyaofei_key);
      liyaofei_syncMove(liyaofei_action);
    }
  }
  function liyaofei_focusInput(liyaofei_event) {
    if (liyaofei_roamActive() && liyaofei_uiTarget(liyaofei_event.target)) liyaofei_clearInput();
  }

  function liyaofei_pauseScene() {
    liyaofei_paused = true;
    clearTimeout(liyaofei_idleTimer);
    cancelAnimationFrame(liyaofei_frameId);
    liyaofei_frameId = 0;
    liyaofei_last = 0;
  }
  function liyaofei_resumeScene() {
    if (!liyaofei_paused) return;
    liyaofei_paused = false;
    liyaofei_last = 0;
    liyaofei_queue();
  }
  function liyaofei_setTouch(liyaofei_enabled) {
    liyaofei_fullTouch = Boolean(liyaofei_enabled) && !liyaofei_unavailable;
    liyaofei_area.dataset.touch = liyaofei_fullTouch || liyaofei_roam.mode !== 'orbit' ? 'orbit' : 'page';
    liyaofei_clearPointers();
  }
  function liyaofei_zoom(liyaofei_factor) {
    if (liyaofei_unavailable || liyaofei_disposed || liyaofei_roam.mode !== 'orbit') return;
    liyaofei_orbit.scale(liyaofei_factor);
    liyaofei_queue();
  }
  function liyaofei_focus(liyaofei_id, liyaofei_deep = false) {
    if (liyaofei_unavailable || liyaofei_disposed || liyaofei_roam.mode !== 'orbit') return false;
    liyaofei_cruise = false;
    const liyaofei_ok = liyaofei_focusShot(liyaofei_id, liyaofei_deep);
    if (liyaofei_ok) liyaofei_queue();
    return liyaofei_ok;
  }
  function liyaofei_limitCheck(liyaofei_direction) {
    const liyaofei_bounds = liyaofei_orbit.limits;
    return liyaofei_direction > 0 ? liyaofei_orbit.target.zoom < liyaofei_bounds.maxZoom : liyaofei_orbit.target.zoom > liyaofei_bounds.minZoom;
  }

  const liyaofei_start = liyaofei_ev => {
    if (liyaofei_unavailable || liyaofei_ev.altKey || liyaofei_ev.ctrlKey || liyaofei_ev.metaKey) return;
    if (liyaofei_roam.mode !== 'orbit') {
      if (!liyaofei_roamActive() || liyaofei_ev.target !== liyaofei_canvas || liyaofei_ev.button !== 0 || liyaofei_lookPointer) return;
      liyaofei_lookPointer = { id: liyaofei_ev.pointerId, x: liyaofei_ev.clientX, y: liyaofei_ev.clientY };
      liyaofei_area.focus({ preventScroll: true });
      liyaofei_canvas.setPointerCapture(liyaofei_ev.pointerId);
      liyaofei_area.dataset.dragging = 'true';
      return;
    }
    // Right-click or Shift+left drag pans the camera smoothly in fullscreen / extended mode
    if (liyaofei_fullscreen && (liyaofei_ev.button === 2 || (liyaofei_ev.button === 0 && liyaofei_ev.shiftKey)) && liyaofei_ev.target === liyaofei_canvas) {
      liyaofei_cruise = false;
      liyaofei_panPointer = { id: liyaofei_ev.pointerId, x: liyaofei_ev.clientX, y: liyaofei_ev.clientY };
      liyaofei_canvas.setPointerCapture(liyaofei_ev.pointerId);
      liyaofei_area.dataset.dragging = 'true';
      return;
    }
    if (liyaofei_ev.button !== 0) return;
    const liyaofei_pin = liyaofei_ev.target.closest('[data-pin]');
    if (!liyaofei_pin && liyaofei_ev.target !== liyaofei_canvas) return;
    liyaofei_cruise = false;
    const liyaofei_node = liyaofei_pin || liyaofei_canvas;
    liyaofei_pointers.set(liyaofei_ev.pointerId, { node: liyaofei_node, pin: Boolean(liyaofei_pin) });
    liyaofei_gestures.start(liyaofei_ev.pointerId, liyaofei_ev.clientX, liyaofei_ev.clientY, liyaofei_ev.pointerType, liyaofei_fullTouch || liyaofei_fullscreen);
    liyaofei_node.setPointerCapture(liyaofei_ev.pointerId);
  };
  const liyaofei_move = liyaofei_ev => {
    if (liyaofei_roam.mode !== 'orbit') {
      if (!liyaofei_lookPointer || liyaofei_lookPointer.id !== liyaofei_ev.pointerId) return;
      const liyaofei_rect = liyaofei_canvas.getBoundingClientRect();
      if (liyaofei_ev.clientX < liyaofei_rect.left || liyaofei_ev.clientX > liyaofei_rect.right
        || liyaofei_ev.clientY < liyaofei_rect.top || liyaofei_ev.clientY > liyaofei_rect.bottom) {
        liyaofei_clearInput();
        return;
      }
      liyaofei_roam.look(liyaofei_ev.clientX - liyaofei_lookPointer.x, liyaofei_ev.clientY - liyaofei_lookPointer.y);
      liyaofei_lookPointer.x = liyaofei_ev.clientX;
      liyaofei_lookPointer.y = liyaofei_ev.clientY;
      liyaofei_queue();
      return;
    }
    if (liyaofei_panPointer && liyaofei_panPointer.id === liyaofei_ev.pointerId) {
      const liyaofei_dx = liyaofei_ev.clientX - liyaofei_panPointer.x;
      const liyaofei_dy = liyaofei_ev.clientY - liyaofei_panPointer.y;
      liyaofei_panPointer.x = liyaofei_ev.clientX;
      liyaofei_panPointer.y = liyaofei_ev.clientY;
      liyaofei_orbit.pan(liyaofei_dx, liyaofei_dy);
      liyaofei_queue();
      return;
    }
    if (!liyaofei_pointers.has(liyaofei_ev.pointerId)) {
      if (liyaofei_gestures.active || liyaofei_panPointer || performance.now()-liyaofei_hoverAt<90) return;
      liyaofei_hoverAt=performance.now();
      if (liyaofei_ev.pointerType === 'mouse' && liyaofei_ev.target === liyaofei_canvas) liyaofei_canvas.classList.toggle('liyaofei_hot', liyaofei_hoverBoxes.length ? liyaofei_hoverPick(liyaofei_ev.clientX, liyaofei_ev.clientY) : Boolean(liyaofei_pick(liyaofei_ev.clientX, liyaofei_ev.clientY)));
      return;
    }
    const liyaofei_delta = liyaofei_gestures.move(liyaofei_ev.pointerId, liyaofei_ev.clientX, liyaofei_ev.clientY);
    if (!liyaofei_delta) return;
    liyaofei_area.dataset.dragging = 'true';
    if (liyaofei_fullscreen && liyaofei_delta.pan) liyaofei_orbit.pan(...liyaofei_delta.pan);
    liyaofei_orbit.rotate(liyaofei_delta.dx, liyaofei_delta.dy);
    liyaofei_orbit.scale(liyaofei_delta.scale);
    liyaofei_queue();
  };
  function liyaofei_finish(liyaofei_ev, liyaofei_cancelled = false) {
    if (liyaofei_roam.mode !== 'orbit') {
      if (liyaofei_lookPointer?.id === liyaofei_ev.pointerId) {
        if (liyaofei_cancelled) liyaofei_clearInput();
        else liyaofei_clearPointers();
      }
      return;
    }
    if (liyaofei_panPointer && liyaofei_panPointer.id === liyaofei_ev.pointerId) {
      if (liyaofei_canvas.hasPointerCapture(liyaofei_ev.pointerId)) liyaofei_canvas.releasePointerCapture(liyaofei_ev.pointerId);
      liyaofei_panPointer = null;
      delete liyaofei_area.dataset.dragging;
      return;
    }
    const liyaofei_item = liyaofei_pointers.get(liyaofei_ev.pointerId);
    if (!liyaofei_item) return;
    const liyaofei_result = liyaofei_gestures.finish(liyaofei_ev.pointerId, liyaofei_ev.clientX, liyaofei_ev.clientY, liyaofei_cancelled);
    liyaofei_pointers.delete(liyaofei_ev.pointerId);
    if (!liyaofei_gestures.active) delete liyaofei_area.dataset.dragging;
    if (!liyaofei_result.tap || liyaofei_item.pin) return;
    const liyaofei_id = liyaofei_pick(liyaofei_ev.clientX, liyaofei_ev.clientY);
    if (liyaofei_id) liyaofei_onPick(liyaofei_id.site, liyaofei_id.liyaofei_areaId);
  }
  const liyaofei_up = liyaofei_ev => liyaofei_finish(liyaofei_ev);
  const liyaofei_cancel = liyaofei_ev => liyaofei_finish(liyaofei_ev, true);
  const liyaofei_ctxMenu = liyaofei_ev => { if (liyaofei_fullscreen && liyaofei_ev.target === liyaofei_canvas) liyaofei_ev.preventDefault(); };
  const liyaofei_suppress = liyaofei_ev => {
    if (liyaofei_ev.target !== liyaofei_canvas && !liyaofei_ev.target.closest?.('[data-pin]')) return;
    if (liyaofei_ev.detail !== 0 && liyaofei_gestures.consumeSuppress()) { liyaofei_ev.preventDefault(); liyaofei_ev.stopImmediatePropagation(); }
  };
  const liyaofei_double = liyaofei_ev => {
    if (liyaofei_roam.mode !== 'orbit') return;
    if (liyaofei_ev.target !== liyaofei_canvas && !liyaofei_ev.target.closest?.('[data-pin]')) return;
    if (liyaofei_unavailable || liyaofei_disposed) return;
    const liyaofei_pin = liyaofei_ev.target.closest('[data-pin]');
    const liyaofei_hit = liyaofei_pin ? { site: liyaofei_pin.dataset.pin } : liyaofei_pick(liyaofei_ev.clientX, liyaofei_ev.clientY);
    if (liyaofei_hit?.site) liyaofei_focus(liyaofei_hit.site, liyaofei_fullscreen);
  };
  const liyaofei_wheel = liyaofei_ev => {
    if (liyaofei_roam.mode !== 'orbit') return;
    if (liyaofei_ev.target !== liyaofei_canvas && !liyaofei_ev.target.closest?.('[data-pin]')) return;
    // Normal page mode keeps Shift+Wheel so vertical page scrolling is never hijacked; Fullscreen unlocks direct wheel zoom!
    if (liyaofei_unavailable || (!liyaofei_fullscreen && !liyaofei_ev.shiftKey) || liyaofei_ev.ctrlKey || liyaofei_ev.metaKey) return;
    liyaofei_ev.preventDefault();
    const liyaofei_delta = (liyaofei_ev.deltaY || liyaofei_ev.deltaX) * (liyaofei_ev.deltaMode === 1 ? 16 : liyaofei_ev.deltaMode === 2 ? liyaofei_height : 1);
    if (liyaofei_limitCheck(-liyaofei_delta)) liyaofei_zoom(Math.exp(-Math.max(-240, Math.min(240, liyaofei_delta)) * 0.0022));
  };
  const liyaofei_listeners = { pointerdown: liyaofei_start, pointermove: liyaofei_move, pointerup: liyaofei_up, pointercancel: liyaofei_cancel, lostpointercapture: liyaofei_cancel };
  for (const [liyaofei_event, liyaofei_call] of Object.entries(liyaofei_listeners)) liyaofei_area.addEventListener(liyaofei_event, liyaofei_call);
  liyaofei_area.addEventListener('click', liyaofei_suppress, true);
  liyaofei_area.addEventListener('dblclick', liyaofei_double);
  liyaofei_area.addEventListener('wheel', liyaofei_wheel, { passive: false });
  liyaofei_area.addEventListener('contextmenu', liyaofei_ctxMenu);
  const liyaofei_onMotion = () => {
    if (document.hidden) liyaofei_clearInput();
    else liyaofei_queue();
  };
  const liyaofei_inputSignal = new AbortController();
  const liyaofei_inputOptions = { signal: liyaofei_inputSignal.signal };
  document.addEventListener('keydown', liyaofei_roamKey, liyaofei_inputOptions);
  document.addEventListener('keyup', liyaofei_roamKey, liyaofei_inputOptions);
  document.addEventListener('focusin', liyaofei_focusInput, liyaofei_inputOptions);
  window.addEventListener('blur', liyaofei_clearInput, liyaofei_inputOptions);
  window.addEventListener('pagehide', liyaofei_clearInput, liyaofei_inputOptions);
  liyaofei_area.addEventListener('pointerleave', liyaofei_event => {
    if (liyaofei_lookPointer?.id === liyaofei_event.pointerId) liyaofei_clearInput();
  }, liyaofei_inputOptions);
  document.addEventListener('visibilitychange', liyaofei_onMotion);
  liyaofei_motion.addEventListener('change', liyaofei_onMotion);
  liyaofei_compact.addEventListener('change', liyaofei_resize);
  const liyaofei_ro = new ResizeObserver(liyaofei_resize);
  liyaofei_ro.observe(liyaofei_area);
  const liyaofei_io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([liyaofei_e]) => {
        liyaofei_onScreen = liyaofei_e.isIntersecting;
        if (liyaofei_onScreen) { liyaofei_last = 0; liyaofei_queue(); }
        else { clearTimeout(liyaofei_idleTimer); cancelAnimationFrame(liyaofei_frameId); liyaofei_frameId = 0; }
      })
    : null;
  liyaofei_io?.observe(liyaofei_area);
  const liyaofei_onLost = liyaofei_ev => {
    liyaofei_ev.preventDefault();
    liyaofei_unavailable = true;
    liyaofei_setRoamMode('orbit');
    liyaofei_clearInput();
    cancelAnimationFrame(liyaofei_frameId); liyaofei_frameId = 0;
    liyaofei_setTouch(false);
    liyaofei_canvas.hidden = true;
    for (const liyaofei_pin of liyaofei_pins) liyaofei_pin.hidden = false;
    liyaofei_onMode('flat');
  };
  const liyaofei_onRestored = () => {
    if (liyaofei_disposed) return;
    liyaofei_unavailable = false;
    liyaofei_renderer.shadowMap.needsUpdate = true;
    liyaofei_prepareLightPrograms();
    liyaofei_prepareRoofPrograms();
    liyaofei_canvas.hidden = false;
    liyaofei_resize();
    liyaofei_onMode('three');
  };
  liyaofei_canvas.addEventListener('webglcontextlost', liyaofei_onLost);
  liyaofei_canvas.addEventListener('webglcontextrestored', liyaofei_onRestored);

  function liyaofei_dispose() {
    if (liyaofei_disposed) return;
    liyaofei_setRoamMode('orbit');
    liyaofei_inputSignal.abort();
    liyaofei_clearInput();
    liyaofei_quality.dispose();
    liyaofei_roam.dispose();
    liyaofei_disposed = true; clearTimeout(liyaofei_idleTimer);
    cancelAnimationFrame(liyaofei_frameId); liyaofei_ro.disconnect(); liyaofei_io?.disconnect(); liyaofei_clearPointers();
    for (const [liyaofei_event, liyaofei_call] of Object.entries(liyaofei_listeners)) liyaofei_area.removeEventListener(liyaofei_event, liyaofei_call);
    liyaofei_area.removeEventListener('click', liyaofei_suppress, true); liyaofei_area.removeEventListener('dblclick', liyaofei_double); liyaofei_area.removeEventListener('wheel', liyaofei_wheel); liyaofei_area.removeEventListener('contextmenu', liyaofei_ctxMenu);
    liyaofei_canvas.removeEventListener('webglcontextlost', liyaofei_onLost); liyaofei_canvas.removeEventListener('webglcontextrestored', liyaofei_onRestored);
    document.removeEventListener('visibilitychange', liyaofei_onMotion);
    liyaofei_motion.removeEventListener('change', liyaofei_onMotion); liyaofei_compact.removeEventListener('change', liyaofei_resize);
    for (const liyaofei_release of liyaofei_uploads) liyaofei_release();
    for (const liyaofei_frame of liyaofei_pulse.values()) {
      liyaofei_frame.traverse(liyaofei_node => { liyaofei_node.geometry?.dispose(); liyaofei_node.material?.dispose(); });
    }
    liyaofei_motes?.geometry.dispose(); liyaofei_motes?.material.dispose();
    liyaofei_fountain.liyaofei_dispose();
    liyaofei_padMaterial.dispose();
    liyaofei_padGeo.dispose();
    liyaofei_atmosphere.dispose(); liyaofei_site.dispose(); liyaofei_renderer.dispose();
  }

  try {
    if (!liyaofei_area.hasAttribute('tabindex')) liyaofei_area.tabIndex = -1;
    liyaofei_syncRoamState();
    liyaofei_canvas.hidden = false;
    liyaofei_select(liyaofei_selected);
    liyaofei_resize();
    liyaofei_prepareLightPrograms();
    cancelAnimationFrame(liyaofei_frameId); liyaofei_frameId = 0;
    liyaofei_draw(performance.now());
    liyaofei_onMode('three');
  } catch (liyaofei_error) {
    liyaofei_canvas.hidden = true;
    liyaofei_dispose();
    throw liyaofei_error;
  }
  return {
    loadModel: liyaofei_loadModel, loadSite: liyaofei_loadSite, select: liyaofei_select, setTouch: liyaofei_setTouch, zoom: liyaofei_zoom, dispose: liyaofei_dispose,
    focus: liyaofei_focus,
    setCutaway: liyaofei_setCutaway,
    setRoamMode: liyaofei_setRoamMode, teleportRoam: liyaofei_teleportRoam, moveRoam: liyaofei_moveRoam,
    get roamMode() { return liyaofei_roam.mode; },
    liyaofei_setRoamingVenue,
    setAreaPads: liyaofei_setAreaPads,
    setFullscreen(liyaofei_on) {
      liyaofei_fullscreen = Boolean(liyaofei_on);
      if (!liyaofei_fullscreen) {
        liyaofei_clearInput();
        liyaofei_setRoamMode('orbit');
      }
      liyaofei_orbit.setExtended(liyaofei_fullscreen || Boolean(liyaofei_cutawayMode));
      if (!liyaofei_fullscreen && !liyaofei_cutawayMode) liyaofei_resetOrbit();
      requestAnimationFrame(() => { liyaofei_resize(); liyaofei_frameDts.length = 0; });
      return liyaofei_fullscreen;
    },
    setCruise(liyaofei_on) { liyaofei_cruise = liyaofei_roam.mode === 'orbit' && Boolean(liyaofei_on); liyaofei_queue(); return liyaofei_cruise; },
    setHeatmap(liyaofei_on) { liyaofei_heatmap = Boolean(liyaofei_on); liyaofei_padRoot.visible = Boolean(liyaofei_heatmap || liyaofei_cutawayMode); liyaofei_queue(); return liyaofei_heatmap; },
    debug: { world: liyaofei_world, renderer: liyaofei_renderer, atmosphere: liyaofei_atmosphere, fallbackRoot: liyaofei_site.fallbackRoot, roofs: liyaofei_roofs, orbit: liyaofei_orbit,
      liyaofei_fountain, liyaofei_viewCenter: liyaofei_center, liyaofei_roam,
      get camera() { return liyaofei_camera.clone(false); },
      get frameStats() {
        const liyaofei_s = [...liyaofei_frameDts].sort((liyaofei_a, liyaofei_b) => liyaofei_a - liyaofei_b);
        const liyaofei_avg = liyaofei_s.length ? liyaofei_s.reduce((liyaofei_acc, liyaofei_v) => liyaofei_acc + liyaofei_v, 0) / liyaofei_s.length : 16.67;
        const liyaofei_p95 = liyaofei_s.length ? liyaofei_s[Math.min(liyaofei_s.length - 1, Math.floor(liyaofei_s.length * 0.95))] : 16.67;
        return Object.freeze({
          fps: Number((1000 / Math.max(1, liyaofei_avg)).toFixed(1)),
          avgFrameMs: Number(liyaofei_avg.toFixed(2)),
          p95FrameMs: Number(liyaofei_p95.toFixed(2)),
          drawMs: Number(liyaofei_lastDrawMs.toFixed(2)),
          physicsMs: Number(liyaofei_roam.physicsMs.toFixed(3)),
          drawCalls: liyaofei_renderer.info.render.calls,
          triangles: liyaofei_renderer.info.render.triangles,
          activeLights: liyaofei_world.children.filter(liyaofei_n => liyaofei_n.isLight && liyaofei_n.visible).length,
          gpuRenderer: liyaofei_gpuRenderer,
          igpu: liyaofei_igpu,
          software: liyaofei_lite,
        });
      },
      get roam() { return Object.freeze({ mode: liyaofei_roam.mode, room: liyaofei_roam.room, moving: liyaofei_roam.moving,
        position: liyaofei_roam.position, footY: liyaofei_roam.footY, blocked: liyaofei_roam.blocked, springPull: liyaofei_roam.springPull,
        physicsMs: liyaofei_roam.physicsMs }); } },
    get atmosphere() { return liyaofei_atmosphere.mode; },
    get lightsEnabled() { return liyaofei_atmosphere.lightsEnabled; },
    get lightLevel() { return liyaofei_atmosphere.lightLevel; },
    get lightZones() { return liyaofei_atmosphere.lightZones; },
    get cutaway() { return liyaofei_cutawayMode; },
    get fullscreen() { return liyaofei_fullscreen; },
    get cruise() { return liyaofei_cruise; },
    get heatmap() { return liyaofei_heatmap; },
    pause: liyaofei_pauseScene, resume: liyaofei_resumeScene,
    setAtmosphere(liyaofei_mode) { liyaofei_atmosphere.set(liyaofei_mode); liyaofei_queue(); return liyaofei_atmosphere.mode; },
    setLightsEnabled(liyaofei_on) { const liyaofei_v = liyaofei_atmosphere.setLightsEnabled(liyaofei_on); liyaofei_queue(); return liyaofei_v; },
    setLightLevel(liyaofei_lvl) { const liyaofei_v = liyaofei_atmosphere.setLightLevel(liyaofei_lvl); liyaofei_queue(); return liyaofei_v; },
    setZoneEnabled(liyaofei_zone, liyaofei_on) { const liyaofei_v = liyaofei_atmosphere.setZoneEnabled(liyaofei_zone, liyaofei_on); liyaofei_queue(); return liyaofei_v; },
    setAllZones(liyaofei_on) { const liyaofei_v = liyaofei_atmosphere.setAllZones(liyaofei_on); liyaofei_queue(); return liyaofei_v; },
    reset() { if (!liyaofei_unavailable) { liyaofei_setRoamMode('orbit'); liyaofei_cruise = false; liyaofei_resetOrbit(); liyaofei_queue(); } },
  };
}

export function liyaofei_makeScene(liyaofei_stage, liyaofei_opts = {}) {
  const liyaofei_area = liyaofei_stage.querySelector('.liyaofei_canvas_area');
  const liyaofei_canvas = liyaofei_area.querySelector('canvas');
  const liyaofei_pins = [...liyaofei_area.querySelectorAll('[data-pin]')];
  return liyaofei_mountCampusScene({
    area: liyaofei_area,
    canvas: liyaofei_canvas,
    pins: liyaofei_pins,
    selected: liyaofei_opts.selected,
    onPick: liyaofei_opts.onPick,
    onMode: liyaofei_opts.onMode,
  });
}
