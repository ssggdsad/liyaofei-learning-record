// 李垚飞 · 24001010723 · 2026-12-09 · v6.0 连续流光水柱弧带 + 细腻水雾与金色涟漪
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';

export const liyaofei_fountainLayout = Object.freeze({
  liyaofei_center: Object.freeze([0, 5.85]), liyaofei_radius: 2.12, liyaofei_gravity: 6.2,
  liyaofei_levels: Object.freeze([.165, .36, .57, .80]),
});

export function liyaofei_fountainFlights() {
  const [liyaofei_outer, liyaofei_lower, liyaofei_middle, liyaofei_upper] = liyaofei_fountainLayout.liyaofei_levels;
  const liyaofei_gravity = liyaofei_fountainLayout.liyaofei_gravity;
  const liyaofei_flights = [];
  // Count, nozzle radius/height, landing radius/height, apex above the nozzle.
  const liyaofei_rings = [
    [16, 1.86, liyaofei_outer, 1.18, liyaofei_lower, 1.12],
    [10, 1.13, liyaofei_lower, .78, liyaofei_middle, 1.38],
    [6, .46, liyaofei_upper, .75, liyaofei_middle, 2.10],
  ];
  for (const [liyaofei_tier, liyaofei_ring] of liyaofei_rings.entries()) {
    const [liyaofei_count, liyaofei_radius, liyaofei_y, liyaofei_endRadius, liyaofei_endY, liyaofei_apex] = liyaofei_ring;
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_count; liyaofei_i++) {
      const liyaofei_angle = (liyaofei_i + liyaofei_tier * .35) * Math.PI * 2 / liyaofei_count;
      const liyaofei_turn = liyaofei_tier === 1 ? (liyaofei_i % 2 ? -.90 : .90) : .05;
      const liyaofei_start = new liyaofei_T.Vector3(Math.cos(liyaofei_angle) * liyaofei_radius, liyaofei_y, Math.sin(liyaofei_angle) * liyaofei_radius);
      const liyaofei_end = new liyaofei_T.Vector3(Math.cos(liyaofei_angle + liyaofei_turn) * liyaofei_endRadius, liyaofei_endY, Math.sin(liyaofei_angle + liyaofei_turn) * liyaofei_endRadius);
      const liyaofei_up = Math.sqrt(2 * liyaofei_gravity * liyaofei_apex);
      const liyaofei_duration = (liyaofei_up + Math.sqrt(liyaofei_up ** 2 + 2 * liyaofei_gravity * (liyaofei_y - liyaofei_endY))) / liyaofei_gravity;
      const liyaofei_velocity = liyaofei_end.clone().sub(liyaofei_start).divideScalar(liyaofei_duration);
      liyaofei_velocity.y = liyaofei_up;
      liyaofei_flights.push({ liyaofei_start, liyaofei_end, liyaofei_velocity, liyaofei_duration, liyaofei_tier });
    }
  }
  return liyaofei_flights;
}

// Use the same PBR surface on every water tier. World XZ works for merged GLB geometry and unwrapped discs alike.
function liyaofei_waterShader(liyaofei_uniforms) {
  const liyaofei_mat = new liyaofei_T.MeshStandardMaterial({
    name: 'liyaofei_fountainWater', color: 0x233d43, roughness: .23, metalness: .37, envMapIntensity: 1.2,
  });
  liyaofei_mat.onBeforeCompile = liyaofei_shader => {
    Object.assign(liyaofei_shader.uniforms, liyaofei_uniforms);
    liyaofei_shader.vertexShader = liyaofei_shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 liyaofei_waterXZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nliyaofei_waterXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    liyaofei_shader.fragmentShader = liyaofei_shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 liyaofei_waterXZ;
        uniform vec2 liyaofei_origin;
        uniform float liyaofei_time, liyaofei_plaza, liyaofei_dusk;
      `)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 liyaofei_local = liyaofei_waterXZ - liyaofei_origin;
        float liyaofei_radius = length(liyaofei_local);
        vec3 liyaofei_wave = liyaofei_radius * vec3(12.0, 23.0, 36.0)
          - liyaofei_time * vec3(2.0, 3.4, 4.6) + vec3(0., .85, 2.1);
        float liyaofei_slope = dot(cos(liyaofei_wave), vec3(.086, .047, .024));
        vec2 liyaofei_tilt = liyaofei_local * (liyaofei_slope / max(.10, liyaofei_radius));
        normal = normalize(normal + mat3(viewMatrix) * vec3(liyaofei_tilt.x, 0., liyaofei_tilt.y));
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 liyaofei_ridges = pow(.5 + .5 * sin(liyaofei_wave), vec3(8., 10., 12.));
        float liyaofei_foam = dot(liyaofei_ridges, vec3(.46, .34, .20));
        float liyaofei_rim = 1. - smoothstep(.018, .14, abs(liyaofei_radius - 2.02));
        vec3 liyaofei_gold = mix(vec3(.96, .70, .34), vec3(1.0, .55, .24), liyaofei_dusk);
        float liyaofei_ringGlow = 1. - smoothstep(.018, .18, abs(liyaofei_radius - 1.35))
          + 1. - smoothstep(.018, .16, abs(liyaofei_radius - .95));
        totalEmissiveRadiance += vec3(.026, .056, .074) + vec3(.10, .16, .19) * liyaofei_foam
          + liyaofei_gold * liyaofei_plaza * (.055 + .48 * liyaofei_foam + .36 * liyaofei_rim + .18 * liyaofei_ringGlow);
      `);
  };
  liyaofei_mat.customProgramCacheKey = () => 'liyaofei_fountainWater_v6';
  return liyaofei_mat;
}

