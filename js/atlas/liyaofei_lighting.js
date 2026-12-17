// 李垚飞 · 24001010723 · 2026-12-09 · v6.0 星夜/落日渐变天穹、远景雾与原生零依赖光晕
// 双主题、8 分区与 0%–100% 调光。掀顶与室内漫游共用本馆的暖光保底。
// 环境反射贴图、星夜天穹、光晕贴图与地面柔光池均由本机 Three.js / Canvas 程序化生成，零外网请求；
// 灯光亮度同时驱动 3D 场景、分区灯具材质与页面根元素 --liyaofei_light-level（联动 Ghost Fibers 背景丝绸）。
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';

export const liyaofei_atmospheres = Object.freeze(['night', 'dusk']);
export const liyaofei_lightZones = Object.freeze(['track', 'basketball', 'badminton', 'fitness', 'plaza', 'library', 'teaching', 'dance']);
export const liyaofei_atmosphereKey = 'liyaofei_atmosphere';
export const liyaofei_lightsOnKey = 'liyaofei_lights_on';
export const liyaofei_lightLevelKey = 'liyaofei_light_level';
export const liyaofei_lightZonesKey = 'liyaofei_light_zones';
export const liyaofei_defaultLightLevel = 55;
const liyaofei_DURATION = 420;
const liyaofei_INTERIOR_FLOOR = 0.42;
const liyaofei_ROOM_CHANNELS = Object.freeze({
  'fitness-center': 'liyaofei_fill_fitness',
  'badminton-hall': 'liyaofei_fill_badminton',
  dance: 'liyaofei_fill_dance',
});

const liyaofei_PRESETS = Object.freeze({
  night: {
    background: '#08101e', fog: '#0e192b', fogDensity: 0.011, duskFactor: 0,
    exposure: 1.12, envIntensity: 0.72,
    sky: '#a6c4e6', ground: '#1d1a18', hemi: 0.70,
    sun: '#dde6f4', sunIntensity: 0.76, sunElevation: 56, sunAzimuth: -36,
    rim: '#dab47c', rimIntensity: 0.48,
    flood: 1.05, cone: 1.05, interior: 1.32, lamp: 1.30, glass: 1.08,
  },
  dusk: {
    background: '#16111c', fog: '#3a242c', fogDensity: 0.010, duskFactor: 1,
    exposure: 1.04, envIntensity: 0.66,
    sky: '#f7c18c', ground: '#2e1f24', hemi: 0.80,
    sun: '#f8b068', sunIntensity: 1.56, sunElevation: 16, sunAzimuth: 28,
    rim: '#a682ce', rimIntensity: 0.50,
    flood: 0.46, cone: 0.36, interior: 0.96, lamp: 1.00, glass: 0.84,
  },
});

const liyaofei_mix = (liyaofei_a, liyaofei_b, liyaofei_t) => liyaofei_a + (liyaofei_b - liyaofei_a) * liyaofei_t;
const liyaofei_ease = liyaofei_t => liyaofei_t < .5 ? 4 * liyaofei_t * liyaofei_t * liyaofei_t : 1 - Math.pow(-2 * liyaofei_t + 2, 3) / 2;
const liyaofei_clampLevel = liyaofei_v => Math.max(0, Math.min(100, Math.round(Number(liyaofei_v))));

function liyaofei_defaultZones() {
  return Object.fromEntries(liyaofei_lightZones.map(liyaofei_zone=>[liyaofei_zone,true]));
}

function liyaofei_poolTexture() {
  const liyaofei_c = document.createElement('canvas');
  liyaofei_c.width = 128;
  liyaofei_c.height = 128;
  const liyaofei_ctx = liyaofei_c.getContext('2d');
  if (liyaofei_ctx) {
    const liyaofei_g = liyaofei_ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    liyaofei_g.addColorStop(0, 'rgba(255, 240, 206, 0.85)');
    liyaofei_g.addColorStop(0.32, 'rgba(240, 206, 144, 0.38)');
    liyaofei_g.addColorStop(0.72, 'rgba(214, 168, 98, 0.10)');
    liyaofei_g.addColorStop(1, 'rgba(214, 168, 98, 0.0)');
    liyaofei_ctx.fillStyle = liyaofei_g;
    liyaofei_ctx.fillRect(0, 0, 128, 128);
  }
  const liyaofei_tex = new liyaofei_T.CanvasTexture(liyaofei_c);
  liyaofei_tex.needsUpdate = true;
  return liyaofei_tex;
}

function liyaofei_glowTexture() {
  const liyaofei_c = document.createElement('canvas');
  liyaofei_c.width = 128;
  liyaofei_c.height = 128;
  const liyaofei_ctx = liyaofei_c.getContext('2d');
  if (liyaofei_ctx) {
    const liyaofei_g = liyaofei_ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    liyaofei_g.addColorStop(0.0, 'rgba(255, 250, 232, 0.96)');
    liyaofei_g.addColorStop(0.16, 'rgba(255, 224, 166, 0.68)');
    liyaofei_g.addColorStop(0.44, 'rgba(242, 186, 108, 0.22)');
    liyaofei_g.addColorStop(0.76, 'rgba(220, 152, 74, 0.05)');
    liyaofei_g.addColorStop(1.0, 'rgba(220, 152, 74, 0.0)');
    liyaofei_ctx.fillStyle = liyaofei_g;
    liyaofei_ctx.fillRect(0, 0, 128, 128);
  }
  const liyaofei_tex = new liyaofei_T.CanvasTexture(liyaofei_c);
  liyaofei_tex.needsUpdate = true;
  return liyaofei_tex;
}

