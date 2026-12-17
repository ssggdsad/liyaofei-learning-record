// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-13 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 场馆选位舱：优先加载 Blender 导出的剖面场馆 GLB，程序化房间仅作为兜底；
// 可选区域使用圆角微发光选位地垫，挑战画面使用球路轨迹与能量波特效。
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';
import { liyaofei_colors } from './liyaofei_area.js';
import { liyaofei_basketBand } from './liyaofei_basket.js';

const liyaofei_v = (liyaofei_x,liyaofei_y,liyaofei_z) => new liyaofei_T.Vector3(liyaofei_x,liyaofei_y,liyaofei_z);
const liyaofei_ARENA_GLB = { run: 'assets/models/liyaofei_arena_track.glb', basket: 'assets/models/liyaofei_arena_basket.glb', badminton: 'assets/models/liyaofei_arena_badminton.glb', gym: 'assets/models/liyaofei_arena_gym.glb' };

function liyaofei_roundRect(liyaofei_w, liyaofei_d, liyaofei_r) {
  const liyaofei_p = new liyaofei_T.Path();
  const liyaofei_x = liyaofei_w / 2, liyaofei_z = liyaofei_d / 2;
  liyaofei_p.moveTo(-liyaofei_x + liyaofei_r, -liyaofei_z);
  liyaofei_p.lineTo(liyaofei_x - liyaofei_r, -liyaofei_z); liyaofei_p.quadraticCurveTo(liyaofei_x, -liyaofei_z, liyaofei_x, -liyaofei_z + liyaofei_r);
  liyaofei_p.lineTo(liyaofei_x, liyaofei_z - liyaofei_r); liyaofei_p.quadraticCurveTo(liyaofei_x, liyaofei_z, liyaofei_x - liyaofei_r, liyaofei_z);
  liyaofei_p.lineTo(-liyaofei_x + liyaofei_r, liyaofei_z); liyaofei_p.quadraticCurveTo(-liyaofei_x, liyaofei_z, -liyaofei_x, liyaofei_z - liyaofei_r);
  liyaofei_p.lineTo(-liyaofei_x, -liyaofei_z + liyaofei_r); liyaofei_p.quadraticCurveTo(-liyaofei_x, -liyaofei_z, -liyaofei_x + liyaofei_r, -liyaofei_z);
  return new liyaofei_T.Shape(liyaofei_p.getPoints(8));
}

function liyaofei_ballTexture() {
  const liyaofei_canvas = document.createElement('canvas');
  liyaofei_canvas.width = 256;
  liyaofei_canvas.height = 128;
  const liyaofei_ctx = liyaofei_canvas.getContext('2d');
  if (!liyaofei_ctx) return null;
  liyaofei_ctx.fillStyle = '#c46a28';
  liyaofei_ctx.fillRect(0, 0, 256, 128);
  liyaofei_ctx.fillStyle = 'rgba(70,31,11,.22)';
  for (let liyaofei_y = 0; liyaofei_y < 128; liyaofei_y += 3) {
    for (let liyaofei_x = 0; liyaofei_x < 256; liyaofei_x += 3) {
      liyaofei_ctx.fillRect(liyaofei_x + ((liyaofei_y / 3) % 2), liyaofei_y, 1, 1);
    }
  }
  liyaofei_ctx.strokeStyle = '#35261f';
  liyaofei_ctx.lineWidth = 2.3;
  for (const liyaofei_x of [0, 64, 128, 192, 256]) {
    liyaofei_ctx.beginPath();
    liyaofei_ctx.moveTo(liyaofei_x, 0);
    liyaofei_ctx.lineTo(liyaofei_x, 128);
    liyaofei_ctx.stroke();
  }
  for (const liyaofei_sign of [-1, 0, 1]) {
    liyaofei_ctx.beginPath();
    for (let liyaofei_x = 0; liyaofei_x <= 256; liyaofei_x += 2) {
      const liyaofei_y = 64 + liyaofei_sign * (23 + 15 * Math.cos(liyaofei_x * Math.PI / 64));
      if (liyaofei_x === 0) liyaofei_ctx.moveTo(liyaofei_x, liyaofei_y);
      else liyaofei_ctx.lineTo(liyaofei_x, liyaofei_y);
    }
    liyaofei_ctx.stroke();
  }
  const liyaofei_texture = new liyaofei_T.CanvasTexture(liyaofei_canvas);
  liyaofei_texture.colorSpace = liyaofei_T.SRGBColorSpace;
  liyaofei_texture.wrapS = liyaofei_T.RepeatWrapping;
  return liyaofei_texture;
}

// The cutaway diorama has an open east end. Complete that end in court view with
// high windows, an acoustic wall and ceiling fixtures behind the real east basket.
function liyaofei_basketGallery() {
  const liyaofei_gallery = new liyaofei_T.Group();
  liyaofei_gallery.name = 'liyaofei_basket_end_gallery';
  const liyaofei_box = new liyaofei_T.BoxGeometry(1, 1, 1);
  const liyaofei_matrix = new liyaofei_T.Matrix4();
  function liyaofei_batch(liyaofei_color, liyaofei_emission, liyaofei_strength, liyaofei_parts) {
    const liyaofei_material = new liyaofei_T.MeshStandardMaterial({ color: liyaofei_color, emissive: liyaofei_emission,
      emissiveIntensity: liyaofei_strength, roughness: .75 });
    const liyaofei_mesh = new liyaofei_T.InstancedMesh(liyaofei_box, liyaofei_material, liyaofei_parts.length);
    liyaofei_parts.forEach(([liyaofei_x, liyaofei_y, liyaofei_z, liyaofei_w, liyaofei_h, liyaofei_d], liyaofei_i) => {
      liyaofei_matrix.makeScale(liyaofei_w, liyaofei_h, liyaofei_d).setPosition(liyaofei_x, liyaofei_y, liyaofei_z);
      liyaofei_mesh.setMatrixAt(liyaofei_i, liyaofei_matrix);
    });
    liyaofei_mesh.instanceMatrix.needsUpdate = true;
    liyaofei_gallery.add(liyaofei_mesh);
  }
  const liyaofei_plaster = [[17.65, 4.15, 0, .24, 8.5, 24.6], [7.4, 8.43, 0, 20.6, .22, 24.8]];
  const liyaofei_wood = [[17.40, 1.45, 0, .2, 2.9, 24.25], [17.36, 4.04, 0, .34, .16, 24.25]];
  const liyaofei_frame = [], liyaofei_glass = [], liyaofei_light = [];
  // The end wall, glazing and soffit continue the existing side galleries.
  for (const liyaofei_side of [-1, 1]) {
    liyaofei_plaster.push([7.4, 4.1, liyaofei_side * 12.18, 20.5, 8.3, .16]);
    liyaofei_wood.push([7.4, 1.43, liyaofei_side * 12.05, 20.5, 2.86, .12]);
  }
  for (let liyaofei_i = -4; liyaofei_i <= 4; liyaofei_i++) {
    const liyaofei_z = liyaofei_i * 2.68;
    liyaofei_glass.push([17.40, 5.65, liyaofei_z, .11, 2.14, 2.49]);
    liyaofei_frame.push([17.30, 5.65, liyaofei_z, .12, 2.18, .045],
      [17.30, 5.54, liyaofei_z, .12, .045, 2.53], [17.31, 4.55, liyaofei_z, .17, .09, 2.55]);
  }
  for (let liyaofei_i = -39; liyaofei_i <= 39; liyaofei_i++) {
    liyaofei_frame.push([17.28, 1.48, liyaofei_i * .305, .07, 2.78, .027]);
  }
  for (const liyaofei_z of [-9, -4.5, 0, 4.5, 9]) {
    liyaofei_wood.push([7.45, 8.20, liyaofei_z, 20.1, .28, .19]);
    // Broken strips leave dark joints, so the ceiling reads as a surface instead of a solid glow.
    for (const liyaofei_x of [1.4, 7.4, 13.4]) liyaofei_light.push([liyaofei_x, 8.035, liyaofei_z, 4.65, .035, .095]);
  }
  liyaofei_light.push([17.18, 3.98, 0, .12, .045, 24.1]);
  liyaofei_batch(0xd2ccbf, 0xa69b86, .32, liyaofei_plaster);
  liyaofei_batch(0xb3956c, 0x84684d, .23, liyaofei_wood);
  liyaofei_batch(0x635b4d, 0x52483a, .19, liyaofei_frame);
  liyaofei_batch(0x839bab, 0x9cb1bd, .49, liyaofei_glass);
  liyaofei_batch(0xffe5b0, 0xffe5b0, 1.35, liyaofei_light);
  return liyaofei_gallery;
}