// Build all 32 continuous crossed water-arc ribbons in 1 merged BufferGeometry (1 Draw Call, zero per-frame CPU work).
function liyaofei_createWaterStreams(liyaofei_flights, liyaofei_uniforms, liyaofei_lite) {
  const liyaofei_segs = liyaofei_lite ? 16 : 30;
  const liyaofei_gravity = liyaofei_fountainLayout.liyaofei_gravity;
  const liyaofei_positions = [], liyaofei_uvs = [], liyaofei_meta = [], liyaofei_indices = [];
  const liyaofei_p = new liyaofei_T.Vector3(), liyaofei_tan = new liyaofei_T.Vector3();
  const liyaofei_sideA = new liyaofei_T.Vector3(), liyaofei_sideB = new liyaofei_T.Vector3();
  const liyaofei_up = new liyaofei_T.Vector3(0, 1, 0), liyaofei_altUp = new liyaofei_T.Vector3(1, 0, 0);

  for (const [liyaofei_idx, liyaofei_f] of liyaofei_flights.entries()) {
    const liyaofei_phase = (liyaofei_idx * .381966) % 1;
    const liyaofei_baseW = liyaofei_f.liyaofei_tier === 2 ? .020 : (liyaofei_f.liyaofei_tier === 1 ? .017 : .016);
    const liyaofei_apexW = liyaofei_f.liyaofei_tier === 2 ? .054 : (liyaofei_f.liyaofei_tier === 1 ? .042 : .038);
    // Two orthogonal ribbons per jet give solid volumetric read from every orbit, 1P and 3P angle.
    for (let liyaofei_cross = 0; liyaofei_cross < 2; liyaofei_cross++) {
      const liyaofei_baseVert = liyaofei_positions.length / 3;
      for (let liyaofei_s = 0; liyaofei_s <= liyaofei_segs; liyaofei_s++) {
        const liyaofei_u = liyaofei_s / liyaofei_segs;
        const liyaofei_t = liyaofei_u * liyaofei_f.liyaofei_duration;
        liyaofei_p.copy(liyaofei_f.liyaofei_start).addScaledVector(liyaofei_f.liyaofei_velocity, liyaofei_t);
        liyaofei_p.y -= .5 * liyaofei_gravity * liyaofei_t * liyaofei_t;
        liyaofei_tan.copy(liyaofei_f.liyaofei_velocity);
        liyaofei_tan.y -= liyaofei_gravity * liyaofei_t;
        liyaofei_tan.normalize();
        const liyaofei_ref = Math.abs(liyaofei_tan.y) > .95 ? liyaofei_altUp : liyaofei_up;
        liyaofei_sideA.crossVectors(liyaofei_tan, liyaofei_ref).normalize();
        liyaofei_sideB.crossVectors(liyaofei_tan, liyaofei_sideA).normalize();
        const liyaofei_axis = liyaofei_cross === 0 ? liyaofei_sideA : liyaofei_sideB;
        const liyaofei_halfW = liyaofei_baseW + (liyaofei_apexW - liyaofei_baseW) * Math.sin(Math.PI * liyaofei_u);
        for (const liyaofei_sign of [-1, 1]) {
          liyaofei_positions.push(
            liyaofei_p.x + liyaofei_axis.x * liyaofei_halfW * liyaofei_sign,
            liyaofei_p.y + liyaofei_axis.y * liyaofei_halfW * liyaofei_sign,
            liyaofei_p.z + liyaofei_axis.z * liyaofei_halfW * liyaofei_sign
          );
          liyaofei_uvs.push(liyaofei_u, liyaofei_sign < 0 ? 0 : 1);
          liyaofei_meta.push(liyaofei_phase, liyaofei_f.liyaofei_tier, liyaofei_f.liyaofei_duration, liyaofei_cross);
        }
        if (liyaofei_s < liyaofei_segs) {
          const liyaofei_v0 = liyaofei_baseVert + liyaofei_s * 2;
          liyaofei_indices.push(liyaofei_v0, liyaofei_v0 + 1, liyaofei_v0 + 2, liyaofei_v0 + 1, liyaofei_v0 + 3, liyaofei_v0 + 2);
        }
      }
    }
  }
  const liyaofei_geo = new liyaofei_T.BufferGeometry();
  liyaofei_geo.setAttribute('position', new liyaofei_T.Float32BufferAttribute(liyaofei_positions, 3));
  liyaofei_geo.setAttribute('uv', new liyaofei_T.Float32BufferAttribute(liyaofei_uvs, 2));
  liyaofei_geo.setAttribute('liyaofei_stream', new liyaofei_T.Float32BufferAttribute(liyaofei_meta, 4));
  liyaofei_geo.setIndex(liyaofei_indices);
  liyaofei_geo.boundingSphere = new liyaofei_T.Sphere(new liyaofei_T.Vector3(0, 1.45, 0), 2.55);

  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    name: 'liyaofei_fountainStreams', uniforms: liyaofei_uniforms, transparent: true,
    depthWrite: false, side: liyaofei_T.DoubleSide, blending: liyaofei_T.AdditiveBlending, fog: false,
    vertexShader: `
      attribute vec4 liyaofei_stream;
      uniform float liyaofei_time;
      varying vec2 liyaofei_uv;
      varying vec4 liyaofei_meta;
      void main() {
        liyaofei_uv = uv;
        liyaofei_meta = liyaofei_stream;
        vec3 liyaofei_p = position;
        float liyaofei_flutter = sin(uv.x * 18.0 - liyaofei_time * 9.0 + liyaofei_stream.x * 19.0) * .006 * sin(3.14159 * uv.x);
        liyaofei_p.xz += vec2(liyaofei_flutter, -liyaofei_flutter);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(liyaofei_p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float liyaofei_time, liyaofei_plaza, liyaofei_dusk;
      varying vec2 liyaofei_uv;
      varying vec4 liyaofei_meta;
      void main() {
        float liyaofei_u = liyaofei_uv.x;
        float liyaofei_across = abs(liyaofei_uv.y - .5) * 2.0;
        float liyaofei_core = exp(-liyaofei_across * liyaofei_across * 4.4);
        float liyaofei_halo = (1.0 - smoothstep(.12, 1.0, liyaofei_across)) * .42;
        float liyaofei_flow1 = .5 + .5 * sin(liyaofei_u * 28.0 - liyaofei_time * 10.5 + liyaofei_meta.x * 31.0);
        float liyaofei_flow2 = .5 + .5 * sin(liyaofei_u * 58.0 - liyaofei_time * 17.5 + liyaofei_across * 5.0 + liyaofei_meta.x * 17.0);
        float liyaofei_streak = .56 + .32 * pow(liyaofei_flow1, 1.6) + .24 * pow(liyaofei_flow2, 2.2);
        float liyaofei_ends = smoothstep(0.0, 0.055, liyaofei_u) * (1.0 - smoothstep(0.90, 1.0, liyaofei_u));
        float liyaofei_crown = 1.0 + .22 * step(1.5, liyaofei_meta.y);
        vec3 liyaofei_crystal = vec3(.68, .85, .96);
        vec3 liyaofei_gold = mix(vec3(1.0, .80, .44), vec3(1.0, .63, .30), liyaofei_dusk);
        float liyaofei_warmMix = liyaofei_plaza * (.64 + .32 * (1.0 - liyaofei_u * .55));
        float liyaofei_apexSoft = .72 + .28 * abs(liyaofei_u - .5) * 2.0;
        vec3 liyaofei_col = mix(liyaofei_crystal, liyaofei_gold, liyaofei_warmMix)
          * (.42 + .78 * liyaofei_plaza) * liyaofei_crown;
        float liyaofei_alpha = (liyaofei_core * .68 + liyaofei_halo * .85) * liyaofei_streak * liyaofei_ends * liyaofei_apexSoft * (.36 + .38 * liyaofei_plaza);
        if (liyaofei_alpha < .004) discard;
        gl_FragColor = vec4(liyaofei_col, liyaofei_alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const liyaofei_mesh = new liyaofei_T.Mesh(liyaofei_geo, liyaofei_mat);
  liyaofei_mesh.name = 'liyaofei_fountainStreams';
  liyaofei_mesh.renderOrder = 4;
  return liyaofei_mesh;
}

export function liyaofei_createFountainJets(liyaofei_lite = false) {
  const [liyaofei_x, liyaofei_z] = liyaofei_fountainLayout.liyaofei_center;
  const liyaofei_uniforms = {
    liyaofei_time: { value: .72 }, liyaofei_plaza: { value: 0 }, liyaofei_dusk: { value: 0 },
    liyaofei_origin: { value: new liyaofei_T.Vector2(liyaofei_x, liyaofei_z) },
    liyaofei_height: { value: 360 }, liyaofei_gravity: { value: liyaofei_fountainLayout.liyaofei_gravity },
  };
  const liyaofei_starts = [], liyaofei_velocities = [], liyaofei_drops = [];
  const liyaofei_perJet = liyaofei_lite ? 26 : 70;
  function liyaofei_strip(liyaofei_start, liyaofei_velocity, liyaofei_duration, liyaofei_tier, liyaofei_count, liyaofei_phase) {
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_count; liyaofei_i++) {
      liyaofei_starts.push(liyaofei_start.x, liyaofei_start.y, liyaofei_start.z);
      liyaofei_velocities.push(liyaofei_velocity.x, liyaofei_velocity.y, liyaofei_velocity.z);
      liyaofei_drops.push((liyaofei_i / liyaofei_count + liyaofei_phase) % 1, liyaofei_tier, liyaofei_duration,
        (liyaofei_i * .618034 + liyaofei_phase) % 1);
    }
  }
  const liyaofei_flights = liyaofei_fountainFlights();
  for (const [liyaofei_i, liyaofei_f] of liyaofei_flights.entries()) {
    liyaofei_strip(liyaofei_f.liyaofei_start, liyaofei_f.liyaofei_velocity, liyaofei_f.liyaofei_duration, liyaofei_f.liyaofei_tier, liyaofei_perJet, liyaofei_i * .381966);
    // Fine spray at the actual landing sites sits in the same vertex buffer as the 32 jets.
    const liyaofei_theta = liyaofei_i * 2.39996;
    liyaofei_strip(liyaofei_f.liyaofei_end, new liyaofei_T.Vector3(.40 * Math.cos(liyaofei_theta), .58, .40 * Math.sin(liyaofei_theta)),
      .86, 3, liyaofei_lite ? 3 : 9, liyaofei_i * .618034);
  }
  const liyaofei_geo = new liyaofei_T.BufferGeometry();
  liyaofei_geo.setAttribute('position', new liyaofei_T.Float32BufferAttribute(liyaofei_starts, 3));
  liyaofei_geo.setAttribute('liyaofei_velocity', new liyaofei_T.Float32BufferAttribute(liyaofei_velocities, 3));
  liyaofei_geo.setAttribute('liyaofei_drop', new liyaofei_T.Float32BufferAttribute(liyaofei_drops, 4));
  liyaofei_geo.boundingSphere = new liyaofei_T.Sphere(new liyaofei_T.Vector3(0, 1.45, 0), 2.55);
  const liyaofei_mat = new liyaofei_T.ShaderMaterial({
    name: 'liyaofei_fountainSpray', uniforms: liyaofei_uniforms, transparent: true,
    depthWrite: false, blending: liyaofei_T.AdditiveBlending, fog: false,
    vertexShader: `
      attribute vec3 liyaofei_velocity;
      attribute vec4 liyaofei_drop;
      uniform float liyaofei_time, liyaofei_gravity, liyaofei_height;
      varying float liyaofei_mist, liyaofei_bright;
      void main() {
        float liyaofei_u = fract(liyaofei_time / liyaofei_drop.z + liyaofei_drop.x);
        float liyaofei_t = liyaofei_u * liyaofei_drop.z;
        liyaofei_mist = step(2.5, liyaofei_drop.y);
        vec3 liyaofei_p = position + liyaofei_velocity * liyaofei_t;
        liyaofei_p.y -= .5 * mix(liyaofei_gravity, 1.3, liyaofei_mist) * liyaofei_t * liyaofei_t;
        float liyaofei_splay = (.008 + liyaofei_mist * .085) * sin(3.14159 * liyaofei_u);
        liyaofei_p.xz += liyaofei_splay * vec2(cos(liyaofei_drop.w * 38.), sin(liyaofei_drop.w * 38.));
        vec4 liyaofei_eye = modelViewMatrix * vec4(liyaofei_p, 1.);
        gl_Position = projectionMatrix * liyaofei_eye;
        float liyaofei_size = mix(.034, .22 + .18 * liyaofei_u, liyaofei_mist);
        gl_PointSize = clamp(.5 * liyaofei_height * projectionMatrix[1][1] * liyaofei_size /
            max(.1, -liyaofei_eye.z), 1.15, mix(5.5, 24., liyaofei_mist));
        liyaofei_bright = (.52 + .48 * liyaofei_drop.w) * mix(sin(3.14159 * liyaofei_u), sin(3.14159 * liyaofei_u), liyaofei_mist);
      }
    `,
    fragmentShader: `
      uniform float liyaofei_plaza, liyaofei_dusk;
      varying float liyaofei_mist, liyaofei_bright;
      void main() {
        float liyaofei_r = length(gl_PointCoord - .5) * 2.;
        float liyaofei_edge = exp(-liyaofei_r * liyaofei_r * mix(3.8, 2.2, liyaofei_mist)) * (1. - smoothstep(.55, 1., liyaofei_r));
        vec3 liyaofei_warm = mix(vec3(1., .80, .50), vec3(1., .65, .36), liyaofei_dusk);
        vec3 liyaofei_col = mix(vec3(.56, .76, .88), liyaofei_warm, liyaofei_plaza * .82)
          * (.64 + .86 * liyaofei_plaza);
        gl_FragColor = vec4(liyaofei_col, liyaofei_edge * liyaofei_bright * mix(.44, .18, liyaofei_mist));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const liyaofei_points = new liyaofei_T.Points(liyaofei_geo, liyaofei_mat);
  liyaofei_points.name = 'liyaofei_fountainJets';
  liyaofei_points.renderOrder = 5;
  const liyaofei_streams = liyaofei_createWaterStreams(liyaofei_flights, liyaofei_uniforms, liyaofei_lite);
  const liyaofei_water = liyaofei_waterShader(liyaofei_uniforms);
  const liyaofei_disk = new liyaofei_T.Mesh(new liyaofei_T.CircleGeometry(liyaofei_fountainLayout.liyaofei_radius, 64), liyaofei_water);
  liyaofei_disk.rotation.x = -Math.PI / 2;
  liyaofei_disk.position.y = liyaofei_fountainLayout.liyaofei_levels[0];
  const liyaofei_group = new liyaofei_T.Group();
  liyaofei_group.name = 'liyaofei_fountain';
  liyaofei_group.position.set(liyaofei_x, 0, liyaofei_z);
  liyaofei_group.add(liyaofei_disk, liyaofei_streams, liyaofei_points);
  return {
    liyaofei_group, liyaofei_points, liyaofei_streams, liyaofei_disk, liyaofei_water, liyaofei_uniforms,
    liyaofei_update(liyaofei_dt, liyaofei_plaza, liyaofei_mode, liyaofei_reduced, liyaofei_height) {
      if (!liyaofei_reduced) liyaofei_uniforms.liyaofei_time.value += Math.max(0, Math.min(.25, liyaofei_dt));
      liyaofei_uniforms.liyaofei_plaza.value = liyaofei_plaza;
      liyaofei_uniforms.liyaofei_dusk.value = liyaofei_mode === 'dusk' ? 1 : 0;
      liyaofei_uniforms.liyaofei_height.value = liyaofei_height;
    },
    liyaofei_bindWater(liyaofei_root) {
      const liyaofei_originals = new Map();
      const liyaofei_wasVisible = liyaofei_disk.visible;
      liyaofei_root.traverse(liyaofei_node => {
        if (!liyaofei_node.isMesh) return;
        for (let liyaofei_parent = liyaofei_node; liyaofei_parent; liyaofei_parent = liyaofei_parent.parent) {
          if (/^Water_fountain(?:$|[_.-])/.test(liyaofei_parent.name)) {
            liyaofei_originals.set(liyaofei_node, liyaofei_node.material);
            liyaofei_node.material = liyaofei_water;
            liyaofei_node.castShadow = false;
            break;
          }
          if (liyaofei_parent === liyaofei_root) break;
        }
      });
      liyaofei_disk.visible = !liyaofei_originals.size;
      return () => {
        for (const [liyaofei_node, liyaofei_original] of liyaofei_originals) liyaofei_node.material = liyaofei_original;
        liyaofei_disk.visible = liyaofei_wasVisible;
      };
    },
    liyaofei_dispose() {
      liyaofei_group.removeFromParent();
      liyaofei_geo.dispose();
      liyaofei_mat.dispose();
      liyaofei_streams.geometry.dispose();
      liyaofei_streams.material.dispose();
      liyaofei_disk.geometry.dispose();
      liyaofei_water.dispose();
    },
  };
}