// Infinite-distance starry midnight-blue / amber-sunset sky dome rendered via .xyww projection.
function liyaofei_createSkyDome() {
  const liyaofei_uniforms = {
    liyaofei_dusk: { value: 0 },
    liyaofei_lightEff: { value: 0.55 },
  };
  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    name: 'liyaofei_cinematicSkyDome',
    uniforms: liyaofei_uniforms,
    side: liyaofei_T.BackSide,
    depthWrite: false,
    depthFunc: liyaofei_T.LessEqualDepth,
    fog: false,
    toneMapped: false,
    vertexShader: `
      varying vec3 liyaofei_dir;
      void main() {
        liyaofei_dir = position;
        vec4 liyaofei_clip = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
        gl_Position = liyaofei_clip.xyww;
      }
    `,
    fragmentShader: `
      uniform float liyaofei_dusk, liyaofei_lightEff;
      varying vec3 liyaofei_dir;
      float liyaofei_hash(vec3 liyaofei_p) {
        liyaofei_p = fract(liyaofei_p * 0.3183099 + vec3(0.11, 0.17, 0.23));
        liyaofei_p *= 17.0;
        return fract(liyaofei_p.x * liyaofei_p.y * liyaofei_p.z * (liyaofei_p.x + liyaofei_p.y + liyaofei_p.z));
      }
      void main() {
        vec3 liyaofei_d = normalize(liyaofei_dir);
        float liyaofei_y = clamp(liyaofei_d.y, -1.0, 1.0);
        // Night: deep cinema midnight-navy zenith -> hazy atmospheric slate-blue horizon + subtle warm city bounce
        vec3 liyaofei_nZenith = vec3(0.024, 0.048, 0.105);
        vec3 liyaofei_nMid = vec3(0.058, 0.102, 0.188);
        vec3 liyaofei_nHoriz = vec3(0.118, 0.168, 0.248) + vec3(0.11, 0.075, 0.042) * liyaofei_lightEff;
        vec3 liyaofei_nGround = vec3(0.032, 0.046, 0.072);
        vec3 liyaofei_nightCol = mix(liyaofei_nHoriz, liyaofei_nMid, smoothstep(0.0, 0.30, liyaofei_y));
        liyaofei_nightCol = mix(liyaofei_nightCol, liyaofei_nZenith, smoothstep(0.24, 0.85, liyaofei_y));
        liyaofei_nightCol = mix(liyaofei_nGround, liyaofei_nightCol, smoothstep(-0.18, 0.03, liyaofei_y));
        // Subtle moonlit atmospheric glow in northwest sky
        float liyaofei_moon = pow(max(0.0, dot(liyaofei_d, normalize(vec3(-0.46, 0.42, -0.78)))), 14.0);
        liyaofei_nightCol += vec3(0.10, 0.15, 0.24) * liyaofei_moon;
        // Delicate crisp pinpoint starfield strictly above horizon (circular SDF inside 3D cell, zero squares)
        float liyaofei_starMask = smoothstep(0.08, 0.32, liyaofei_y) * (1.0 - liyaofei_dusk * 0.80);
        vec3 liyaofei_grid = liyaofei_d * 115.0;
        vec3 liyaofei_cell = floor(liyaofei_grid);
        vec3 liyaofei_local = fract(liyaofei_grid) - 0.5;
        float liyaofei_rnd = liyaofei_hash(liyaofei_cell);
        vec3 liyaofei_off = (vec3(fract(liyaofei_rnd * 13.7), fract(liyaofei_rnd * 47.3), fract(liyaofei_rnd * 89.1)) - 0.5) * 0.55;
        float liyaofei_dist = length(liyaofei_local - liyaofei_off);
        float liyaofei_dot = (1.0 - smoothstep(0.035, 0.115, liyaofei_dist)) * step(0.955, liyaofei_rnd);
        vec3 liyaofei_starTint = mix(vec3(0.76, 0.86, 1.0), vec3(1.0, 0.92, 0.78), fract(liyaofei_rnd * 71.9));
        liyaofei_nightCol += liyaofei_starTint * liyaofei_dot * liyaofei_starMask * (0.45 + 0.55 * fract(liyaofei_rnd * 29.3));

        // Dusk: twilight indigo zenith -> dusty plum-rose mid-sky -> glowing amber-apricot sunset horizon
        vec3 liyaofei_dZenith = vec3(0.078, 0.082, 0.195);
        vec3 liyaofei_dMid = vec3(0.275, 0.165, 0.265);
        vec3 liyaofei_dHoriz = vec3(0.68, 0.34, 0.185);
        vec3 liyaofei_dGround = vec3(0.078, 0.054, 0.074);
        vec3 liyaofei_duskCol = mix(liyaofei_dHoriz, liyaofei_dMid, smoothstep(0.0, 0.28, liyaofei_y));
        liyaofei_duskCol = mix(liyaofei_duskCol, liyaofei_dZenith, smoothstep(0.24, 0.82, liyaofei_y));
        liyaofei_duskCol = mix(liyaofei_dGround, liyaofei_duskCol, smoothstep(-0.18, 0.03, liyaofei_y));
        float liyaofei_sunGlow = pow(max(0.0, dot(liyaofei_d, normalize(vec3(0.45, 0.24, 0.86)))), 7.0);
        liyaofei_duskCol += vec3(0.55, 0.28, 0.12) * liyaofei_sunGlow * smoothstep(-0.08, 0.10, liyaofei_y);

        vec3 liyaofei_col = mix(liyaofei_nightCol, liyaofei_duskCol, liyaofei_dusk);
        gl_FragColor = vec4(liyaofei_col, 1.0);
      }
    `,
  });
  const liyaofei_mesh = new liyaofei_T.Mesh(new liyaofei_T.SphereGeometry(1, 28, 16), liyaofei_mat);
  liyaofei_mesh.name = 'liyaofei_skyDome';
  liyaofei_mesh.frustumCulled = false;
  liyaofei_mesh.renderOrder = -100;
  return { mesh: liyaofei_mesh, uniforms: liyaofei_uniforms };
}

// An inward-facing HDR dome bakes the overhead skylight, warm wall grazers and cool window strips in one draw per face.
function liyaofei_skyScene(liyaofei_mode) {
  const liyaofei_scene = new liyaofei_T.Scene();
  const liyaofei_material = new liyaofei_T.ShaderMaterial({
    name: 'liyaofei_galleryDome', side: liyaofei_T.BackSide, depthWrite: false, toneMapped: false,
    uniforms: { liyaofei_dusk: { value: liyaofei_mode === 'dusk' ? 1 : 0 } },
    vertexShader: `
      varying vec3 liyaofei_ray;
      void main() {
        liyaofei_ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 liyaofei_ray;
      uniform float liyaofei_dusk;
      float liyaofei_softbox(vec3 liyaofei_dir, vec3 liyaofei_axis, vec2 liyaofei_span) {
        vec3 liyaofei_forward = normalize(liyaofei_axis);
        vec3 liyaofei_right = normalize(cross(liyaofei_forward, vec3(0., 1., 0.)));
        vec3 liyaofei_up = cross(liyaofei_right, liyaofei_forward);
        float liyaofei_front = dot(liyaofei_dir, liyaofei_forward);
        vec2 liyaofei_panel = abs(vec2(dot(liyaofei_dir, liyaofei_right), dot(liyaofei_dir, liyaofei_up)))
          / (max(.02, liyaofei_front) * liyaofei_span);
        return smoothstep(.05, .30, liyaofei_front) * (1. - smoothstep(.70, 1.12, max(liyaofei_panel.x, liyaofei_panel.y)));
      }
      void main() {
        vec3 liyaofei_dir = normalize(liyaofei_ray);
        vec3 liyaofei_cool = mix(vec3(.28, .39, .54), vec3(.42, .42, .55), liyaofei_dusk);
        vec3 liyaofei_warm = mix(vec3(1., .75, .45), vec3(1., .53, .27), liyaofei_dusk);
        float liyaofei_horizon = exp(-4.8 * abs(liyaofei_dir.y + .06));
        vec3 liyaofei_color = mix(vec3(.028, .022, .019), liyaofei_cool * .52, smoothstep(-.42, .82, liyaofei_dir.y));
        liyaofei_color += liyaofei_warm * liyaofei_horizon * mix(.10, .29, liyaofei_dusk);
        liyaofei_color += vec3(1., .91, .76) * 3.7 * liyaofei_softbox(liyaofei_dir, vec3(.36, .91, .23), vec2(.86, .42));
        liyaofei_color += liyaofei_warm * 4.4 * liyaofei_softbox(liyaofei_dir, vec3(.86, .22, .42), vec2(.80, .105));
        liyaofei_color += liyaofei_cool * 4.2 * liyaofei_softbox(liyaofei_dir, vec3(-.72, .31, -.61), vec2(.14, .66));
        liyaofei_color += vec3(.93, .83, .65) * 2.1 * liyaofei_softbox(liyaofei_dir, vec3(-.39, .12, .90), vec2(.47, .10));
        gl_FragColor = vec4(liyaofei_color, 1.);
      }
    `,
  });
  liyaofei_scene.add(new liyaofei_T.Mesh(new liyaofei_T.SphereGeometry(24, 24, 12), liyaofei_material));
  return liyaofei_scene;
}

function liyaofei_cone(liyaofei_from, liyaofei_to, liyaofei_radius, liyaofei_color = 0xf3d49b, liyaofei_peak = 0.11) {
  const liyaofei_dir = new liyaofei_T.Vector3().subVectors(liyaofei_to, liyaofei_from);
  const liyaofei_len = liyaofei_dir.length();
  const liyaofei_geo = new liyaofei_T.ConeGeometry(liyaofei_radius, liyaofei_len, 24, 1, true);
  liyaofei_geo.translate(0, -liyaofei_len / 2, 0);
  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 1.0 },
      uPeak: { value: liyaofei_peak },
      uColor: { value: new liyaofei_T.Color(liyaofei_color) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uPeak;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float axial = smoothstep(0.0, 0.78, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.4);
        float a = axial * fresnel * uPeak * uOpacity;
        if (a < 0.002) discard;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
    transparent: true,
    blending: liyaofei_T.AdditiveBlending,
    depthWrite: false,
    side: liyaofei_T.FrontSide,
    fog: false,
    toneMapped: false,
  });
  const liyaofei_mesh = new liyaofei_T.Mesh(liyaofei_geo, liyaofei_mat);
  liyaofei_mesh.position.copy(liyaofei_from);
  liyaofei_mesh.quaternion.setFromUnitVectors(new liyaofei_T.Vector3(0, -1, 0), liyaofei_dir.normalize());
  liyaofei_mesh.renderOrder = 5;
  return liyaofei_mesh;
}