// The centreline is a world-space ballistic curve. Width and dash spacing are
// in screen pixels so the far half is still legible against the glass and wood.
function liyaofei_basketGuide() {
  const liyaofei_samples = 52, liyaofei_n = (liyaofei_samples + 1) * 2;
  const liyaofei_geo = new liyaofei_T.BufferGeometry();
  const liyaofei_pos = new liyaofei_T.BufferAttribute(new Float32Array(liyaofei_n * 3), 3).setUsage(liyaofei_T.DynamicDrawUsage);
  const liyaofei_tangent = new liyaofei_T.BufferAttribute(new Float32Array(liyaofei_n * 3), 3).setUsage(liyaofei_T.DynamicDrawUsage);
  const liyaofei_dist = new liyaofei_T.BufferAttribute(new Float32Array(liyaofei_n), 1).setUsage(liyaofei_T.DynamicDrawUsage);
  const liyaofei_sides = new Float32Array(liyaofei_n), liyaofei_indices = [];
  for (let liyaofei_i = 0; liyaofei_i <= liyaofei_samples; liyaofei_i++) {
    const liyaofei_j = liyaofei_i * 2;
    liyaofei_sides[liyaofei_j] = -1;
    liyaofei_sides[liyaofei_j + 1] = 1;
    if (liyaofei_i < liyaofei_samples) liyaofei_indices.push(liyaofei_j, liyaofei_j + 1, liyaofei_j + 2, liyaofei_j + 2, liyaofei_j + 1, liyaofei_j + 3);
  }
  liyaofei_geo.setAttribute('position', liyaofei_pos);
  liyaofei_geo.setAttribute('liyaofei_tangent', liyaofei_tangent);
  liyaofei_geo.setAttribute('liyaofei_dist', liyaofei_dist);
  liyaofei_geo.setAttribute('liyaofei_side', new liyaofei_T.BufferAttribute(liyaofei_sides, 1));
  liyaofei_geo.setIndex(liyaofei_indices);
  const liyaofei_viewport = new liyaofei_T.Vector2(1, 1);
  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    uniforms: { liyaofei_viewport: { value: liyaofei_viewport } },
    vertexShader: `
      attribute vec3 liyaofei_tangent;
      attribute float liyaofei_dist, liyaofei_side;
      uniform vec2 liyaofei_viewport;
      varying float liyaofei_vSide, liyaofei_vDist;
      void main() {
        vec4 liyaofei_p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vec4 liyaofei_dp = projectionMatrix * modelViewMatrix * vec4(liyaofei_tangent, 0.);
        vec2 liyaofei_t = (liyaofei_dp.xy * liyaofei_p.w - liyaofei_p.xy * liyaofei_dp.w) * liyaofei_viewport;
        vec2 liyaofei_normal = vec2(-liyaofei_t.y, liyaofei_t.x) / max(length(liyaofei_t), .0001);
        liyaofei_p.xy += liyaofei_side * 5.5 * liyaofei_normal * liyaofei_p.w / liyaofei_viewport;
        gl_Position = liyaofei_p;
        liyaofei_vSide = liyaofei_side * 2.75;
        liyaofei_vDist = liyaofei_dist;
      }`,
    fragmentShader: `
      varying float liyaofei_vSide, liyaofei_vDist;
      void main() {
        float liyaofei_axial = max(abs(mod(liyaofei_vDist, 17.) - 8.5) - 3.0, 0.);
        float liyaofei_d = length(vec2(liyaofei_axial, liyaofei_vSide));
        float liyaofei_a = 1. - smoothstep(2.0, 2.75, liyaofei_d);
        if (liyaofei_a < .01) discard;
        vec3 liyaofei_col = mix(vec3(1., .80, .25), vec3(.105, .062, .018), smoothstep(1.35, 1.95, liyaofei_d));
        gl_FragColor = vec4(liyaofei_col, liyaofei_a);
        #include <colorspace_fragment>
      }`,
    transparent: true, forceSinglePass: true, side: liyaofei_T.DoubleSide, depthWrite: false, toneMapped: false,
  });
  const liyaofei_mesh = new liyaofei_T.Mesh(liyaofei_geo, liyaofei_mat);
  liyaofei_mesh.name = 'liyaofei_basket_trajectory';
  liyaofei_mesh.frustumCulled = false;
  const liyaofei_projected = new liyaofei_T.Vector3();
  return {
    liyaofei_mesh,
    liyaofei_path(liyaofei_p) {
      for (let liyaofei_i = 0; liyaofei_i <= liyaofei_samples; liyaofei_i++) {
        const liyaofei_t = liyaofei_i * liyaofei_p.duration / liyaofei_samples;
        const liyaofei_x = liyaofei_p.x + liyaofei_p.vx * liyaofei_t;
        const liyaofei_y = liyaofei_p.y + liyaofei_p.vy * liyaofei_t - .5 * liyaofei_p.gravity * liyaofei_t ** 2;
        const liyaofei_z = liyaofei_p.z + liyaofei_p.vz * liyaofei_t;
        for (let liyaofei_j = 2 * liyaofei_i; liyaofei_j <= 2 * liyaofei_i + 1; liyaofei_j++) {
          liyaofei_pos.setXYZ(liyaofei_j, liyaofei_x, liyaofei_y, liyaofei_z);
          liyaofei_tangent.setXYZ(liyaofei_j, liyaofei_p.vx, liyaofei_p.vy - liyaofei_p.gravity * liyaofei_t, liyaofei_p.vz);
        }
      }
      liyaofei_pos.needsUpdate = true;
      liyaofei_tangent.needsUpdate = true;
    },
    liyaofei_project(liyaofei_camera, liyaofei_w, liyaofei_h) {
      liyaofei_viewport.set(Math.max(1, liyaofei_w), Math.max(1, liyaofei_h));
      let liyaofei_length = 0, liyaofei_lastX = 0, liyaofei_lastY = 0;
      for (let liyaofei_i = 0; liyaofei_i <= liyaofei_samples; liyaofei_i++) {
        const liyaofei_j = liyaofei_i * 2;
        liyaofei_projected.fromBufferAttribute(liyaofei_pos, liyaofei_j).project(liyaofei_camera);
        const liyaofei_x = liyaofei_projected.x * liyaofei_w * .5, liyaofei_y = liyaofei_projected.y * liyaofei_h * .5;
        if (liyaofei_i) liyaofei_length += Math.hypot(liyaofei_x - liyaofei_lastX, liyaofei_y - liyaofei_lastY);
        liyaofei_dist.setX(liyaofei_j, liyaofei_length);
        liyaofei_dist.setX(liyaofei_j + 1, liyaofei_length);
        liyaofei_lastX = liyaofei_x;
        liyaofei_lastY = liyaofei_y;
      }
      liyaofei_dist.needsUpdate = true;
    },
  };
}

