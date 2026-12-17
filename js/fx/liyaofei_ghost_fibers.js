// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-17 | 大模型：Antigravity（Gemini 4 模型）
// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 原生复刻 React Bits「Ghost Fibers」：WebGL2 GLSL 景深流光纤维着色器背景（含 Canvas 2D 优雅降级），
// 实时联动全站 data-atmosphere（暗夜展馆/落日流金）与 --liyaofei_light-level（0%–100% 调光），零框架零外网。

const liyaofei_VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const liyaofei_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uLight;
uniform float uDusk;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec2 m = (uMouse - 0.5) * 0.34;
  float t = uTime * 0.22;

  // Palette: Obsidian & Brushed Champagne Gold (Night) <-> Plum Obsidian & Rose Amber (Golden Dusk)
  vec3 cCoreNight = vec3(0.98, 0.90, 0.72);
  vec3 cGlowNight = vec3(0.84, 0.68, 0.42);
  vec3 cDeepNight = vec3(0.46, 0.32, 0.16);

  vec3 cCoreDusk = vec3(1.00, 0.86, 0.68);
  vec3 cGlowDusk = vec3(0.90, 0.58, 0.36);
  vec3 cDeepDusk = vec3(0.58, 0.28, 0.42);

  vec3 cCore = mix(cCoreNight, cCoreDusk, uDusk);
  vec3 cGlow = mix(cGlowNight, cGlowDusk, uDusk);
  vec3 cDeep = mix(cDeepNight, cDeepDusk, uDusk);

  vec3 col = vec3(0.0);
  float alphaAcc = 0.0;

  // 7 layered luminous ghost fibers drifting with atmospheric depth-of-field
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float depth = 0.32 + fi * 0.11; // 0.32 (far soft bokeh) -> 0.98 (near sharp filament)
    float phase = fi * 1.47 + hash(fi + 3.1) * 4.0;
    float tilt = mix(-0.34, 0.42, fi / 6.0);
    float ca = cos(tilt), sa = sin(tilt);
    vec2 p = mat2(ca, -sa, sa, ca) * (uv - m * depth * 0.55);

    // Ribbon folding wave with secondary harmonic twist
    float x = p.x * (1.25 + fi * 0.14);
    float wave = sin(x * 1.65 + t * (0.75 + fi * 0.11) + phase) * 0.23
               + sin(x * 3.10 - t * (0.48 + fi * 0.07) + phase * 1.7) * 0.085
               + cos(x * 0.85 + t * 0.32 - fi) * 0.12;
    float yOffset = (fi - 3.0) * 0.155;
    float d = abs(p.y - yOffset - wave);

    // Depth-of-field width: far strands are misty silk veils, near strands have crisp luminous cores
    float dofBlur = mix(0.095, 0.011, smoothstep(0.32, 0.98, depth));
    float coreSharp = mix(0.016, 0.0028, smoothstep(0.32, 0.98, depth));

    // Gentle longitudinal fade so fibers float organically without harsh viewport cuts
    float env = exp(-p.x * p.x * 0.55) * (0.65 + 0.35 * sin(x * 1.1 + t * 0.6 + fi));
    float core = exp(-d / coreSharp) * 0.82;
    float halo = exp(-d / dofBlur) * 0.32;
    float veil = exp(-d / (dofBlur * 3.1)) * 0.09;

    vec3 strandCol = cCore * core + cGlow * halo + cDeep * veil;
    float weight = env * mix(0.42, 0.92, depth);
    col += strandCol * weight;
    alphaAcc += (core * 0.65 + halo * 0.45 + veil * 0.25) * weight;
  }

  // Sync intensity cleanly with 0%-100% 3D dimmer (keeps whisper-soft moonlight silk at 0%)
  float gain = (0.14 + uLight * 0.42);
  col *= gain;
  float a = clamp(alphaAcc * gain * 0.95, 0.0, 0.72);
  fragColor = vec4(col, a);
}`;

function liyaofei_isSoftwareWebGL(liyaofei_gl) {
  try {
    const liyaofei_ext = liyaofei_gl?.getExtension('WEBGL_debug_renderer_info');
    const liyaofei_name = String(liyaofei_gl?.getParameter(liyaofei_ext ? liyaofei_ext.UNMASKED_RENDERER_WEBGL : liyaofei_gl.RENDERER) || '');
    return /swiftshader|llvmpipe|software|basic render/i.test(liyaofei_name);
  } catch { return false; }
}

function liyaofei_readAtmosphereState() {
  const liyaofei_root = document.documentElement;
  const liyaofei_dusk = liyaofei_root.dataset.atmosphere === 'dusk' ? 1 : 0;
  const liyaofei_raw = parseFloat(getComputedStyle(liyaofei_root).getPropertyValue('--liyaofei_light-level'));
  const liyaofei_light = Number.isFinite(liyaofei_raw) ? Math.max(0, Math.min(1, liyaofei_raw)) : 0.55;
  return { dusk: liyaofei_dusk, light: liyaofei_light };
}

// One clock per background, stopped completely when the 3D workspace or cover takes focus.
function liyaofei_fiberClock(liyaofei_paint,liyaofei_static=false){
  let liyaofei_frame=0,liyaofei_timer=0,liyaofei_dead=false;
  const liyaofei_docEvents=['liyaofei:fullscreen','visibilitychange'];
  const liyaofei_winEvents=['liyaofei:cover-replay','liyaofei:cover-closed'];
  const liyaofei_blocked=()=>liyaofei_dead||document.hidden||document.documentElement.classList.contains('liyaofei_twin_fs_lock')||document.documentElement.dataset.cover==='open';
  const liyaofei_stop=()=>{cancelAnimationFrame(liyaofei_frame);clearTimeout(liyaofei_timer);liyaofei_frame=liyaofei_timer=0;};
  const liyaofei_next=()=>{if(liyaofei_blocked()||liyaofei_frame||liyaofei_timer)return;liyaofei_frame=requestAnimationFrame(liyaofei_now=>{liyaofei_frame=0;if(liyaofei_blocked())return;liyaofei_paint(liyaofei_now);if(!liyaofei_static)liyaofei_timer=setTimeout(()=>{liyaofei_timer=0;liyaofei_next();},1000/30);});};
  const liyaofei_sync=()=>{liyaofei_stop();liyaofei_next();};
  for(const liyaofei_type of liyaofei_docEvents)document.addEventListener(liyaofei_type,liyaofei_sync);
  for(const liyaofei_type of liyaofei_winEvents)window.addEventListener(liyaofei_type,liyaofei_sync);
  return {refresh:liyaofei_next,dispose(){liyaofei_dead=true;liyaofei_stop();for(const liyaofei_type of liyaofei_docEvents)document.removeEventListener(liyaofei_type,liyaofei_sync);for(const liyaofei_type of liyaofei_winEvents)window.removeEventListener(liyaofei_type,liyaofei_sync);}};
}

function liyaofei_mountCanvas2DFibers(liyaofei_canvas, liyaofei_opts) {
  const liyaofei_ctx = liyaofei_canvas.getContext('2d');
  if (!liyaofei_ctx) return null;
  const liyaofei_reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const liyaofei_host = liyaofei_opts.host || null;
  let liyaofei_w = 1200, liyaofei_h = 800, liyaofei_raf = 0, liyaofei_t0 = performance.now();

  function liyaofei_resize() {
    const liyaofei_rect = liyaofei_host ? liyaofei_host.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    liyaofei_w = Math.max(300, Math.round(liyaofei_rect.width));
    liyaofei_h = Math.max(200, Math.round(liyaofei_rect.height));
    const liyaofei_dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    liyaofei_canvas.width = Math.round(liyaofei_w * liyaofei_dpr);
    liyaofei_canvas.height = Math.round(liyaofei_h * liyaofei_dpr);
    liyaofei_ctx.setTransform(liyaofei_dpr, 0, 0, liyaofei_dpr, 0, 0);
  }

  function liyaofei_draw(liyaofei_now) {
    liyaofei_raf = 0;
    const liyaofei_t = (liyaofei_now - liyaofei_t0) * 0.00035;
    const { dusk: liyaofei_dusk, light: liyaofei_light } = liyaofei_readAtmosphereState();
    const liyaofei_gain = (0.16 + liyaofei_light * 0.44) * (liyaofei_opts.intensity ?? 1);
    liyaofei_ctx.clearRect(0, 0, liyaofei_w, liyaofei_h);
    liyaofei_ctx.globalCompositeOperation = 'lighter';

    for (let liyaofei_i = 0; liyaofei_i < 6; liyaofei_i++) {
      const liyaofei_ratio = liyaofei_i / 5;
      const liyaofei_yBase = liyaofei_h * (0.20 + liyaofei_ratio * 0.62);
      const liyaofei_grad = liyaofei_ctx.createLinearGradient(0, 0, liyaofei_w, liyaofei_h * 0.35);
      const liyaofei_rgb = liyaofei_dusk ? '234, 166, 108' : '226, 192, 132';
      liyaofei_grad.addColorStop(0, `rgba(${liyaofei_rgb}, 0)`);
      liyaofei_grad.addColorStop(0.32, `rgba(${liyaofei_rgb}, ${(0.18 + liyaofei_ratio * 0.24) * liyaofei_gain})`);
      liyaofei_grad.addColorStop(0.68, `rgba(255, 240, 212, ${(0.24 + liyaofei_ratio * 0.28) * liyaofei_gain})`);
      liyaofei_grad.addColorStop(1, `rgba(${liyaofei_rgb}, 0)`);

      liyaofei_ctx.beginPath();
      for (let liyaofei_x = -20; liyaofei_x <= liyaofei_w + 20; liyaofei_x += 28) {
        const liyaofei_u = liyaofei_x / liyaofei_w;
        const liyaofei_dy = Math.sin(liyaofei_u * 4.2 + liyaofei_t * (0.9 + liyaofei_i * 0.18) + liyaofei_i * 1.4) * (liyaofei_h * 0.085)
          + Math.cos(liyaofei_u * 7.5 - liyaofei_t * 0.6 + liyaofei_i) * (liyaofei_h * 0.028);
        const liyaofei_y = liyaofei_yBase + liyaofei_dy + (liyaofei_u - 0.5) * liyaofei_h * (liyaofei_ratio - 0.45) * 0.35;
        if (liyaofei_x === -20) liyaofei_ctx.moveTo(liyaofei_x, liyaofei_y);
        else liyaofei_ctx.lineTo(liyaofei_x, liyaofei_y);
      }
      liyaofei_ctx.strokeStyle = liyaofei_grad;
      liyaofei_ctx.lineWidth = liyaofei_i < 2 ? 14 : (liyaofei_i < 4 ? 4.5 : 1.4);
      liyaofei_ctx.filter = liyaofei_i < 2 ? 'blur(10px)' : (liyaofei_i < 4 ? 'blur(2px)' : 'none');
      liyaofei_ctx.stroke();
    }
    liyaofei_ctx.filter = 'none';
    liyaofei_ctx.globalCompositeOperation = 'source-over';

  }

  const liyaofei_clock=liyaofei_fiberClock(liyaofei_draw,liyaofei_reduced||liyaofei_opts.staticOnce);
  const liyaofei_syncSize=()=>{liyaofei_resize();liyaofei_clock.refresh();};
  liyaofei_syncSize();window.addEventListener('resize',liyaofei_syncSize);
  return {refresh:liyaofei_clock.refresh,dispose(){liyaofei_clock.dispose();window.removeEventListener('resize',liyaofei_syncSize);liyaofei_canvas.remove();}};
}

export function liyaofei_mountGhostFibers(liyaofei_host = null, liyaofei_opts = {}) {
  const liyaofei_target = liyaofei_host || document.body;
  if (!liyaofei_target || liyaofei_target.querySelector(':scope > .liyaofei_ghost-fibers')) return null;

  const liyaofei_canvas = document.createElement('canvas');
  liyaofei_canvas.className = liyaofei_host ? 'liyaofei_ghost-fibers liyaofei_ghost-local' : 'liyaofei_ghost-fibers';
  liyaofei_canvas.setAttribute('aria-hidden', 'true');
  liyaofei_target.prepend(liyaofei_canvas);

  const liyaofei_reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // On 3D campus/arena pages, match the 3D renderer's 'high-performance' preference so both WebGL2 contexts share one GPU without Optimus switching.
  const liyaofei_has3dStage = Boolean(document.querySelector('.liyaofei_stage, .liyaofei_arena_stage'));
  const liyaofei_gl = liyaofei_reduced
    ? null
    : liyaofei_canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        powerPreference: liyaofei_has3dStage ? 'high-performance' : 'low-power',
        depth: false,
        stencil: false,
      });

  // Browsers cannot switch a canvas from WebGL2 back to 2D. Release the failed/slow context and replace the node.
  const liyaofei_fallback=liyaofei_static=>{
    const liyaofei_flat=liyaofei_canvas.cloneNode(false);liyaofei_canvas.replaceWith(liyaofei_flat);liyaofei_gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return liyaofei_mountCanvas2DFibers(liyaofei_flat,{...liyaofei_opts,host:liyaofei_host,staticOnce:liyaofei_static});
  };
  // Use lightweight single-frame Canvas 2D fallback on software rasterisers (headless SwiftShader) or reduced-motion
  if (!liyaofei_gl || liyaofei_isSoftwareWebGL(liyaofei_gl)) {
    return liyaofei_fallback(true);
  }

  function liyaofei_compile(liyaofei_type, liyaofei_src) {
    const liyaofei_s = liyaofei_gl.createShader(liyaofei_type);
    liyaofei_gl.shaderSource(liyaofei_s, liyaofei_src);
    liyaofei_gl.compileShader(liyaofei_s);
    if (!liyaofei_gl.getShaderParameter(liyaofei_s, liyaofei_gl.COMPILE_STATUS)) {
      liyaofei_gl.deleteShader(liyaofei_s);
      return null;
    }
    return liyaofei_s;
  }

  const liyaofei_vs = liyaofei_compile(liyaofei_gl.VERTEX_SHADER, liyaofei_VERT);
  const liyaofei_fs = liyaofei_compile(liyaofei_gl.FRAGMENT_SHADER, liyaofei_FRAG);
  if (!liyaofei_vs || !liyaofei_fs) return liyaofei_fallback(true);

  const liyaofei_prog = liyaofei_gl.createProgram();
  liyaofei_gl.attachShader(liyaofei_prog, liyaofei_vs);
  liyaofei_gl.attachShader(liyaofei_prog, liyaofei_fs);
  liyaofei_gl.linkProgram(liyaofei_prog);
  if (!liyaofei_gl.getProgramParameter(liyaofei_prog, liyaofei_gl.LINK_STATUS)) {
    return liyaofei_fallback(true);
  }

  const liyaofei_buf = liyaofei_gl.createBuffer();
  liyaofei_gl.bindBuffer(liyaofei_gl.ARRAY_BUFFER, liyaofei_buf);
  liyaofei_gl.bufferData(liyaofei_gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), liyaofei_gl.STATIC_DRAW);
  const liyaofei_locPos = liyaofei_gl.getAttribLocation(liyaofei_prog, 'aPos');
  liyaofei_gl.enableVertexAttribArray(liyaofei_locPos);
  liyaofei_gl.vertexAttribPointer(liyaofei_locPos, 2, liyaofei_gl.FLOAT, false, 0, 0);

  const liyaofei_uTime = liyaofei_gl.getUniformLocation(liyaofei_prog, 'uTime');
  const liyaofei_uRes = liyaofei_gl.getUniformLocation(liyaofei_prog, 'uRes');
  const liyaofei_uMouse = liyaofei_gl.getUniformLocation(liyaofei_prog, 'uMouse');
  const liyaofei_uLight = liyaofei_gl.getUniformLocation(liyaofei_prog, 'uLight');
  const liyaofei_uDusk = liyaofei_gl.getUniformLocation(liyaofei_prog, 'uDusk');

  let liyaofei_mx = 0.5, liyaofei_my = 0.5, liyaofei_tx = 0.5, liyaofei_ty = 0.5;
  let liyaofei_light = 0.55, liyaofei_dusk = 0;
  let liyaofei_raf = 0;
  let liyaofei_t0 = performance.now();
  let liyaofei_dead = false;

  function liyaofei_resize() {
    const liyaofei_rect = liyaofei_host ? liyaofei_host.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    const liyaofei_scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.72;
    const liyaofei_w = Math.max(240, Math.round(liyaofei_rect.width * liyaofei_scale));
    const liyaofei_h = Math.max(180, Math.round(liyaofei_rect.height * liyaofei_scale));
    liyaofei_canvas.width = liyaofei_w;
    liyaofei_canvas.height = liyaofei_h;
    liyaofei_gl.viewport(0, 0, liyaofei_w, liyaofei_h);
  }

  function liyaofei_render(liyaofei_now) {
    liyaofei_raf = 0;
    if (liyaofei_dead || document.hidden || liyaofei_gl.isContextLost()) return;
    const liyaofei_state = liyaofei_readAtmosphereState();
    liyaofei_light += (liyaofei_state.light - liyaofei_light) * 0.12;
    liyaofei_dusk += (liyaofei_state.dusk - liyaofei_dusk) * 0.10;
    liyaofei_mx += (liyaofei_tx - liyaofei_mx) * 0.05;
    liyaofei_my += (liyaofei_ty - liyaofei_my) * 0.05;

    liyaofei_gl.useProgram(liyaofei_prog);
    liyaofei_gl.clearColor(0, 0, 0, 0);
    liyaofei_gl.clear(liyaofei_gl.COLOR_BUFFER_BIT);
    liyaofei_gl.uniform1f(liyaofei_uTime, (liyaofei_now - liyaofei_t0) * 0.001);
    liyaofei_gl.uniform2f(liyaofei_uRes, liyaofei_canvas.width, liyaofei_canvas.height);
    liyaofei_gl.uniform2f(liyaofei_uMouse, liyaofei_mx, liyaofei_my);
    liyaofei_gl.uniform1f(liyaofei_uLight, liyaofei_light * (liyaofei_opts.intensity ?? 1));
    liyaofei_gl.uniform1f(liyaofei_uDusk, liyaofei_dusk);
    liyaofei_gl.drawArrays(liyaofei_gl.TRIANGLE_STRIP, 0, 4);


  }

  const liyaofei_clock=liyaofei_fiberClock(liyaofei_render);
  const liyaofei_move=liyaofei_ev=>{liyaofei_tx=liyaofei_ev.clientX/Math.max(1,innerWidth);liyaofei_ty=1-liyaofei_ev.clientY/Math.max(1,innerHeight);};
  if(window.matchMedia('(pointer: fine)').matches)window.addEventListener('pointermove',liyaofei_move,{passive:true});
  window.addEventListener('resize',liyaofei_resize);liyaofei_resize();liyaofei_clock.refresh();
  return {refresh:liyaofei_clock.refresh,dispose(){liyaofei_dead=true;liyaofei_clock.dispose();window.removeEventListener('resize',liyaofei_resize);window.removeEventListener('pointermove',liyaofei_move);liyaofei_gl.deleteProgram(liyaofei_prog);liyaofei_canvas.remove();}};
}

export function liyaofei_initGhostFibers() {
  liyaofei_mountGhostFibers(null, { intensity: 0.92 });
  for (const liyaofei_panel of document.querySelectorAll('.liyaofei_auth-visual')) {
    liyaofei_mountGhostFibers(liyaofei_panel, { intensity: 1.15 });
  }
}