export function liyaofei_readAtmosphere() {
  try {
    const liyaofei_value = window.localStorage.getItem(liyaofei_atmosphereKey);
    return liyaofei_atmospheres.includes(liyaofei_value) ? liyaofei_value : 'night';
  } catch { return 'night'; }
}

export function liyaofei_readLightState() {
  try {
    const liyaofei_rawOn = window.localStorage.getItem(liyaofei_lightsOnKey);
    const liyaofei_rawLvl = window.localStorage.getItem(liyaofei_lightLevelKey);
    const liyaofei_on = liyaofei_rawOn === null ? true : liyaofei_rawOn !== '0';
    const liyaofei_level = liyaofei_rawLvl === null || Number.isNaN(Number(liyaofei_rawLvl))
      ? liyaofei_defaultLightLevel : liyaofei_clampLevel(liyaofei_rawLvl);
    return { on: liyaofei_on, level: liyaofei_level };
  } catch { return { on: true, level: liyaofei_defaultLightLevel }; }
}

export function liyaofei_readLightZones() {
  const liyaofei_base = liyaofei_defaultZones();
  try {
    const liyaofei_raw = window.localStorage.getItem(liyaofei_lightZonesKey);
    if (!liyaofei_raw) return liyaofei_base;
    const liyaofei_parsed = JSON.parse(liyaofei_raw);
    for (const liyaofei_k of liyaofei_lightZones) {
      if (typeof liyaofei_parsed?.[liyaofei_k] === 'boolean') liyaofei_base[liyaofei_k] = liyaofei_parsed[liyaofei_k];
    }
  } catch { /* ignore */ }
  return liyaofei_base;
}

export function liyaofei_writeLightZones(liyaofei_zones) {
  try { window.localStorage.setItem(liyaofei_lightZonesKey, JSON.stringify(liyaofei_zones)); } catch { /* ignore */ }
}

export function liyaofei_syncDocumentLight(liyaofei_mode, liyaofei_on, liyaofei_level) {
  const liyaofei_root = document.documentElement;
  if (liyaofei_mode) liyaofei_root.dataset.atmosphere = liyaofei_mode;
  const liyaofei_eff = liyaofei_on ? (liyaofei_clampLevel(liyaofei_level) / 100) : 0;
  liyaofei_root.dataset.lights = liyaofei_eff > 0.01 ? 'on' : 'off';
  liyaofei_root.style.setProperty('--liyaofei_light-level', liyaofei_eff.toFixed(2));
}

export function liyaofei_writeAtmosphere(liyaofei_mode) {
  try { window.localStorage.setItem(liyaofei_atmosphereKey, liyaofei_mode); } catch { /* storage may be blocked */ }
  document.documentElement.dataset.atmosphere = liyaofei_mode;
}

export function liyaofei_writeLightState(liyaofei_on, liyaofei_level) {
  const liyaofei_lvl = liyaofei_clampLevel(liyaofei_level);
  try {
    window.localStorage.setItem(liyaofei_lightsOnKey, liyaofei_on ? '1' : '0');
    window.localStorage.setItem(liyaofei_lightLevelKey, String(liyaofei_lvl));
  } catch { /* storage may be blocked */ }
  liyaofei_syncDocumentLight(null, liyaofei_on, liyaofei_lvl);
}

/** Software rasterisers cannot afford environment reflections, spot lights or shadow maps. */
export function liyaofei_isSoftwareRenderer(liyaofei_gl) {
  try {
    const liyaofei_ext = liyaofei_gl?.getExtension('WEBGL_debug_renderer_info');
    const liyaofei_name = String(liyaofei_gl?.getParameter(liyaofei_ext ? liyaofei_ext.UNMASKED_RENDERER_WEBGL : liyaofei_gl.RENDERER) || '');
    return /swiftshader|llvmpipe|software|basic render/i.test(liyaofei_name);
  } catch { return false; }
}

/** Detect integrated vs discrete GPU before WebGL context creation so MSAA/PBR auto-tune for smooth 60+ FPS. */
export function liyaofei_probeGpuTier() {
  try {
    const liyaofei_c = document.createElement('canvas');
    liyaofei_c.width = 1; liyaofei_c.height = 1;
    const liyaofei_g = liyaofei_c.getContext?.('webgl2', { powerPreference: 'high-performance' });
    if (!liyaofei_g) return { renderer: 'WebGL2', software: false, igpu: false };
    const liyaofei_ext = liyaofei_g.getExtension('WEBGL_debug_renderer_info');
    const liyaofei_r = String(liyaofei_g.getParameter(liyaofei_ext ? liyaofei_ext.UNMASKED_RENDERER_WEBGL : liyaofei_g.RENDERER) || 'WebGL2');
    const liyaofei_sw = liyaofei_isSoftwareRenderer(liyaofei_g);
    const liyaofei_igpu = !liyaofei_sw && /\b(intel|uhd|iris|hd graphics|vega\s?\d|radeon\(tm\) graphics)\b/i.test(liyaofei_r);
    liyaofei_g.getExtension('WEBGL_lose_context')?.loseContext();
    return { renderer: liyaofei_r, software: liyaofei_sw, igpu: liyaofei_igpu };
  } catch { return { renderer: 'WebGL2', software: false, igpu: false }; }
}

function liyaofei_classifyMat(liyaofei_mat) {
  const liyaofei_n = String(liyaofei_mat?.name || '').toLowerCase();
  if (liyaofei_n.includes('flood_track') || liyaofei_n.includes('flood')) return { zone: 'track', kind: 'flood', darkenOff: true };
  if (liyaofei_n.includes('led_track')) return { zone: 'track', kind: 'lamp', darkenOff: true };
  if (liyaofei_n.includes('lamp_basket')) return { zone: 'basketball', kind: 'lamp', darkenOff: true };
  for (const liyaofei_zone of ['library','teaching','dance']) if (liyaofei_n.includes('interior_'+liyaofei_zone)) return {zone:liyaofei_zone,kind:'interior',darkenOff:true};
  if (liyaofei_n.includes('interior_hall')) return { zone: 'badminton', kind: 'interior', darkenOff: true };
  if (liyaofei_n.includes('interior_gym') || liyaofei_n.includes('vending')) return { zone: 'fitness', kind: 'interior', darkenOff: true };
  if (liyaofei_n.includes('lamp_garden')) return { zone: 'plaza', kind: 'lamp', darkenOff: true };
  if (liyaofei_n.includes('plinth_glow')) return { zone: 'plaza', kind: 'interior', darkenOff: true };
  if (liyaofei_n.includes('interior')) return { zone: 'badminton', kind: 'interior', darkenOff: false };
  if (liyaofei_n.includes('lamp')) return { zone: 'plaza', kind: 'lamp', darkenOff: true };
  return { zone: 'all', kind: 'glass', darkenOff: false };
}

/**
 * @param {object} liyaofei_renderer WebGLRenderer
 * @param {object} liyaofei_world Scene
 * @param {object} [liyaofei_options] { center, floodlights, pointLights, indoor, materials, reducedMotion, quality, boost }
 */