function liyaofei_createBasketCourt() {
  const liyaofei_group = new liyaofei_T.Group();
  liyaofei_group.name = 'liyaofei_basket_game';
  liyaofei_group.visible = false;
  const liyaofei_texture = liyaofei_ballTexture();
  const liyaofei_ball = new liyaofei_T.Mesh(new liyaofei_T.SphereGeometry(1, 32, 20),
    new liyaofei_T.MeshStandardMaterial({ color: liyaofei_texture ? 0xffffff : 0xcb712d, map: liyaofei_texture, roughness: .82 }));
  liyaofei_ball.name = 'liyaofei_basket_ball';
  const liyaofei_guide = liyaofei_basketGuide();
  const liyaofei_arc = liyaofei_guide.liyaofei_mesh;

  // A short, camera-facing force gauge beside the ball uses drawRange on a single fixed mesh.
  const liyaofei_gauge = new liyaofei_T.Group();
  const liyaofei_gaugeGeo = new liyaofei_T.RingGeometry(.180, .204, 48, 1, -1.18 * Math.PI, 1.36 * Math.PI);
  function liyaofei_gaugeMaterial(liyaofei_color, liyaofei_opacity) {
    return new liyaofei_T.MeshBasicMaterial({ color: liyaofei_color, transparent: true, opacity: liyaofei_opacity,
      depthTest: false, depthWrite: false, toneMapped: false, side: liyaofei_T.DoubleSide });
  }
  const liyaofei_track = new liyaofei_T.Mesh(liyaofei_gaugeGeo, liyaofei_gaugeMaterial(0x453c32, .82));
  const liyaofei_fill = new liyaofei_T.Mesh(liyaofei_gaugeGeo.clone(), liyaofei_gaugeMaterial(0xffc249, 1));
  const liyaofei_releaseBand = new liyaofei_T.Mesh(new liyaofei_T.RingGeometry(.207, .220, 8, 1,
    (-1.18 + 1.36 * liyaofei_basketBand.low) * Math.PI,
    1.36 * (liyaofei_basketBand.high-liyaofei_basketBand.low) * Math.PI), liyaofei_gaugeMaterial(0x74edba, 1));
  liyaofei_track.renderOrder = 7;
  liyaofei_fill.renderOrder = 8;
  liyaofei_releaseBand.renderOrder = 8;
  liyaofei_gauge.add(liyaofei_track, liyaofei_fill, liyaofei_releaseBand);

  const liyaofei_flash = new liyaofei_T.Mesh(new liyaofei_T.RingGeometry(1, 1.12, 64),
    new liyaofei_T.MeshBasicMaterial({ color: 0xffc84d, transparent: true, depthWrite: false,
      side: liyaofei_T.DoubleSide, blending: liyaofei_T.AdditiveBlending, toneMapped: false }));
  liyaofei_flash.name = 'liyaofei_basket_gold_ring';
  liyaofei_flash.rotation.x = -Math.PI / 2;

  const liyaofei_netGeo = new liyaofei_T.BufferGeometry(), liyaofei_cords = [];
  const liyaofei_rows = 5, liyaofei_pairs = 12;
  for (let liyaofei_n = 0; liyaofei_n < liyaofei_pairs; liyaofei_n++) {
    for (const liyaofei_sign of [-1, 1]) {
      for (let liyaofei_row = 0; liyaofei_row < liyaofei_rows; liyaofei_row++) {
        for (const liyaofei_at of [liyaofei_row, liyaofei_row + 1]) {
          const liyaofei_u = liyaofei_at / liyaofei_rows;
          const liyaofei_angle = Math.PI * 2 * (liyaofei_n + liyaofei_sign * liyaofei_at * .5) / liyaofei_pairs;
          const liyaofei_radius = .235 - .09 * liyaofei_u + .018 * liyaofei_u ** 2;
          liyaofei_cords.push(liyaofei_radius * Math.cos(liyaofei_angle), -.012 - liyaofei_u * .407, liyaofei_radius * Math.sin(liyaofei_angle));
        }
      }
    }
  }
  const liyaofei_rest = new Float32Array(liyaofei_cords);
  const liyaofei_netVertices = new liyaofei_T.Float32BufferAttribute(liyaofei_rest.slice(), 3);
  liyaofei_netVertices.setUsage(liyaofei_T.DynamicDrawUsage);
  liyaofei_netGeo.setAttribute('position', liyaofei_netVertices);
  const liyaofei_net = new liyaofei_T.LineSegments(liyaofei_netGeo,
    new liyaofei_T.LineBasicMaterial({ color: 0xfff1d3, transparent: true, opacity: .88, toneMapped: false }));
  liyaofei_net.name = 'liyaofei_basket_elastic_net';
  liyaofei_net.frustumCulled = false;
  const liyaofei_gallery = liyaofei_basketGallery();
  liyaofei_group.add(liyaofei_ball, liyaofei_arc, liyaofei_net, liyaofei_flash, liyaofei_gauge, liyaofei_gallery);
  let liyaofei_lastPulse = -1, liyaofei_lastCharge = -1, liyaofei_lastAim = NaN, liyaofei_lastSpot = null, liyaofei_lastCharging = null;

  function liyaofei_updateNet(liyaofei_pulse) {
    if (liyaofei_pulse === liyaofei_lastPulse) return;
    liyaofei_lastPulse = liyaofei_pulse;
    const liyaofei_wave = liyaofei_pulse * Math.sin((1 - liyaofei_pulse) * Math.PI * 4.4);
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_netVertices.count; liyaofei_i++) {
      const liyaofei_j = liyaofei_i * 3, liyaofei_drop = Math.max(0, -liyaofei_rest[liyaofei_j + 1] - .012);
      const liyaofei_width = 1 + liyaofei_wave * liyaofei_drop * .65;
      liyaofei_netVertices.setXYZ(liyaofei_i, liyaofei_rest[liyaofei_j] * liyaofei_width,
        liyaofei_rest[liyaofei_j + 1] - liyaofei_drop * (.14 * liyaofei_pulse + .10 * liyaofei_wave), liyaofei_rest[liyaofei_j + 2] * liyaofei_width);
    }
    liyaofei_netVertices.needsUpdate = true;
  }
  return {
    liyaofei_group,
    liyaofei_draw(liyaofei_frame) {
      const liyaofei_b = liyaofei_frame.ball, liyaofei_t = liyaofei_frame.target;
      liyaofei_ball.position.set(liyaofei_b.x, liyaofei_b.y, liyaofei_b.z);
      liyaofei_ball.scale.setScalar(liyaofei_b.radius);
      liyaofei_ball.rotation.set(0, -Math.atan2(liyaofei_frame.trajectory.vz, liyaofei_frame.trajectory.vx), liyaofei_b.spin, 'YZX');
      liyaofei_arc.visible = liyaofei_gauge.visible = liyaofei_frame.phase === 'ready';
      if (liyaofei_arc.visible && (liyaofei_lastCharge !== liyaofei_frame.charge || liyaofei_lastAim !== liyaofei_frame.aim ||
          liyaofei_lastSpot !== liyaofei_frame.spot || liyaofei_lastCharging !== liyaofei_frame.charging)) {
        liyaofei_guide.liyaofei_path(liyaofei_frame.trajectory);
        liyaofei_lastCharge = liyaofei_frame.charge;
        liyaofei_lastAim = liyaofei_frame.aim;
        liyaofei_lastSpot = liyaofei_frame.spot;
        liyaofei_lastCharging = liyaofei_frame.charging;
      }
      liyaofei_gauge.position.copy(liyaofei_ball.position);
      liyaofei_fill.geometry.setDrawRange(0, Math.round(liyaofei_frame.charge * 48) * 6);
      liyaofei_net.position.set(liyaofei_t.x, liyaofei_t.y, liyaofei_t.z);
      liyaofei_updateNet(liyaofei_frame.pulse);
      liyaofei_flash.visible = liyaofei_frame.pulse > 0;
      if (liyaofei_flash.visible) {
        liyaofei_flash.position.copy(liyaofei_net.position);
        liyaofei_flash.position.y += .012;
        liyaofei_flash.scale.setScalar(liyaofei_t.radius * (1 + (1 - liyaofei_frame.pulse) * 2.6));
        liyaofei_flash.material.opacity = liyaofei_frame.pulse;
      }
    },
    liyaofei_faceCamera(liyaofei_camera, liyaofei_w, liyaofei_h, liyaofei_play) {
      liyaofei_gallery.visible = liyaofei_play;
      liyaofei_gauge.quaternion.copy(liyaofei_camera.quaternion);
      if (liyaofei_arc.visible) liyaofei_guide.liyaofei_project(liyaofei_camera, liyaofei_w, liyaofei_h);
    },
    liyaofei_dispose() {
      for (const liyaofei_mesh of liyaofei_gallery.children) liyaofei_mesh.dispose();
    },
  };
}