export function liyaofei_createAtmosphereController(liyaofei_renderer, liyaofei_world, liyaofei_options = {}) {
  const liyaofei_center = liyaofei_options.center || new liyaofei_T.Vector3(0, 0, 0);
  const liyaofei_indoor = Boolean(liyaofei_options.indoor);
  const liyaofei_lite = liyaofei_options.quality === 'lite';
  const liyaofei_boost = liyaofei_options.boost || 1;
  const liyaofei_materials = liyaofei_options.materials || {};
  const liyaofei_pmrem = liyaofei_lite ? null : new liyaofei_T.PMREMGenerator(liyaofei_renderer);
  const liyaofei_envs = {};
  const liyaofei_env = liyaofei_mode => {
    if (liyaofei_lite) return null;
    if (!liyaofei_envs[liyaofei_mode]) {
      const liyaofei_scene = liyaofei_skyScene(liyaofei_mode);
      try {
        liyaofei_envs[liyaofei_mode] = liyaofei_pmrem.fromScene(liyaofei_scene, .025, .1, 48, { size: 128 });
      } finally {
        liyaofei_scene.traverse(liyaofei_node => {
          liyaofei_node.geometry?.dispose();
          liyaofei_node.material?.dispose();
        });
      }
    }
    return liyaofei_envs[liyaofei_mode].texture;
  };

  const liyaofei_hemi = new liyaofei_T.HemisphereLight(0xffffff, 0x000000, 1);
  const liyaofei_sun = new liyaofei_T.DirectionalLight(0xffffff, 1);
  liyaofei_sun.castShadow = !liyaofei_indoor && !liyaofei_lite;
  liyaofei_sun.shadow.mapSize.set(2048, 2048);
  Object.assign(liyaofei_sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 0.5, far: 42 });
  liyaofei_sun.shadow.normalBias = 0.028;
  liyaofei_sun.shadow.bias = -0.00022;
  const liyaofei_rim = new liyaofei_T.DirectionalLight(0xffffff, 1);
  liyaofei_rim.position.set(7, 7, -8);
  liyaofei_world.add(liyaofei_hemi, liyaofei_sun, liyaofei_sun.target, liyaofei_rim, liyaofei_rim.target);

  // Starry Night / Sunset Sky Dome & soft distance FogExp2 (wrapped in a Group so world.children mesh queries stay clean)
  const liyaofei_useSky = liyaofei_options.skyDome ?? !liyaofei_indoor;
  const liyaofei_sky = liyaofei_useSky ? liyaofei_createSkyDome() : null;
  const liyaofei_skyGroup = liyaofei_sky ? new liyaofei_T.Group() : null;
  if (liyaofei_skyGroup) {
    liyaofei_skyGroup.name = 'liyaofei_skyDomeGroup';
    liyaofei_skyGroup.add(liyaofei_sky.mesh);
    liyaofei_world.add(liyaofei_skyGroup);
  }
  const liyaofei_fog = !liyaofei_indoor ? new liyaofei_T.FogExp2(0x0e192b, 0.011) : null;
  if (liyaofei_fog) liyaofei_world.fog = liyaofei_fog;

  // Batched group keeps all zero-light additive halos (1 draw call) and decorative pools (1 draw call)
  // outside direct world.children mesh scans while eliminating 50+ per-sprite/per-pool draw calls.
  const liyaofei_batchGroup = new liyaofei_T.Group();
  liyaofei_batchGroup.name = 'liyaofei_lightFxBatch';
  const liyaofei_zoneIndex = Object.fromEntries(liyaofei_lightZones.map((liyaofei_k, liyaofei_i) => [liyaofei_k, liyaofei_i]));
  const liyaofei_kindIndex = { flood: 0, lamp: 1, interior: 2 };
  const liyaofei_glowSlots = new Float32Array(24);
  const liyaofei_poolSlots = new Float32Array(8);

  // Native zero-light additive glow halos batched into 1 billboard ShaderMaterial draw call
  const liyaofei_glowList = liyaofei_options.glows || [];
  const liyaofei_glowTex = liyaofei_glowList.length ? liyaofei_glowTexture() : null;
  let liyaofei_glowBatch = null;
  if (liyaofei_glowList.length) {
    const liyaofei_n = liyaofei_glowList.length;
    const liyaofei_pos = new Float32Array(liyaofei_n * 12);
    const liyaofei_corner = new Float32Array(liyaofei_n * 8);
    const liyaofei_uv = new Float32Array(liyaofei_n * 8);
    const liyaofei_col = new Float32Array(liyaofei_n * 12);
    const liyaofei_meta = new Float32Array(liyaofei_n * 12); // x=scale, y=peak, z=slotIdx
    const liyaofei_idx = new Uint16Array(liyaofei_n * 6);
    const liyaofei_tmpCol = new liyaofei_T.Color();
    const liyaofei_corners = [[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]];
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_n; liyaofei_i++) {
      const liyaofei_g = liyaofei_glowList[liyaofei_i];
      liyaofei_tmpCol.set(liyaofei_g.color || 0xffdf9e);
      const liyaofei_sc = liyaofei_g.scale || 0.85;
      const liyaofei_pk = (liyaofei_g.opacity ?? 0.62) * (liyaofei_lite ? 0.85 : 1.0);
      const liyaofei_zi = liyaofei_zoneIndex[liyaofei_g.zone || 'plaza'] ?? 4;
      const liyaofei_ki = liyaofei_kindIndex[liyaofei_g.kind || 'lamp'] ?? 1;
      const liyaofei_slot = liyaofei_zi * 3 + liyaofei_ki;
      for (let liyaofei_c = 0; liyaofei_c < 4; liyaofei_c++) {
        const liyaofei_v = liyaofei_i * 4 + liyaofei_c;
        liyaofei_pos[liyaofei_v * 3] = liyaofei_g.pos.x;
        liyaofei_pos[liyaofei_v * 3 + 1] = liyaofei_g.pos.y;
        liyaofei_pos[liyaofei_v * 3 + 2] = liyaofei_g.pos.z;
        liyaofei_corner[liyaofei_v * 2] = liyaofei_corners[liyaofei_c][0];
        liyaofei_corner[liyaofei_v * 2 + 1] = liyaofei_corners[liyaofei_c][1];
        liyaofei_uv[liyaofei_v * 2] = liyaofei_corners[liyaofei_c][2];
        liyaofei_uv[liyaofei_v * 2 + 1] = liyaofei_corners[liyaofei_c][3];
        liyaofei_col[liyaofei_v * 3] = liyaofei_tmpCol.r;
        liyaofei_col[liyaofei_v * 3 + 1] = liyaofei_tmpCol.g;
        liyaofei_col[liyaofei_v * 3 + 2] = liyaofei_tmpCol.b;
        liyaofei_meta[liyaofei_v * 3] = liyaofei_sc;
        liyaofei_meta[liyaofei_v * 3 + 1] = liyaofei_pk;
        liyaofei_meta[liyaofei_v * 3 + 2] = liyaofei_slot;
      }
      const liyaofei_b = liyaofei_i * 4, liyaofei_t = liyaofei_i * 6;
      liyaofei_idx[liyaofei_t] = liyaofei_b; liyaofei_idx[liyaofei_t + 1] = liyaofei_b + 1; liyaofei_idx[liyaofei_t + 2] = liyaofei_b + 2;
      liyaofei_idx[liyaofei_t + 3] = liyaofei_b; liyaofei_idx[liyaofei_t + 4] = liyaofei_b + 2; liyaofei_idx[liyaofei_t + 5] = liyaofei_b + 3;
    }
    const liyaofei_gGeo = new liyaofei_T.BufferGeometry();
    liyaofei_gGeo.setAttribute('position', new liyaofei_T.BufferAttribute(liyaofei_pos, 3));
    liyaofei_gGeo.setAttribute('aCorner', new liyaofei_T.BufferAttribute(liyaofei_corner, 2));
    liyaofei_gGeo.setAttribute('uv', new liyaofei_T.BufferAttribute(liyaofei_uv, 2));
    liyaofei_gGeo.setAttribute('aColor', new liyaofei_T.BufferAttribute(liyaofei_col, 3));
    liyaofei_gGeo.setAttribute('aMeta', new liyaofei_T.BufferAttribute(liyaofei_meta, 3));
    liyaofei_gGeo.setIndex(new liyaofei_T.BufferAttribute(liyaofei_idx, 1));
    const liyaofei_gMat = new liyaofei_T.ShaderMaterial({
      name: 'liyaofei_glowHaloBatch',
      uniforms: { uMap: { value: liyaofei_glowTex }, uSlots: { value: liyaofei_glowSlots } },
      vertexShader: `
        attribute vec2 aCorner;
        attribute vec3 aColor;
        attribute vec3 aMeta;
        uniform float uSlots[24];
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vColor = aColor;
          int idx = int(aMeta.z + 0.5);
          vAlpha = min(1.0, aMeta.y * uSlots[idx]);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec3 wp = position + (right * aCorner.x + up * aCorner.y) * aMeta.x;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha < 0.012) discard;
          vec4 t = texture2D(uMap, vUv);
          float a = t.a * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor * t.rgb * a, a);
        }
      `,
      transparent: true,
      blending: liyaofei_T.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    liyaofei_glowBatch = new liyaofei_T.Mesh(liyaofei_gGeo, liyaofei_gMat);
    liyaofei_glowBatch.name = 'liyaofei_glowHaloBatch';
    liyaofei_glowBatch.frustumCulled = false;
    liyaofei_glowBatch.renderOrder = 6;
    liyaofei_batchGroup.add(liyaofei_glowBatch);
  }

  // Spotlights + Volumetric Cones (supports per-zone routing: track, basketball, etc.)
  const liyaofei_floods = [];
  for (const liyaofei_item of liyaofei_options.floodlights || []) {
    let liyaofei_spot = null;
    if (!liyaofei_lite && !liyaofei_item.noLight) {
      liyaofei_spot = new liyaofei_T.SpotLight(liyaofei_item.color || 0xffe3b0, 0, liyaofei_item.distance || 18, liyaofei_item.angle || Math.PI / 3.8, 0.85, 2.0);
      liyaofei_spot.position.copy(liyaofei_item.from);
      liyaofei_spot.target.position.copy(liyaofei_item.to);
      liyaofei_world.add(liyaofei_spot, liyaofei_spot.target);
    }
    const liyaofei_beam = liyaofei_cone(liyaofei_item.from, liyaofei_item.to, liyaofei_item.radius || 1.2, liyaofei_item.color || 0xf3d49b, liyaofei_item.peak || 0.11);
    liyaofei_world.add(liyaofei_beam);
    liyaofei_floods.push({
      spot: liyaofei_spot,
      beam: liyaofei_beam,
      base: liyaofei_item.power || 18,
      zone: liyaofei_item.zone || 'track',
    });
  }

  // Real Zone PointLights + Radial Ground Glow Pool Decals (decorative noLight pools batched into 1 draw call!)
  const liyaofei_poolTex = (liyaofei_options.pointLights || []).length ? liyaofei_poolTexture() : null;
  const liyaofei_poolGeo = liyaofei_poolTex ? new liyaofei_T.PlaneGeometry(1, 1) : null;
  if (liyaofei_poolGeo) liyaofei_poolGeo.rotateX(-Math.PI / 2);
  const liyaofei_points = [];
  const liyaofei_batchedPools = [];
  for (const liyaofei_item of liyaofei_options.pointLights || []) {
    let liyaofei_pt = null;
    if (!liyaofei_item.noLight) {
      liyaofei_pt = new liyaofei_T.PointLight(liyaofei_item.color || 0xffd796, 0, liyaofei_item.distance || 6.5, liyaofei_item.decay || 1.75);
      liyaofei_pt.position.copy(liyaofei_item.pos);
      liyaofei_world.add(liyaofei_pt);
    }
    const liyaofei_peak = liyaofei_item.poolPeak ? liyaofei_item.poolPeak * (liyaofei_lite ? 1.55 : 1.25) : (liyaofei_lite ? 0.48 : 0.34);
    let liyaofei_pool = null;
    if (liyaofei_poolTex && liyaofei_item.poolRadius) {
      if (liyaofei_item.noLight && !liyaofei_item.liyaofei_fillRange) {
        liyaofei_batchedPools.push({ item: liyaofei_item, peak: liyaofei_peak });
      } else {
        const liyaofei_pMat = new liyaofei_T.MeshBasicMaterial({
          map: liyaofei_poolTex,
          color: liyaofei_item.color || 0xffdba0,
          transparent: true,
          opacity: 0,
          blending: liyaofei_T.AdditiveBlending,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
          toneMapped: false,
        });
        liyaofei_pool = new liyaofei_T.Mesh(liyaofei_poolGeo, liyaofei_pMat);
        liyaofei_pool.position.set(liyaofei_item.pos.x, liyaofei_item.poolY ?? 0.088, liyaofei_item.pos.z);
        const liyaofei_d = liyaofei_item.poolRadius * 2;
        liyaofei_pool.scale.set(liyaofei_d, 1, liyaofei_d);
        liyaofei_pool.renderOrder = 3;
        liyaofei_world.add(liyaofei_pool);
      }
    }
    if (liyaofei_pt || liyaofei_pool) {
      liyaofei_points.push({
        light: liyaofei_pt,
        pool: liyaofei_pool,
        base: liyaofei_item.power || 8,
        liyaofei_fillRange: liyaofei_item.liyaofei_fillRange || 0,
        liyaofei_normalRange: liyaofei_pt?.distance,
        poolPeak: liyaofei_peak,
        zone: liyaofei_item.zone || 'plaza',
      });
    }
  }
  let liyaofei_poolBatch = null;
  if (liyaofei_batchedPools.length && liyaofei_poolTex) {
    const liyaofei_n = liyaofei_batchedPools.length;
    const liyaofei_pos = new Float32Array(liyaofei_n * 12);
    const liyaofei_uv = new Float32Array(liyaofei_n * 8);
    const liyaofei_col = new Float32Array(liyaofei_n * 12);
    const liyaofei_meta = new Float32Array(liyaofei_n * 8); // x=peak, y=zoneIdx
    const liyaofei_idx = new Uint16Array(liyaofei_n * 6);
    const liyaofei_tmpCol = new liyaofei_T.Color();
    const liyaofei_quad = [[-1, 1, 0, 0], [1, 1, 1, 0], [1, -1, 1, 1], [-1, -1, 0, 1]];
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_n; liyaofei_i++) {
      const { item: liyaofei_it, peak: liyaofei_pk } = liyaofei_batchedPools[liyaofei_i];
      liyaofei_tmpCol.set(liyaofei_it.color || 0xffdba0);
      const liyaofei_r = liyaofei_it.poolRadius;
      const liyaofei_y = liyaofei_it.poolY ?? 0.088;
      const liyaofei_zi = liyaofei_zoneIndex[liyaofei_it.zone || 'plaza'] ?? 4;
      for (let liyaofei_c = 0; liyaofei_c < 4; liyaofei_c++) {
        const liyaofei_v = liyaofei_i * 4 + liyaofei_c;
        liyaofei_pos[liyaofei_v * 3] = liyaofei_it.pos.x + liyaofei_quad[liyaofei_c][0] * liyaofei_r;
        liyaofei_pos[liyaofei_v * 3 + 1] = liyaofei_y;
        liyaofei_pos[liyaofei_v * 3 + 2] = liyaofei_it.pos.z + liyaofei_quad[liyaofei_c][1] * liyaofei_r;
        liyaofei_uv[liyaofei_v * 2] = liyaofei_quad[liyaofei_c][2];
        liyaofei_uv[liyaofei_v * 2 + 1] = liyaofei_quad[liyaofei_c][3];
        liyaofei_col[liyaofei_v * 3] = liyaofei_tmpCol.r;
        liyaofei_col[liyaofei_v * 3 + 1] = liyaofei_tmpCol.g;
        liyaofei_col[liyaofei_v * 3 + 2] = liyaofei_tmpCol.b;
        liyaofei_meta[liyaofei_v * 2] = liyaofei_pk;
        liyaofei_meta[liyaofei_v * 2 + 1] = liyaofei_zi;
      }
      const liyaofei_b = liyaofei_i * 4, liyaofei_t = liyaofei_i * 6;
      liyaofei_idx[liyaofei_t] = liyaofei_b; liyaofei_idx[liyaofei_t + 1] = liyaofei_b + 1; liyaofei_idx[liyaofei_t + 2] = liyaofei_b + 2;
      liyaofei_idx[liyaofei_t + 3] = liyaofei_b; liyaofei_idx[liyaofei_t + 4] = liyaofei_b + 2; liyaofei_idx[liyaofei_t + 5] = liyaofei_b + 3;
    }
    const liyaofei_pGeo = new liyaofei_T.BufferGeometry();
    liyaofei_pGeo.setAttribute('position', new liyaofei_T.BufferAttribute(liyaofei_pos, 3));
    liyaofei_pGeo.setAttribute('uv', new liyaofei_T.BufferAttribute(liyaofei_uv, 2));
    liyaofei_pGeo.setAttribute('aColor', new liyaofei_T.BufferAttribute(liyaofei_col, 3));
    liyaofei_pGeo.setAttribute('aMeta', new liyaofei_T.BufferAttribute(liyaofei_meta, 2));
    liyaofei_pGeo.setIndex(new liyaofei_T.BufferAttribute(liyaofei_idx, 1));
    const liyaofei_pMat = new liyaofei_T.ShaderMaterial({
      name: 'liyaofei_poolDecalBatch',
      uniforms: { uMap: { value: liyaofei_poolTex }, uZones: { value: liyaofei_poolSlots } },
      vertexShader: `
        attribute vec3 aColor;
        attribute vec2 aMeta;
        uniform float uZones[8];
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vColor = aColor;
          int zi = int(aMeta.y + 0.5);
          vAlpha = aMeta.x * uZones[zi];
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha < 0.008) discard;
          vec4 t = texture2D(uMap, vUv);
          float a = t.a * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor * t.rgb * a, a);
        }
      `,
      transparent: true,
      blending: liyaofei_T.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      toneMapped: false,
    });
    liyaofei_poolBatch = new liyaofei_T.Mesh(liyaofei_pGeo, liyaofei_pMat);
    liyaofei_poolBatch.name = 'liyaofei_poolDecalBatch';
    liyaofei_poolBatch.frustumCulled = false;
    liyaofei_poolBatch.renderOrder = 3;
    liyaofei_batchGroup.add(liyaofei_poolBatch);
  }
  if (liyaofei_batchGroup.children.length) liyaofei_world.add(liyaofei_batchGroup);

  const liyaofei_base = new Map();
  const liyaofei_offColor = new liyaofei_T.Color(0x262930);
  function liyaofei_capEmissive(liyaofei_mat) {
    const liyaofei_raw = liyaofei_mat.emissiveIntensity || 0;
    const liyaofei_name = String(liyaofei_mat.name || '').toLowerCase();
    if (liyaofei_name.includes('flood')) return Math.min(liyaofei_raw, 2.0);
    if (liyaofei_name.includes('lamp')) return Math.min(liyaofei_raw, 2.1);
    if (liyaofei_name.includes('interior')) return Math.min(liyaofei_raw, 2.0);
    if (liyaofei_name.includes('plinth') || liyaofei_name.includes('led')) return Math.min(liyaofei_raw, 1.85);
    return Math.min(liyaofei_raw, 1.15);
  }
  function liyaofei_cacheMat(liyaofei_mat) {
    if (!liyaofei_mat?.emissive || liyaofei_base.has(liyaofei_mat)) return;
    liyaofei_base.set(liyaofei_mat, {
      emissive: liyaofei_capEmissive(liyaofei_mat),
      color: liyaofei_mat.color ? liyaofei_mat.color.clone() : null,
      info: liyaofei_classifyMat(liyaofei_mat),
    });
  }
  for (const liyaofei_mat of Object.values(liyaofei_materials)) liyaofei_cacheMat(liyaofei_mat);

  let liyaofei_mode = liyaofei_readAtmosphere();
  const liyaofei_savedLight = liyaofei_readLightState();
  let liyaofei_lightsOn = liyaofei_savedLight.on;
  let liyaofei_lightLevel = liyaofei_savedLight.level;
  let liyaofei_zones = liyaofei_readLightZones();
  let liyaofei_from = liyaofei_PRESETS[liyaofei_mode];
  let liyaofei_to = liyaofei_from;
  let liyaofei_progress = 1;
  let liyaofei_started = 0;
  const liyaofei_colorA = new liyaofei_T.Color(), liyaofei_colorB = new liyaofei_T.Color();
  const liyaofei_background = new liyaofei_T.Color();
  let liyaofei_disposed = false;

  function liyaofei_activeZoneRatio() {
    const liyaofei_cnt = liyaofei_lightZones.filter(liyaofei_k => liyaofei_zones[liyaofei_k]).length;
    return liyaofei_cnt / liyaofei_lightZones.length;
  }

  function liyaofei_effFactor() {
    if (!liyaofei_lightsOn || liyaofei_lightLevel <= 0) return 0;
    return (liyaofei_lightLevel / 100) * Math.max(0.0, liyaofei_activeZoneRatio() > 0 ? 1 : 0);
  }

  // These three transient channels use the existing dimmer fade and never enter stored user preferences.
  const liyaofei_fillTargets = new Map(Object.values(liyaofei_ROOM_CHANNELS).map(liyaofei_key => [liyaofei_key, 0]));
  function liyaofei_goalEff(liyaofei_zone) {
    if (liyaofei_fillTargets.has(liyaofei_zone)) return liyaofei_fillTargets.get(liyaofei_zone);
    if (!liyaofei_lightsOn || liyaofei_lightLevel <= 0) return 0;
    if (liyaofei_zone === 'all') return (liyaofei_lightLevel / 100) * liyaofei_activeZoneRatio();
    return liyaofei_zones[liyaofei_zone] === false ? 0 : (liyaofei_lightLevel / 100);
  }

  const liyaofei_keys=[...liyaofei_lightZones,'all', ...liyaofei_fillTargets.keys()];
  const liyaofei_values=Object.fromEntries(liyaofei_keys.map(liyaofei_k=>[liyaofei_k,liyaofei_goalEff(liyaofei_k)]));
  let liyaofei_fadeFrom=null,liyaofei_fadeAt=0;
  function liyaofei_zoneEff(liyaofei_zone){return liyaofei_values[liyaofei_zone]??0;}
  function liyaofei_retarget(){
    liyaofei_fadeFrom={...liyaofei_values};liyaofei_fadeAt=performance.now();
    if(liyaofei_options.reducedMotion){for(const liyaofei_k of liyaofei_keys) liyaofei_values[liyaofei_k]=liyaofei_goalEff(liyaofei_k);liyaofei_fadeFrom=null;}
    liyaofei_apply(liyaofei_from,liyaofei_to,liyaofei_ease(liyaofei_progress));
  }

  function liyaofei_apply(liyaofei_a, liyaofei_b, liyaofei_t) {
    const liyaofei_pick = liyaofei_key => liyaofei_mix(liyaofei_a[liyaofei_key], liyaofei_b[liyaofei_key], liyaofei_t);
    const liyaofei_blend = liyaofei_key => liyaofei_colorA.set(liyaofei_a[liyaofei_key]).lerp(liyaofei_colorB.set(liyaofei_b[liyaofei_key]), liyaofei_t).getHex();
    const liyaofei_eff = liyaofei_effFactor() * (0.25 + 0.75 * liyaofei_activeZoneRatio());
    // Calm architectural moonlight floor even when every zone is off so 3D geometry stays legible
    const liyaofei_ambientMul = 0.44 + 0.56 * liyaofei_eff;
    const liyaofei_sunMul = 0.52 + 0.48 * liyaofei_eff;
    const liyaofei_exposureMul = 0.80 + 0.26 * liyaofei_eff;

    liyaofei_background.set(liyaofei_blend('background'));
    liyaofei_world.background = liyaofei_indoor ? liyaofei_background : null;
    if (liyaofei_sky) {
      liyaofei_sky.uniforms.liyaofei_dusk.value = liyaofei_pick('duskFactor');
      liyaofei_sky.uniforms.liyaofei_lightEff.value = liyaofei_eff;
    }
    if (liyaofei_fog) {
      liyaofei_fog.color.setHex(liyaofei_blend('fog'));
      liyaofei_fog.density = liyaofei_pick('fogDensity');
    }
    liyaofei_renderer.toneMappingExposure = liyaofei_pick('exposure') * liyaofei_exposureMul;
    liyaofei_world.environmentIntensity = liyaofei_pick('envIntensity') * (0.38 + 0.62 * liyaofei_eff);
    liyaofei_hemi.color.setHex(liyaofei_blend('sky'));
    liyaofei_hemi.groundColor.setHex(liyaofei_blend('ground'));
    liyaofei_hemi.intensity = liyaofei_pick('hemi') * liyaofei_ambientMul * (liyaofei_lite ? 1.7 : 1) * liyaofei_boost;
    liyaofei_sun.color.setHex(liyaofei_blend('sun'));
    liyaofei_sun.intensity = liyaofei_pick('sunIntensity') * liyaofei_sunMul * (liyaofei_lite ? 1.45 : 1) * liyaofei_boost;
    const liyaofei_elev = liyaofei_T.MathUtils.degToRad(liyaofei_pick('sunElevation'));
    const liyaofei_azim = liyaofei_T.MathUtils.degToRad(liyaofei_pick('sunAzimuth'));
    liyaofei_sun.position.set(
      liyaofei_center.x + 20 * Math.cos(liyaofei_elev) * Math.sin(liyaofei_azim),
      liyaofei_center.y + 20 * Math.sin(liyaofei_elev),
      liyaofei_center.z + 20 * Math.cos(liyaofei_elev) * Math.cos(liyaofei_azim));
    liyaofei_sun.target.position.copy(liyaofei_center);
    liyaofei_rim.color.setHex(liyaofei_blend('rim'));
    liyaofei_rim.intensity = liyaofei_pick('rimIntensity') * liyaofei_ambientMul;
    liyaofei_rim.target.position.copy(liyaofei_center);

    // Update Spotlights & Volumetric Cones per zone
    const liyaofei_baseFlood = liyaofei_pick('flood');
    const liyaofei_baseCone = liyaofei_pick('cone');
    for (const liyaofei_f of liyaofei_floods) {
      const liyaofei_z = liyaofei_zoneEff(liyaofei_f.zone);
      const liyaofei_flood = liyaofei_baseFlood * liyaofei_z;
      const liyaofei_coneOpacity = liyaofei_baseCone * liyaofei_z;
      if (liyaofei_f.spot) {
        liyaofei_f.spot.intensity = liyaofei_f.base * liyaofei_flood;
      }
      if (liyaofei_f.beam.material.uniforms?.uOpacity) liyaofei_f.beam.material.uniforms.uOpacity.value = liyaofei_coneOpacity;
      else liyaofei_f.beam.material.opacity = liyaofei_coneOpacity;
      liyaofei_f.beam.visible = liyaofei_coneOpacity > 0.015;
    }

    // Update Zone PointLights & Ground Light Pools (basketball, badminton, fitness, plaza)
    const liyaofei_baseLamp = liyaofei_pick('lamp');
    for (const liyaofei_p of liyaofei_points) {
      const liyaofei_z = liyaofei_zoneEff(liyaofei_p.zone);
      const liyaofei_floor = liyaofei_p.liyaofei_fillRange ? liyaofei_zoneEff('liyaofei_fill_' + liyaofei_p.zone) : 0;
      const liyaofei_val = liyaofei_baseLamp * Math.max(liyaofei_z, liyaofei_floor);
      if (liyaofei_p.light) {
        liyaofei_p.light.intensity = liyaofei_p.base * liyaofei_val;
        if (liyaofei_p.liyaofei_fillRange) {
          liyaofei_p.light.distance = liyaofei_floor > liyaofei_z
            ? liyaofei_mix(liyaofei_p.liyaofei_fillRange, liyaofei_p.liyaofei_normalRange, liyaofei_z / liyaofei_floor)
            : liyaofei_p.liyaofei_normalRange;
        }
      }
      if (liyaofei_p.pool) {
        liyaofei_p.pool.material.opacity = liyaofei_p.poolPeak * liyaofei_val;
        liyaofei_p.pool.visible = liyaofei_val > 0.015;
      }
    }

    // Update batched decorative ground pools & glow halos in O(8) uniform writes (0 draw-call overhead)
    const liyaofei_baseInt = liyaofei_pick('interior');
    let liyaofei_anyGlow = 0, liyaofei_anyPool = 0;
    for (let liyaofei_zi = 0; liyaofei_zi < liyaofei_lightZones.length; liyaofei_zi++) {
      const liyaofei_ze = liyaofei_zoneEff(liyaofei_lightZones[liyaofei_zi]);
      const liyaofei_pv = liyaofei_baseLamp * liyaofei_ze;
      liyaofei_poolSlots[liyaofei_zi] = liyaofei_pv;
      if (liyaofei_pv > liyaofei_anyPool) liyaofei_anyPool = liyaofei_pv;
      const liyaofei_gf = liyaofei_baseFlood * liyaofei_ze;
      const liyaofei_gl = liyaofei_baseLamp * liyaofei_ze;
      const liyaofei_gi = liyaofei_baseInt * liyaofei_ze;
      liyaofei_glowSlots[liyaofei_zi * 3] = liyaofei_gf;
      liyaofei_glowSlots[liyaofei_zi * 3 + 1] = liyaofei_gl;
      liyaofei_glowSlots[liyaofei_zi * 3 + 2] = liyaofei_gi;
      const liyaofei_gm = Math.max(liyaofei_gf, liyaofei_gl, liyaofei_gi);
      if (liyaofei_gm > liyaofei_anyGlow) liyaofei_anyGlow = liyaofei_gm;
    }
    if (liyaofei_poolBatch) liyaofei_poolBatch.visible = liyaofei_anyPool > 0.015;
    if (liyaofei_glowBatch) liyaofei_glowBatch.visible = liyaofei_anyGlow > 0.012;

    // Update GLB Emissive Materials per zone + powered-off matte charcoal darkening
    for (const [liyaofei_mat, liyaofei_meta] of liyaofei_base) {
      const { zone: liyaofei_zName, kind: liyaofei_kind, darkenOff: liyaofei_dark } = liyaofei_meta.info;
      const liyaofei_floor = liyaofei_kind === 'interior' && liyaofei_dark ? liyaofei_zoneEff('liyaofei_fill_' + liyaofei_zName) : 0;
      const liyaofei_ze = Math.max(liyaofei_zoneEff(liyaofei_zName), liyaofei_floor);
      const liyaofei_mult = liyaofei_kind === 'glass'
        ? liyaofei_pick('glass') * (0.14 + 0.86 * liyaofei_ze)
        : liyaofei_pick(liyaofei_kind) * liyaofei_ze;
      liyaofei_mat.emissiveIntensity = liyaofei_meta.emissive * liyaofei_mult;
      if (liyaofei_dark && liyaofei_meta.color && liyaofei_mat.color) {
        liyaofei_mat.color.copy(liyaofei_offColor).lerp(liyaofei_meta.color, Math.min(1, liyaofei_ze * 1.4));
      }
    }
  }

  function liyaofei_snap(liyaofei_preset, liyaofei_target) {
    liyaofei_world.environment = liyaofei_env(liyaofei_target);
    liyaofei_apply(liyaofei_preset, liyaofei_preset, 0);
  }

  liyaofei_writeAtmosphere(liyaofei_mode);
  liyaofei_syncDocumentLight(liyaofei_mode, liyaofei_lightsOn && liyaofei_activeZoneRatio() > 0, liyaofei_lightLevel);
  liyaofei_snap(liyaofei_PRESETS[liyaofei_mode], liyaofei_mode);

  return {
    get mode() { return liyaofei_mode; },
    get lightsEnabled() { return liyaofei_lightsOn && liyaofei_lightLevel > 0 && liyaofei_activeZoneRatio() > 0; },
    get lightLevel() { return liyaofei_lightLevel; },
    get lightZones() { return { ...liyaofei_zones }; },
    get plazaEff() { return liyaofei_zoneEff('plaza'); },
    get overallEff() { return liyaofei_effFactor() * liyaofei_activeZoneRatio(); },
    get transitioning() { return liyaofei_progress < 1 || Boolean(liyaofei_fadeFrom); },
    liyaofei_prepareLightPrograms(liyaofei_camera) {
      // At saved 0% the first render skips every beam, glow and pool. One of each covers all eight zones.
      const liyaofei_pool = liyaofei_points.find(liyaofei_point => liyaofei_point.pool)?.pool;
      for (const liyaofei_mesh of [liyaofei_sky?.mesh, liyaofei_floods[0]?.beam, liyaofei_pool, liyaofei_poolBatch, liyaofei_glowBatch]) {
        if (liyaofei_mesh) liyaofei_renderer.compile(liyaofei_mesh, liyaofei_camera, liyaofei_world);
      }
    },
    liyaofei_setInteriorContext(liyaofei_cutaway, liyaofei_roaming) {
      if (liyaofei_disposed) return false;
      let liyaofei_changed = false;
      for (const [liyaofei_venue, liyaofei_key] of Object.entries(liyaofei_ROOM_CHANNELS)) {
        const liyaofei_inside = liyaofei_roaming === liyaofei_venue;
        const liyaofei_open = liyaofei_cutaway === 'all' || liyaofei_cutaway === liyaofei_venue;
        const liyaofei_goal = liyaofei_inside || liyaofei_open ? liyaofei_INTERIOR_FLOOR : 0;
        if (liyaofei_goal !== liyaofei_fillTargets.get(liyaofei_key)) {
          liyaofei_fillTargets.set(liyaofei_key, liyaofei_goal);
          liyaofei_changed = true;
        }
        // A camera entering mid-fade needs the full floor on its very first indoor frame.
        if (liyaofei_inside && liyaofei_values[liyaofei_key] < liyaofei_goal) {
          liyaofei_values[liyaofei_key] = liyaofei_goal;
          liyaofei_changed = true;
        }
      }
      if (liyaofei_changed) liyaofei_retarget();
      return liyaofei_changed;
    },
    set(liyaofei_next, liyaofei_immediate = false) {
      if (!liyaofei_atmospheres.includes(liyaofei_next) || liyaofei_disposed) return;
      const liyaofei_before = liyaofei_mode;
      if (liyaofei_before !== liyaofei_next) liyaofei_renderer.shadowMap.needsUpdate=true;
      liyaofei_mode = liyaofei_next;
      liyaofei_writeAtmosphere(liyaofei_next);
      if (liyaofei_immediate || liyaofei_options.reducedMotion) { liyaofei_from = liyaofei_to = liyaofei_PRESETS[liyaofei_next]; liyaofei_progress = 1; liyaofei_snap(liyaofei_PRESETS[liyaofei_next], liyaofei_next); return; }
      if (liyaofei_before === liyaofei_next && liyaofei_progress >= 1) return;
      liyaofei_from = liyaofei_progress < 1 ? liyaofei_PRESETS[liyaofei_before] : liyaofei_to;
      liyaofei_to = liyaofei_PRESETS[liyaofei_next];
      liyaofei_progress = 0;
      liyaofei_started = performance.now();
      liyaofei_world.environment = liyaofei_env(liyaofei_next);
      liyaofei_apply(liyaofei_from, liyaofei_to, 0);
    },
    setLightsEnabled(liyaofei_next) {
      if (liyaofei_disposed) return this.lightsEnabled;
      liyaofei_lightsOn = Boolean(liyaofei_next);
      if (liyaofei_lightsOn) {
        if (liyaofei_lightLevel === 0) liyaofei_lightLevel = liyaofei_defaultLightLevel;
        if (liyaofei_activeZoneRatio() === 0) {
          liyaofei_zones = liyaofei_defaultZones();
          liyaofei_writeLightZones(liyaofei_zones);
        }
      }
      liyaofei_writeLightState(liyaofei_lightsOn, liyaofei_lightLevel);
      liyaofei_retarget();
      return this.lightsEnabled;
    },
    setLightLevel(liyaofei_next) {
      if (liyaofei_disposed) return liyaofei_lightLevel;
      liyaofei_lightLevel = liyaofei_clampLevel(liyaofei_next);
      liyaofei_lightsOn = liyaofei_lightLevel > 0;
      if (liyaofei_lightsOn && liyaofei_activeZoneRatio() === 0) {
        liyaofei_zones = liyaofei_defaultZones();
        liyaofei_writeLightZones(liyaofei_zones);
      }
      liyaofei_writeLightState(liyaofei_lightsOn, liyaofei_lightLevel);
      liyaofei_retarget();
      return liyaofei_lightLevel;
    },
    setZoneEnabled(liyaofei_zone, liyaofei_on) {
      if (liyaofei_disposed || !liyaofei_lightZones.includes(liyaofei_zone)) return this.lightZones;
      liyaofei_zones[liyaofei_zone] = Boolean(liyaofei_on);
      if (liyaofei_on && (!liyaofei_lightsOn || liyaofei_lightLevel === 0)) {
        liyaofei_lightsOn = true;
        if (liyaofei_lightLevel === 0) liyaofei_lightLevel = liyaofei_defaultLightLevel;
      }
      liyaofei_writeLightZones(liyaofei_zones);
      liyaofei_writeLightState(liyaofei_lightsOn && liyaofei_activeZoneRatio() > 0, liyaofei_lightLevel);
      liyaofei_retarget();
      return this.lightZones;
    },
    setAllZones(liyaofei_on) {
      if (liyaofei_disposed) return this.lightZones;
      for (const liyaofei_k of liyaofei_lightZones) liyaofei_zones[liyaofei_k] = Boolean(liyaofei_on);
      liyaofei_writeLightZones(liyaofei_zones);
      return this.setLightsEnabled(liyaofei_on);
    },
    update(liyaofei_now) {
      if (liyaofei_disposed || !this.transitioning) return false;
      if(liyaofei_fadeFrom){
        const liyaofei_t=Math.min(1,Math.max(0,(liyaofei_now-liyaofei_fadeAt)/180));
        for(const liyaofei_k of liyaofei_keys)liyaofei_values[liyaofei_k]=liyaofei_mix(liyaofei_fadeFrom[liyaofei_k],liyaofei_goalEff(liyaofei_k),liyaofei_ease(liyaofei_t));
        if(liyaofei_t===1)liyaofei_fadeFrom=null;
      }
      if (liyaofei_progress < 1) liyaofei_progress = Math.min(1, (liyaofei_now - liyaofei_started) / liyaofei_DURATION);
      liyaofei_apply(liyaofei_from, liyaofei_to, liyaofei_ease(liyaofei_progress));
      return true;
    },
    toggle() { this.set(liyaofei_mode === 'night' ? 'dusk' : 'night'); return liyaofei_mode; },
    registerMaterials(liyaofei_next) {
      for (const liyaofei_mat of Object.values(liyaofei_next || {})) liyaofei_cacheMat(liyaofei_mat);
      liyaofei_apply(liyaofei_to, liyaofei_to, 0);
    },
    dispose() {
      if (liyaofei_disposed) return;
      liyaofei_disposed = true;
      liyaofei_world.environment = null;
      for (const liyaofei_target of Object.values(liyaofei_envs)) liyaofei_target.dispose();
      liyaofei_pmrem?.dispose();
      for (const liyaofei_f of liyaofei_floods) { liyaofei_f.beam.geometry.dispose(); liyaofei_f.beam.material.dispose(); liyaofei_f.spot?.dispose(); }
      for (const liyaofei_p of liyaofei_points) { liyaofei_p.pool?.material.dispose(); liyaofei_p.light?.dispose(); }
      if (liyaofei_glowBatch) { liyaofei_glowBatch.geometry.dispose(); liyaofei_glowBatch.material.dispose(); }
      if (liyaofei_poolBatch) { liyaofei_poolBatch.geometry.dispose(); liyaofei_poolBatch.material.dispose(); }
      liyaofei_batchGroup.removeFromParent();
      liyaofei_glowTex?.dispose();
      if (liyaofei_sky) { liyaofei_skyGroup?.removeFromParent(); liyaofei_sky.mesh.geometry.dispose(); liyaofei_sky.mesh.material.dispose(); }
      if (liyaofei_fog && liyaofei_world.fog === liyaofei_fog) liyaofei_world.fog = null;
      liyaofei_poolGeo?.dispose();
      liyaofei_poolTex?.dispose();
      liyaofei_sun.shadow.dispose();
      liyaofei_hemi.dispose(); liyaofei_sun.dispose(); liyaofei_rim.dispose();
    },
  };
}