export function liyaofei_buildRoom(liyaofei_code) {
  const liyaofei_root = new liyaofei_T.Group(), liyaofei_set = new liyaofei_T.Group(), liyaofei_zones = new liyaofei_T.Group(), liyaofei_fx = new liyaofei_T.Group();
  liyaofei_root.add(liyaofei_set,liyaofei_zones,liyaofei_fx);
  const liyaofei_spots = new Map(), liyaofei_mats = new Map(), liyaofei_cube = new liyaofei_T.BoxGeometry(1,1,1);
  let liyaofei_basketView = null;
  // The gallery glazing shares S_glass in the GLB. Only the backboards receive
  // the tint and contact highlight. Depth testing keeps the ball in front.
  const liyaofei_glass = new liyaofei_T.MeshStandardMaterial({
    color: 0x99c9dd, roughness: .19, metalness: .06, transparent: true, opacity: .58,
    depthWrite: false, emissive: 0x83bfd8, emissiveIntensity: .12
  });
  const liyaofei_staticNets = new Map();
  const liyaofei_dark = '#253641', liyaofei_steel = '#a1bac2', liyaofei_paint = '#e5ecd8', liyaofei_wood = '#c88d60', liyaofei_mint = '#96e3ba';
  function liyaofei_mat(liyaofei_color) {
    if (!liyaofei_mats.has(liyaofei_color)) liyaofei_mats.set(liyaofei_color,new liyaofei_T.MeshStandardMaterial({color:liyaofei_color,roughness:.79,side:liyaofei_T.DoubleSide}));
    return liyaofei_mats.get(liyaofei_color);
  }
  function liyaofei_mesh(liyaofei_geo, liyaofei_color, liyaofei_x,liyaofei_y,liyaofei_z, liyaofei_parent=liyaofei_set) {
    const liyaofei_m = new liyaofei_T.Mesh(liyaofei_geo,liyaofei_mat(liyaofei_color));
    liyaofei_m.position.set(liyaofei_x,liyaofei_y,liyaofei_z); liyaofei_parent.add(liyaofei_m); return liyaofei_m;
  }
  function liyaofei_box(liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_w,liyaofei_h,liyaofei_d,liyaofei_c,liyaofei_parent) {
    const liyaofei_m = liyaofei_mesh(liyaofei_cube,liyaofei_c,liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_parent);
    liyaofei_m.scale.set(liyaofei_w,liyaofei_h,liyaofei_d); return liyaofei_m;
  }
  function liyaofei_ring(liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_r,liyaofei_thick,liyaofei_c,liyaofei_parent) {
    const liyaofei_m = liyaofei_mesh(new liyaofei_T.TorusGeometry(liyaofei_r,liyaofei_thick,7,60),liyaofei_c,liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_parent);
    liyaofei_m.rotation.x = -Math.PI/2; return liyaofei_m;
  }
  function liyaofei_group(liyaofei_x,liyaofei_z) {
    const liyaofei_g = new liyaofei_T.Group(); liyaofei_set.add(liyaofei_g); liyaofei_g.position.set(liyaofei_x,0,liyaofei_z); return liyaofei_g;
  }
  function liyaofei_mark(liyaofei_id,liyaofei_node,liyaofei_x,liyaofei_y,liyaofei_z) {
    liyaofei_node.userData.liyaofei_facility = liyaofei_id;
    liyaofei_spots.set(liyaofei_id,liyaofei_v(liyaofei_x,liyaofei_y,liyaofei_z));
  }
  function liyaofei_bench(liyaofei_x,liyaofei_z,liyaofei_groupNode) {
    for (const liyaofei_off of [-1.6,1.6]) liyaofei_box(liyaofei_x+liyaofei_off,.38,liyaofei_z,.18,.65,.52,liyaofei_dark,liyaofei_groupNode);
    liyaofei_box(liyaofei_x,.76,liyaofei_z,4.3,.19,.85,liyaofei_wood,liyaofei_groupNode);
    liyaofei_box(liyaofei_x,1.25,liyaofei_z-.38,4.3,.55,.14,liyaofei_wood,liyaofei_groupNode);
  }
  const liyaofei_indoor = ['badminton','gym'].includes(liyaofei_code);
  liyaofei_box(0,-.35,0,35,.65,23,liyaofei_indoor?'#505d68':'#617b6c');
  if (liyaofei_indoor) {
    liyaofei_box(0,-.03,0,34,.1,22,liyaofei_code==='gym'?'#50616c':'#bb9067');
    liyaofei_box(0,2.15,-10.9,35,4.3,.26,'#506c7a');
    liyaofei_box(-17.2,1.15,0,.22,2.3,22,'#546b78');
    for (let liyaofei_i=-15; liyaofei_i<17; liyaofei_i+=5) {
      liyaofei_box(liyaofei_i,3,-10.7,4.5,1.65,.12,'#86b5bd');
      liyaofei_box(liyaofei_i,2.6,-10.65,.17,5.2,.2,liyaofei_steel);
      liyaofei_box(liyaofei_i,5,-9.4,.28,.26,2.8,liyaofei_steel);
      liyaofei_box(liyaofei_i,4.82,-8.3,1.6,.12,.4,liyaofei_paint);
    }
  }
  const liyaofei_zonePositions = [];
  if (liyaofei_code === 'run') {
    for (const [liyaofei_rx,liyaofei_rz,liyaofei_y,liyaofei_c] of [[15.6,9,.02,'#ad604e'],[10.9,5.5,.08,'#557d62']]) {
      const liyaofei_disc=liyaofei_mesh(new liyaofei_T.CylinderGeometry(1,1,.09,80),liyaofei_c,0,liyaofei_y,0);
      liyaofei_disc.scale.set(liyaofei_rx,1,liyaofei_rz);
    }
    for (let liyaofei_i=0;liyaofei_i<5;liyaofei_i++) liyaofei_ring(0,.105,0,1,.003,liyaofei_paint).scale.set(11.1+liyaofei_i*1.05,5.7+liyaofei_i*.8,1);
    for (let liyaofei_i=0;liyaofei_i<4;liyaofei_i++) liyaofei_box(1.2,.12,6+liyaofei_i*.78,.14,.03,.7,liyaofei_paint);
    const liyaofei_blocks=liyaofei_group(1.8,7.25); liyaofei_box(0,.16,0,1.3,.14,.15,liyaofei_steel,liyaofei_blocks);
    for (const liyaofei_side of [-1,1]) liyaofei_box(liyaofei_side*.32,.28,liyaofei_side*.22,.35,.31,.38,'#e5be68',liyaofei_blocks).rotation.z=.35;
    liyaofei_mark('blocks',liyaofei_blocks,1.8,.35,7.25);
    const liyaofei_stand=liyaofei_group(0,-9);
    for (let liyaofei_i=0;liyaofei_i<3;liyaofei_i++) liyaofei_box(0,.17+liyaofei_i*.2,-liyaofei_i*.62,11,.35+liyaofei_i*.4,.72,liyaofei_i===2?liyaofei_wood:'#9aa9ab',liyaofei_stand);
    liyaofei_mark('stand',liyaofei_stand,0,1.3,-9.8);
    liyaofei_zonePositions.push([-8,5.5],[7,6],[-8,-5.6],[7,-6]);
  }
  if (liyaofei_code === 'basket') {
    liyaofei_box(0,.02,0,28,.12,15,'#af7454');
    liyaofei_box(0,.09,0,.06,.02,15,liyaofei_paint);
    liyaofei_ring(0,.11,0,1.8,.035,liyaofei_paint);
    for (const liyaofei_side of [-1,1]) {
      liyaofei_box(14*liyaofei_side,.09,0,.06,.02,15,liyaofei_paint);
      liyaofei_box(0,.09,7.5*liyaofei_side,28,.02,.06,liyaofei_paint);
      liyaofei_ring(8.225*liyaofei_side,.11,0,1.775,.035,liyaofei_paint);
      const liyaofei_h = liyaofei_group(12.425 * liyaofei_side, 0);
      liyaofei_box(1.9*liyaofei_side,1.65,0,.17,3.3,.17,liyaofei_dark,liyaofei_h);
      liyaofei_box(.40*liyaofei_side,3.435,0,.05,1.05,1.8,liyaofei_paint,liyaofei_h).material = liyaofei_glass;
      for (const liyaofei_sign of [-1, 1]) {
        liyaofei_box(.40*liyaofei_side,3.435,.89*liyaofei_sign,.057,1.05,.025,liyaofei_steel,liyaofei_h);
        liyaofei_box(.40*liyaofei_side,3.435+.51*liyaofei_sign,0,.057,.028,1.8,liyaofei_steel,liyaofei_h);
        liyaofei_box(.37*liyaofei_side,3.255,.29*liyaofei_sign,.012,.45,.03,liyaofei_paint,liyaofei_h);
        liyaofei_box(.37*liyaofei_side,3.255+.21*liyaofei_sign,0,.012,.03,.61,liyaofei_paint,liyaofei_h);
      }
      liyaofei_ring(0,3.05,0,.235,.01,'#ec682f',liyaofei_h);
      const liyaofei_net = new liyaofei_T.Group();
      liyaofei_h.add(liyaofei_net);
      for (let liyaofei_i=0;liyaofei_i<12;liyaofei_i++) {
        const liyaofei_angle = 2*Math.PI*liyaofei_i/12;
        liyaofei_box(.20*Math.cos(liyaofei_angle),2.83,.20*Math.sin(liyaofei_angle),.012,.41,.012,liyaofei_paint,liyaofei_net);
      }
      liyaofei_h.userData.liyaofei_facility = 'hoop';
      if (liyaofei_side === 1) {
        liyaofei_staticNets.set(liyaofei_net, liyaofei_net.visible);
        liyaofei_mark('hoop', liyaofei_h, 12.425, 3.75, 0);
      }
    }
    const liyaofei_benchGroup = liyaofei_group(0,-9);
    liyaofei_bench(0,0,liyaofei_benchGroup); liyaofei_mark('bench',liyaofei_benchGroup,0,1.25,-9);
    liyaofei_zonePositions.push([-3,3],[3,-3],[-3,-3],[3,3]);
  }
  if (liyaofei_code === 'badminton') {
    const liyaofei_centers = [-6.8,6.8];
    const liyaofei_w=8.5, liyaofei_length=16;
    for (const liyaofei_x of liyaofei_centers) {
      liyaofei_box(liyaofei_x,.02,0,liyaofei_w+1,.12,17,'#408c7d');
      for (const liyaofei_side of [-1,1]) {
        liyaofei_box(liyaofei_x+liyaofei_side*liyaofei_w/2,.09,0,.085,.025,liyaofei_length,liyaofei_paint);
        liyaofei_box(liyaofei_x,.09,liyaofei_side*8,liyaofei_w,.025,.085,liyaofei_paint);
      }
      liyaofei_box(liyaofei_x,.09,0,liyaofei_w,.025,.11,liyaofei_paint);
        liyaofei_box(liyaofei_x,.1,0,.085,.03,16,liyaofei_paint);
        for (const liyaofei_side of [-1,1]) liyaofei_box(liyaofei_x,.1,liyaofei_side*2.6,liyaofei_w,.03,.09,liyaofei_paint);
        const liyaofei_net=liyaofei_group(liyaofei_x,0);
        for (const liyaofei_side of [-1,1]) liyaofei_box(liyaofei_side*4.53,1,0,.12,2,.12,liyaofei_steel,liyaofei_net);
        for(let liyaofei_i=0;liyaofei_i<5;liyaofei_i++) liyaofei_box(0,1+liyaofei_i*.2,0,9,.032,.04,liyaofei_paint,liyaofei_net);
        for(let liyaofei_i=-4.4;liyaofei_i<4.5;liyaofei_i+=.5) liyaofei_box(liyaofei_i,1.4,0,.025,.82,.04,liyaofei_paint,liyaofei_net);
        liyaofei_net.userData.liyaofei_facility='net'; if(liyaofei_x<0) liyaofei_mark('net',liyaofei_net,liyaofei_x,1.85,0);
    }
      const liyaofei_r=liyaofei_group(13.5,-4); liyaofei_box(0,1,0,2.8,.12,.36,liyaofei_wood,liyaofei_r);
      for(const liyaofei_x of [-.9,0,.9]) {
        liyaofei_box(liyaofei_x,1.05,0,.09,1.3,.11,liyaofei_dark,liyaofei_r);
        const liyaofei_rim=liyaofei_ring(liyaofei_x,1.92,0,.39,.063,liyaofei_mint,liyaofei_r); liyaofei_rim.rotation.x=0; liyaofei_rim.scale.y=1.25;
      }
      liyaofei_mark('rackets',liyaofei_r,13.5,2,-4); liyaofei_bench(0,-8.7);
      liyaofei_zonePositions.push([-6.8,3.6],[6.8,3.6],[-6.8,-3.6],[6.8,-3.6]);
  }
  if (liyaofei_code === 'gym') {
    for(let liyaofei_x=-15;liyaofei_x<=15;liyaofei_x+=3) liyaofei_box(liyaofei_x,.035,0,.038,.02,21,'#768892');
    const liyaofei_r=liyaofei_group(-4,-2.7);
    for(const liyaofei_side of [-1,1]) {
      liyaofei_box(liyaofei_side*1.55,1.65,0,.19,3.3,.23,liyaofei_steel,liyaofei_r);
      liyaofei_box(liyaofei_side*1.55,.12,0,.37,.23,2.15,liyaofei_dark,liyaofei_r);
    }
    liyaofei_box(0,3.18,0,3.2,.15,.2,liyaofei_steel,liyaofei_r); liyaofei_mark('rack',liyaofei_r,-4,2.6,-2.7);
    const liyaofei_m=liyaofei_group(7,-3);
    for (const liyaofei_x of [-2.1,1,4.1]) {
      liyaofei_box(liyaofei_x,.35,0,2,.42,4.6,liyaofei_dark,liyaofei_m);
      liyaofei_box(liyaofei_x,.57,0,1.51,.1,3.9,'#596b72',liyaofei_m);
      for (const liyaofei_s of [-.81,.81]) liyaofei_box(liyaofei_x+liyaofei_s,1.22,-1.23,.12,1.7,.13,liyaofei_steel,liyaofei_m).rotation.x=-.17;
      liyaofei_box(liyaofei_x,1.95,-1.45,1.6,.55,.18,'#86abac',liyaofei_m).rotation.x=-.3;
    }
    liyaofei_mark('treadmill',liyaofei_m,8,1.9,-4.3);
    for(const liyaofei_x of [-10,-6,-2,2]) liyaofei_box(liyaofei_x,.125,5.2,2.6,.15,4.5,'#718780');
    liyaofei_bench(-9,-6); liyaofei_zonePositions.push([-4,1.5],[7,1.7],[-8,5.2],[1,5.2]);
  }

  // ---- challenge effects: glowing capsule, light trail, pulse rings and energy wave
  const liyaofei_glow = (liyaofei_color, liyaofei_opacity = 1) => new liyaofei_T.MeshBasicMaterial({ color: liyaofei_color, transparent: true, opacity: liyaofei_opacity, blending: liyaofei_T.AdditiveBlending, depthWrite: false, toneMapped: false, side: liyaofei_T.DoubleSide });
  const liyaofei_TRAIL = 46;
  const liyaofei_trailPos = new Float32Array(liyaofei_TRAIL * 3);
  const liyaofei_trailGeo = new liyaofei_T.BufferGeometry();
  liyaofei_trailGeo.setAttribute('position', new liyaofei_T.BufferAttribute(liyaofei_trailPos, 3));
  const liyaofei_trailColors = new Float32Array(liyaofei_TRAIL * 3);
  for (let liyaofei_i = 0; liyaofei_i < liyaofei_TRAIL; liyaofei_i++) { const liyaofei_k = 1 - liyaofei_i / (liyaofei_TRAIL - 1); liyaofei_trailColors.set([liyaofei_k, liyaofei_k * .96, liyaofei_k * .55], liyaofei_i * 3); }
  liyaofei_trailGeo.setAttribute('color', new liyaofei_T.BufferAttribute(liyaofei_trailColors, 3));
  const liyaofei_trail = new liyaofei_T.Line(liyaofei_trailGeo, new liyaofei_T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: liyaofei_T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  liyaofei_trail.frustumCulled = false; liyaofei_fx.add(liyaofei_trail);
  const liyaofei_pushTrail = liyaofei_p => {
    liyaofei_trailPos.copyWithin(3, 0, (liyaofei_TRAIL - 1) * 3);
    liyaofei_trailPos.set([liyaofei_p.x, liyaofei_p.y, liyaofei_p.z], 0);
    liyaofei_trailGeo.attributes.position.needsUpdate = true;
  };
  const liyaofei_resetTrail = liyaofei_p => { for (let liyaofei_i = 0; liyaofei_i < liyaofei_TRAIL; liyaofei_i++) liyaofei_trailPos.set([liyaofei_p.x, liyaofei_p.y, liyaofei_p.z], liyaofei_i * 3); liyaofei_trailGeo.attributes.position.needsUpdate = true; };
  const liyaofei_pulse = (liyaofei_r, liyaofei_color) => {
    const liyaofei_m = new liyaofei_T.Mesh(new liyaofei_T.RingGeometry(liyaofei_r * .82, liyaofei_r, 40), liyaofei_glow(liyaofei_color, 0));
    liyaofei_m.rotation.x = -Math.PI / 2; liyaofei_fx.add(liyaofei_m); return liyaofei_m;
  };
  const liyaofei_ringFade = (liyaofei_m, liyaofei_t, liyaofei_scale = 1) => { liyaofei_m.material.opacity = Math.max(0, 1 - liyaofei_t) * .85; liyaofei_m.scale.setScalar(liyaofei_scale * (1 + liyaofei_t * 1.6)); liyaofei_m.visible = liyaofei_t >= 0 && liyaofei_t < 1; };
  const liyaofei_runner = new liyaofei_T.Mesh(new liyaofei_T.CapsuleGeometry(.26, .9, 6, 14), new liyaofei_T.MeshBasicMaterial({ color: 0xc8f560, toneMapped: false }));
  liyaofei_fx.add(liyaofei_runner);
  const liyaofei_band = new liyaofei_T.Mesh(new liyaofei_T.RingGeometry(12.6, 13.7, 64, 1, 0, 1.1), liyaofei_glow(0xc8f560, .0));
  liyaofei_band.rotation.x = -Math.PI / 2; liyaofei_band.position.y = .16; liyaofei_fx.add(liyaofei_band);
  const liyaofei_shuttle = new liyaofei_T.Mesh(new liyaofei_T.ConeGeometry(.2, .5, 12), new liyaofei_T.MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false }));
  liyaofei_fx.add(liyaofei_shuttle);
  const liyaofei_landRing = liyaofei_pulse(.7, 0x7dd3fc), liyaofei_wave = liyaofei_pulse(1.1, 0xc8f560);
  liyaofei_landRing.position.set(-6.8, .14, 4.4); liyaofei_wave.position.set(-4, .14, -2.5);
  const liyaofei_bar = new liyaofei_T.Mesh(new liyaofei_T.CylinderGeometry(.07, .07, 3.5, 12), new liyaofei_T.MeshBasicMaterial({ color: 0x9fb6c6, toneMapped: false }));
  liyaofei_bar.rotation.z = Math.PI / 2; liyaofei_fx.add(liyaofei_bar);
  liyaofei_fx.visible = false;

  const liyaofei_areaMeshes = new Map();
  function liyaofei_setAreas(liyaofei_areas, liyaofei_status, liyaofei_selected) {
    liyaofei_zones.clear(); let liyaofei_i = 0;
    for (const liyaofei_a of liyaofei_areas) {
      const liyaofei_id = String(liyaofei_a.id), liyaofei_i0 = liyaofei_i++;
      let liyaofei_p = liyaofei_zonePositions[liyaofei_i0];
      if (!liyaofei_p) { const liyaofei_n = Math.max(1, liyaofei_areas.length - liyaofei_zonePositions.length), liyaofei_n0 = liyaofei_i0 - liyaofei_zonePositions.length; liyaofei_p = [-13 + (liyaofei_n0 % 8) * 3.6, 9.5 - Math.floor(liyaofei_n0 / 8) * Math.min(2, 12 / Math.ceil(liyaofei_n / 8))]; }
      let liyaofei_m = liyaofei_areaMeshes.get(liyaofei_id);
      if (!liyaofei_m) {
        const liyaofei_w = liyaofei_code === 'run' ? 3.4 : liyaofei_code === 'gym' ? 3.2 : 3.6, liyaofei_d = liyaofei_code === 'run' ? 2.4 : 2.6;
        liyaofei_m = new liyaofei_T.Group();
        const liyaofei_pad = new liyaofei_T.Mesh(new liyaofei_T.ShapeGeometry(liyaofei_roundRect(liyaofei_w, liyaofei_d, .5), 8), new liyaofei_T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .34, toneMapped: false, side: liyaofei_T.DoubleSide }));
        liyaofei_pad.rotation.x = -Math.PI / 2;
        const liyaofei_edge = new liyaofei_T.Mesh(new liyaofei_T.ShapeGeometry(liyaofei_roundRect(liyaofei_w + .16, liyaofei_d + .16, .58), 8), new liyaofei_T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, blending: liyaofei_T.AdditiveBlending, depthWrite: false, toneMapped: false, side: liyaofei_T.DoubleSide }));
        liyaofei_edge.rotation.x = -Math.PI / 2; liyaofei_edge.position.y = -.012;
        liyaofei_m.add(liyaofei_pad, liyaofei_edge);
        liyaofei_m.userData.liyaofei_pad = liyaofei_pad; liyaofei_m.userData.liyaofei_edge = liyaofei_edge;
        liyaofei_areaMeshes.set(liyaofei_id, liyaofei_m);
      }
      const liyaofei_color = new liyaofei_T.Color(liyaofei_colors[liyaofei_status.get(liyaofei_id)] || liyaofei_colors.unknown);
      liyaofei_m.userData.liyaofei_pad.material.color.copy(liyaofei_color);
      liyaofei_m.userData.liyaofei_edge.material.color.copy(liyaofei_color);
      liyaofei_m.userData.liyaofei_areaId = liyaofei_id;
      liyaofei_m.userData.liyaofei_base = liyaofei_p;
      liyaofei_m.position.set(liyaofei_p[0], liyaofei_id === liyaofei_selected ? .34 : .2, liyaofei_p[1]);
      liyaofei_m.userData.liyaofei_lift = liyaofei_id === liyaofei_selected ? 1 : 0;
      liyaofei_zones.add(liyaofei_m);
    }
    return [...liyaofei_zones.children];
  }

  function liyaofei_animate(liyaofei_f = null) {
    if (liyaofei_code === 'basket') {
      const liyaofei_on = Boolean(liyaofei_f?.ball && liyaofei_f.trajectory);
      if (liyaofei_on && !liyaofei_basketView) {
        liyaofei_basketView = liyaofei_createBasketCourt();
        liyaofei_root.add(liyaofei_basketView.liyaofei_group);
      }
      if (liyaofei_basketView && liyaofei_basketView.liyaofei_group.visible !== liyaofei_on) {
        liyaofei_basketView.liyaofei_group.visible = liyaofei_on;
        for (const [liyaofei_node, liyaofei_visible] of liyaofei_staticNets) liyaofei_node.visible = !liyaofei_on && liyaofei_visible;
      }
      liyaofei_zones.visible = !liyaofei_on;
      liyaofei_glass.emissiveIntensity = .12 + .48 * (liyaofei_f?.boardPulse || 0);
      if (liyaofei_on) liyaofei_basketView.liyaofei_draw(liyaofei_f);
      return;
    }
    liyaofei_zones.visible = !liyaofei_f;
    liyaofei_fx.visible = Boolean(liyaofei_f);
    for (const liyaofei_node of [liyaofei_runner, liyaofei_band, liyaofei_shuttle, liyaofei_bar, liyaofei_landRing, liyaofei_wave]) liyaofei_node.visible = false;
    if (!liyaofei_f) return;
    if (liyaofei_code === 'run') {
      const liyaofei_angle = (liyaofei_f.hits || 0) * .22 + 1.44;
      const liyaofei_p = liyaofei_v(13.1 * Math.cos(liyaofei_angle), .62, 7.2 * Math.sin(liyaofei_angle));
      liyaofei_runner.visible = true; liyaofei_runner.position.copy(liyaofei_p); liyaofei_runner.rotation.y = -liyaofei_angle;
      liyaofei_band.visible = true; liyaofei_band.rotation.z = liyaofei_angle - 1.1; liyaofei_band.material.opacity = .5 + .3 * Math.sin(liyaofei_angle * 6);
      liyaofei_pushTrail(liyaofei_p);
    } else if (liyaofei_code === 'badminton') {
      const liyaofei_t = liyaofei_f.beat ?? 0, liyaofei_x = liyaofei_f.direction === 'right' ? 2.8 : -2.8;
      const liyaofei_return = liyaofei_f.landed && liyaofei_f.flight >= 0 && liyaofei_f.flight < 1;
      const liyaofei_p = liyaofei_v(-6.8 + liyaofei_x * liyaofei_t, liyaofei_return ? 1.4 + 3 * Math.sin(Math.PI * liyaofei_f.flight) : 1.3 + 2.3 * Math.sin(Math.PI * liyaofei_t), liyaofei_return ? 4.4 - 10 * liyaofei_f.flight : -6 + 12 * liyaofei_t);
      liyaofei_shuttle.visible = true; liyaofei_shuttle.position.copy(liyaofei_p); liyaofei_shuttle.rotation.z = liyaofei_return ? -.6 : .5;
      liyaofei_pushTrail(liyaofei_p);
      liyaofei_landRing.visible = true; liyaofei_landRing.material.opacity = liyaofei_return ? .25 + .5 * liyaofei_f.flight : 0; liyaofei_landRing.scale.setScalar(1.5 - (liyaofei_return ? liyaofei_f.flight * .6 : 0));
    } else {
      const liyaofei_charge = liyaofei_f.charging ? Math.min(1, (liyaofei_f.charge || 0) * 1.2) : 0;
      liyaofei_bar.visible = true; liyaofei_bar.position.set(-4, 1.57 - .55 * liyaofei_charge, -2.86);
      liyaofei_runner.visible = true; liyaofei_runner.position.set(-4, .78 - .28 * liyaofei_charge, -2.45);
      liyaofei_ringFade(liyaofei_wave, liyaofei_charge > .05 ? liyaofei_charge : -1, 1 + liyaofei_charge);
      liyaofei_resetTrail(liyaofei_bar.position);
    }
  }
  liyaofei_animate();

  async function liyaofei_loadDiorama(liyaofei_signal) {
    const liyaofei_url = liyaofei_ARENA_GLB[liyaofei_code];
    if (!liyaofei_url) return false;
    const { liyaofei_loadGlb, liyaofei_releaseModel } = await import('./liyaofei_glb.js');
    const liyaofei_model = await liyaofei_loadGlb({ url: liyaofei_url }, liyaofei_signal);
    liyaofei_set.visible = false;
    liyaofei_root.add(liyaofei_model.root);
    const liyaofei_board = liyaofei_model.root.getObjectByName('Facility_hoop__glass');
    if (liyaofei_board?.isMesh) {
      liyaofei_board.material = liyaofei_glass;
      const liyaofei_edges = new liyaofei_T.LineSegments(new liyaofei_T.EdgesGeometry(liyaofei_board.geometry),
        new liyaofei_T.LineBasicMaterial({color: 0xd8f4ff, transparent: true, opacity: .88}));
      liyaofei_board.add(liyaofei_edges);
    }
    const liyaofei_eastNet = liyaofei_model.root.getObjectByName('Facility_hoop__liyaofei_net_east');
    if (liyaofei_eastNet) {
      liyaofei_staticNets.set(liyaofei_eastNet, liyaofei_eastNet.visible);
      if (liyaofei_basketView?.liyaofei_group.visible) liyaofei_eastNet.visible = false;
    }
    liyaofei_root.updateMatrixWorld(true);
    const liyaofei_box = new liyaofei_T.Box3();
    for (const liyaofei_node of liyaofei_model.root.children) {
      if (!liyaofei_node.name.startsWith('Facility_')) continue;
      const liyaofei_id = liyaofei_node.name.slice('Facility_'.length);
      liyaofei_node.userData.liyaofei_facility = liyaofei_id;
      liyaofei_box.setFromObject(liyaofei_node);
      const liyaofei_top = liyaofei_box.getCenter(new liyaofei_T.Vector3()); liyaofei_top.y = liyaofei_box.max.y + .3;
      liyaofei_spots.set(liyaofei_id, liyaofei_top);
    }
    return true;
  }

  return { root: liyaofei_root, spots: liyaofei_spots, setAreas: liyaofei_setAreas, animate: liyaofei_animate, loadDiorama: liyaofei_loadDiorama,
    liyaofei_faceBasketCamera(liyaofei_camera, liyaofei_w, liyaofei_h, liyaofei_play) {
      liyaofei_basketView?.liyaofei_faceCamera(liyaofei_camera, liyaofei_w, liyaofei_h, liyaofei_play);
    },
    liyaofei_disposeBasket() { liyaofei_basketView?.liyaofei_dispose(); liyaofei_glass.dispose(); } };
}
