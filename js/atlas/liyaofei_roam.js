// 李垚飞 · 24001010723 · 2026-12-09 · v6.1 空间哈希网格、360° 双面零穿模胶囊物理、子步防隧道与 3P 球扫防穿墙镜头
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';
import { liyaofei_createTriGrid } from './liyaofei_physics.js';

const liyaofei_modes = new Set(['orbit', 'fpv', 'tpv', 'drone']);
const liyaofei_actions = new Set(['forward', 'back', 'left', 'right', 'up', 'down', 'fast']);
const liyaofei_eyeHeight = .28;
const liyaofei_capsuleRadius = .125;
const liyaofei_shinClear = .065;
const liyaofei_bodyTop = .268;
const liyaofei_maxStep = .115;
const liyaofei_maxDrop = .38;
const liyaofei_maxSubStep = .045;
const liyaofei_fountainCenter = Object.freeze([0, 5.85]);
const liyaofei_fountainRadius = 2.38;
const liyaofei_footOffsets = Object.freeze([[0, 0], [.055, 0], [-.055, 0], [0, .055], [0, -.055]]);

const liyaofei_rooms = [
  // Lighting ID, centre, half footprint, roof height. Dance uses its elliptical glass wall.
  {liyaofei_id:'fitness-center', liyaofei_x:-3.80, liyaofei_z:3.15, liyaofei_rx:1.91, liyaofei_rz:1.16, liyaofei_top:1.15},
  {liyaofei_id:'badminton-hall', liyaofei_x:3.32, liyaofei_z:-2.38, liyaofei_rx:2.16, liyaofei_rz:1.35, liyaofei_top:1.53},
  {liyaofei_id:'dance', liyaofei_x:-9.10, liyaofei_z:3.15, liyaofei_rx:2.08, liyaofei_rz:1.34, liyaofei_top:2.43}
];

// Walkable viewpoints and the actual features to face (optional 3rd entry sets multi-floor explicit foot Y).
const liyaofei_stops = new Map([
  ['fountain',     [[.78, 8.48], [0, 1.21, 5.85]]],
  ['library',      [[-.32, -6.64], [.48, 1.64, -7.55]]],
  ['library-2f',   [[-1.25, -7.15], [.49, 1.72, -7.53], 1.225]],
  ['fitness',      [[-3.78, 3.88], [-4.63, .43, 3.17]]],
  ['fitness-2f',   [[-2.30, 2.90], [-4.65, .56, 2.78], .604]],
  ['dance',        [[-8.50, 3.69], [-9.64, .70, 2.08]]],
  ['badminton',    [[3.89, -1.47], [3.38, .44, -2.31]]],
  ['track',        [[-1.57, .38], [-3.23, 1.26, -3.70]]],
  ['canteen',      [[7.82, 3.65], [10.35, .92, 2.55], .695]],
  ['amphitheater', [[-6.65, 9.25], [-9.60, .85, 7.65]]]
]);

const liyaofei_clamp = liyaofei_T.MathUtils.clamp;
const liyaofei_angle = liyaofei_radians => Math.atan2(Math.sin(liyaofei_radians), Math.cos(liyaofei_radians));

function liyaofei_groundAt(liyaofei_x, liyaofei_z) {
  if (Math.abs(liyaofei_x + 3.80) < 1.9 && Math.abs(liyaofei_z - 3.15) < 1.16) return .176;
  if (Math.abs(liyaofei_x - 3.32) < 2.16 && Math.abs(liyaofei_z + 2.38) < 1.35) return .169;
  if (((liyaofei_x + 9.10) / 2.10) ** 2 + ((liyaofei_z - 3.15) / 1.37) ** 2 < 1) return .214;
  if (((liyaofei_x + .10) / 3.06) ** 2 + ((liyaofei_z + 7.38) / 1.28) ** 2 < 1) return .435;
  if (Math.abs(liyaofei_x + 3.47) < 2.29 && liyaofei_z >= -3.97 && liyaofei_z < -3.15) {
    const liyaofei_depth = -3.15 - liyaofei_z;
    return liyaofei_depth < .34 ? .198 + liyaofei_depth * .62 : .362 + (liyaofei_depth - .34) * .71;
  }
  return .080;
}

function liyaofei_roomAt(liyaofei_point, liyaofei_previous) {
  for (const liyaofei_entry of liyaofei_rooms) {
    const liyaofei_margin = liyaofei_entry.liyaofei_id === liyaofei_previous ? .42 : .20;
    if (liyaofei_point.y < -.10 || liyaofei_point.y > liyaofei_entry.liyaofei_top + liyaofei_margin) continue;
    const liyaofei_x = Math.abs(liyaofei_point.x - liyaofei_entry.liyaofei_x) / (liyaofei_entry.liyaofei_rx + liyaofei_margin);
    const liyaofei_z = Math.abs(liyaofei_point.z - liyaofei_entry.liyaofei_z) / (liyaofei_entry.liyaofei_rz + liyaofei_margin);
    const liyaofei_inside = liyaofei_entry.liyaofei_id === 'dance'
      ? liyaofei_x * liyaofei_x + liyaofei_z * liyaofei_z <= 1
      : liyaofei_x <= 1 && liyaofei_z <= 1;
    if (liyaofei_inside) return liyaofei_entry.liyaofei_id;
  }
  return null;
}

function liyaofei_explorer(liyaofei_world) {
  const liyaofei_root = new liyaofei_T.Group();
  liyaofei_root.name = 'liyaofei_explorer';
  liyaofei_root.scale.setScalar(.18);
  const liyaofei_ink = new liyaofei_T.MeshStandardMaterial({color:0x33323b, metalness:.60, roughness:.35});
  const liyaofei_graphite = new liyaofei_T.MeshStandardMaterial({color:0x535057, metalness:.40, roughness:.49});
  const liyaofei_gold = new liyaofei_T.MeshStandardMaterial({color:0xdab276, metalness:.76, roughness:.26});
  const liyaofei_glass = new liyaofei_T.MeshStandardMaterial({color:0x162c36, metalness:.65, roughness:.16});
  const liyaofei_glow = new liyaofei_T.MeshBasicMaterial({color:0xffde96, toneMapped:false});
  const liyaofei_haloMaterial = new liyaofei_T.MeshBasicMaterial({
    color:0xe7b969, transparent:true, opacity:.73, depthWrite:false, toneMapped:false
  });
  const liyaofei_oval = new liyaofei_T.SphereGeometry(.5, 16, 10);
  const liyaofei_capsule = new liyaofei_T.CapsuleGeometry(.25, .50, 4, 10);
  const liyaofei_plate = new liyaofei_T.BoxGeometry(1, 1, 1);
  const liyaofei_pi = Math.PI;
  const liyaofei_lens = new liyaofei_T.SphereGeometry(.5, 20, 6, 1.14*liyaofei_pi, .72*liyaofei_pi, .39*liyaofei_pi, .23*liyaofei_pi);
  const liyaofei_visorStrip = new liyaofei_T.SphereGeometry(.5, 20, 3, 1.18*liyaofei_pi, .64*liyaofei_pi, .47*liyaofei_pi, .055*liyaofei_pi);
  const liyaofei_ring = new liyaofei_T.RingGeometry(.43, .473, 36);
  const liyaofei_geometries = [liyaofei_oval,liyaofei_capsule,liyaofei_plate,liyaofei_lens,liyaofei_visorStrip,liyaofei_ring];
  const liyaofei_materials = [liyaofei_ink,liyaofei_graphite,liyaofei_gold,liyaofei_glass,liyaofei_glow,liyaofei_haloMaterial];

  function liyaofei_joint(liyaofei_parent, liyaofei_name, liyaofei_x, liyaofei_y, liyaofei_z) {
    const liyaofei_group = new liyaofei_T.Group();
    liyaofei_group.name = liyaofei_name;
    liyaofei_group.position.set(liyaofei_x, liyaofei_y, liyaofei_z);
    liyaofei_parent.add(liyaofei_group);
    return liyaofei_group;
  }
  function liyaofei_piece(liyaofei_parent, liyaofei_shape, liyaofei_material, liyaofei_position, liyaofei_scale) {
    const liyaofei_mesh = new liyaofei_T.Mesh(liyaofei_shape, liyaofei_material);
    liyaofei_mesh.position.fromArray(liyaofei_position);
    liyaofei_mesh.scale.fromArray(liyaofei_scale);
    liyaofei_parent.add(liyaofei_mesh);
    return liyaofei_mesh;
  }

  const liyaofei_body = liyaofei_joint(liyaofei_root,'liyaofei_explorer_body',0,0,0);
  liyaofei_piece(liyaofei_body, liyaofei_oval, liyaofei_ink, [0,.83,0], [.45,.31,.32]);
  liyaofei_piece(liyaofei_body, liyaofei_oval, liyaofei_gold, [0,.945,0], [.44,.105,.33]);
  liyaofei_piece(liyaofei_body, liyaofei_oval, liyaofei_graphite, [0,1.14,0], [.61,.57,.38]);
  liyaofei_piece(liyaofei_body, liyaofei_oval, liyaofei_ink, [0,1.21,-.070], [.56,.32,.32]);
  liyaofei_piece(liyaofei_body, liyaofei_plate, liyaofei_gold, [0,1.24,-.222], [.15,.030,.014]);
  liyaofei_piece(liyaofei_body, liyaofei_capsule, liyaofei_graphite, [0,1.41,0], [.44,.15,.40]);
  liyaofei_piece(liyaofei_body, liyaofei_oval, liyaofei_ink, [0,1.60,-.018], [.50,.45,.55]);
  liyaofei_piece(liyaofei_body, liyaofei_lens, liyaofei_glass, [0,1.60,-.021], [.517,.455,.561]);
  liyaofei_piece(liyaofei_body, liyaofei_visorStrip, liyaofei_glow, [0,1.60,-.023], [.521,.457,.568]);
  liyaofei_piece(liyaofei_body, liyaofei_capsule, liyaofei_gold, [0,1.16,.196], [.26,.39,.20]);
  const liyaofei_legs = [], liyaofei_arms = [];
  for (const [liyaofei_side,liyaofei_name] of [[-1,'left'],[1,'right']]) {
    const liyaofei_leg = liyaofei_joint(liyaofei_body,'liyaofei_leg_'+liyaofei_name,liyaofei_side*.141,.81,0);
    liyaofei_piece(liyaofei_leg, liyaofei_capsule, liyaofei_ink, [0,-.197,0], [.36,.40,.39]);
    liyaofei_piece(liyaofei_leg, liyaofei_oval, liyaofei_gold, [0,-.385,-.027], [.165,.14,.163]);
    liyaofei_piece(liyaofei_leg, liyaofei_capsule, liyaofei_graphite, [0,-.566,.012], [.29,.35,.32]);
    liyaofei_piece(liyaofei_leg, liyaofei_oval, liyaofei_ink, [0,-.734,-.054], [.20,.15,.34]);
    const liyaofei_arm = liyaofei_joint(liyaofei_body,'liyaofei_arm_'+liyaofei_name,liyaofei_side*.328,1.32,0);
    liyaofei_piece(liyaofei_arm, liyaofei_oval, liyaofei_gold, [0,-.015,0], [.224,.172,.235]);
    liyaofei_piece(liyaofei_arm, liyaofei_capsule, liyaofei_ink, [0,-.132,0], [.28,.25,.28]);
    liyaofei_piece(liyaofei_arm, liyaofei_capsule, liyaofei_graphite, [0,-.329,-.042], [.24,.232,.27]).rotation.x=.29;
    liyaofei_piece(liyaofei_arm, liyaofei_oval, liyaofei_gold, [0,-.435,-.077], [.12,.137,.14]);
    liyaofei_legs.push(liyaofei_leg);
    liyaofei_arms.push(liyaofei_arm);
  }
  const liyaofei_halo = liyaofei_piece(liyaofei_root,liyaofei_ring,liyaofei_haloMaterial,[0,.022,0],[1,1,1]);
  liyaofei_halo.name = 'liyaofei_halo';
  liyaofei_halo.rotation.x = -Math.PI/2;
  liyaofei_world.add(liyaofei_root);
  return {
    liyaofei_root,
    liyaofei_pose(liyaofei_phase, liyaofei_stride) {
      const liyaofei_swing = Math.sin(liyaofei_phase) * liyaofei_stride;
      liyaofei_legs[0].rotation.x = liyaofei_swing * .65;
      liyaofei_legs[1].rotation.x = -liyaofei_swing * .65;
      liyaofei_arms[0].rotation.x = -liyaofei_swing * .48;
      liyaofei_arms[1].rotation.x = liyaofei_swing * .48;
      liyaofei_body.position.y = Math.sin(liyaofei_phase) ** 2 * liyaofei_stride * .043;
      liyaofei_haloMaterial.opacity = .67 + .13 * liyaofei_stride;
    },
    liyaofei_release() {
      liyaofei_root.removeFromParent();
      for (const liyaofei_geometry of liyaofei_geometries) liyaofei_geometry.dispose();
      for (const liyaofei_material of liyaofei_materials) liyaofei_material.dispose();
    }
  };
}

/**
 * The renderer owns projection, frame scheduling and input events. Distances are campus units,
 * look deltas are CSS pixels and update receives seconds. North is -Z.
 */
export function liyaofei_createRoam({world:liyaofei_world, camera:liyaofei_camera, collider:liyaofei_initCollider = null}) {
  const liyaofei_eye = new liyaofei_T.Vector3(0,.36,9.05);
  const liyaofei_velocity = new liyaofei_T.Vector3();
  const liyaofei_wish = new liyaofei_T.Vector3();
  const liyaofei_direction = new liyaofei_T.Vector3();
  const liyaofei_right = new liyaofei_T.Vector3();
  const liyaofei_destination = new liyaofei_T.Vector3();
  const liyaofei_focus = new liyaofei_T.Vector3();
  const liyaofei_followVelocity = new liyaofei_T.Vector3();
  const liyaofei_offset = new liyaofei_T.Vector3();
  const liyaofei_springTerm = new liyaofei_T.Vector3();
  const liyaofei_armDir = new liyaofei_T.Vector3();
  const liyaofei_armRight = new liyaofei_T.Vector3();
  const liyaofei_armUp = new liyaofei_T.Vector3();
  const liyaofei_worldUp = new liyaofei_T.Vector3(0, 1, 0);
  const liyaofei_keys = new Set();
  const liyaofei_cylOut = { x: 0, z: 0, blocked: false };

  let liyaofei_walkGrid = null;
  let liyaofei_obsGrid = null;
  let liyaofei_useFountainGuard = false;
  let liyaofei_mode = 'orbit', liyaofei_room = null, liyaofei_avatar = null;
  let liyaofei_yaw = 0, liyaofei_pitch = 0, liyaofei_followElevation = .27;
  let liyaofei_phase = 0, liyaofei_stride = 0, liyaofei_followBusy = false, liyaofei_disposed = false;
  let liyaofei_lastBlocked = false, liyaofei_springPull = 1, liyaofei_smoothedPull = 1;
  let liyaofei_lastPhysicsMs = 0;

  function liyaofei_setCollider(liyaofei_next) {
    const liyaofei_w = liyaofei_next?.walkables || [];
    const liyaofei_o = liyaofei_next?.obstacles || [];
    liyaofei_walkGrid = liyaofei_w.length ? liyaofei_createTriGrid(liyaofei_w, { cellSize: .65, minNormalY: .55 }) : null;
    liyaofei_obsGrid = liyaofei_o.length ? liyaofei_createTriGrid(liyaofei_o, { cellSize: .65, minNormalY: -2 }) : null;
    if (liyaofei_walkGrid && !liyaofei_walkGrid.count) liyaofei_walkGrid = null;
    if (liyaofei_obsGrid && !liyaofei_obsGrid.count) liyaofei_obsGrid = null;
    liyaofei_useFountainGuard = Boolean(liyaofei_next?.fountainGuard ?? (liyaofei_walkGrid || liyaofei_obsGrid));
  }
  if (liyaofei_initCollider) liyaofei_setCollider(liyaofei_initCollider);

  function liyaofei_sampleFloor(liyaofei_x, liyaofei_z, liyaofei_refFootY) {
    if (!liyaofei_walkGrid) return liyaofei_groundAt(liyaofei_x, liyaofei_z);
    return liyaofei_walkGrid.sampleFloor(liyaofei_x, liyaofei_z, liyaofei_refFootY, liyaofei_maxStep, liyaofei_footOffsets);
  }

  function liyaofei_pushFountain(liyaofei_x, liyaofei_z) {
    if (!liyaofei_useFountainGuard) return [liyaofei_x, liyaofei_z, false];
    const liyaofei_dx = liyaofei_x - liyaofei_fountainCenter[0];
    const liyaofei_dz = liyaofei_z - liyaofei_fountainCenter[1];
    const liyaofei_dist = Math.hypot(liyaofei_dx, liyaofei_dz);
    const liyaofei_minR = liyaofei_fountainRadius + liyaofei_capsuleRadius;
    if (liyaofei_dist < liyaofei_minR) {
      const liyaofei_scale = liyaofei_dist > 1e-5 ? liyaofei_minR / liyaofei_dist : 1;
      const liyaofei_nx = liyaofei_dist > 1e-5 ? liyaofei_fountainCenter[0] + liyaofei_dx * liyaofei_scale : liyaofei_fountainCenter[0];
      const liyaofei_nz = liyaofei_dist > 1e-5 ? liyaofei_fountainCenter[1] + liyaofei_dz * liyaofei_scale : liyaofei_fountainCenter[1] + liyaofei_minR;
      return [liyaofei_nx, liyaofei_nz, true];
    }
    return [liyaofei_x, liyaofei_z, false];
  }

  function liyaofei_isStepValid(liyaofei_x, liyaofei_z, liyaofei_footY) {
    if (!liyaofei_walkGrid) return true;
    const liyaofei_nextY = liyaofei_sampleFloor(liyaofei_x, liyaofei_z, liyaofei_footY);
    if (liyaofei_nextY === null) return false;
    if (liyaofei_nextY - liyaofei_footY > liyaofei_maxStep + .005) return false;
    // Block walking directly off upper-floor balconies / mezzanines taller than any stair riser.
    if (liyaofei_footY > .55 && (liyaofei_footY - liyaofei_nextY) > liyaofei_maxDrop) return false;
    // Headroom check: prevent walking under tight stair undersides or low ceilings (<0.24 clearance).
    if (liyaofei_obsGrid && !liyaofei_obsGrid.hasHeadroom(liyaofei_x, liyaofei_z, liyaofei_nextY, .24)) return false;
    return true;
  }

  function liyaofei_resolveWalk(liyaofei_startX, liyaofei_startZ, liyaofei_dx, liyaofei_dz, liyaofei_footY) {
    liyaofei_lastBlocked = false;
    liyaofei_walkGrid?.syncVis();
    liyaofei_obsGrid?.syncVis();

    let liyaofei_cx = liyaofei_startX, liyaofei_cz = liyaofei_startZ;
    let liyaofei_curY = liyaofei_footY;
    const liyaofei_totalDist = Math.hypot(liyaofei_dx, liyaofei_dz);
    const liyaofei_subSteps = Math.max(1, Math.min(8, Math.ceil(liyaofei_totalDist / liyaofei_maxSubStep)));
    const liyaofei_subX = liyaofei_dx / liyaofei_subSteps;
    const liyaofei_subZ = liyaofei_dz / liyaofei_subSteps;

    for (let liyaofei_s = 0; liyaofei_s < liyaofei_subSteps; liyaofei_s++) {
      const liyaofei_prevX = liyaofei_cx, liyaofei_prevZ = liyaofei_cz;
      let liyaofei_tx = liyaofei_cx + liyaofei_subX;
      let liyaofei_tz = liyaofei_cz + liyaofei_subZ;

      if (liyaofei_obsGrid) {
        const liyaofei_res = liyaofei_obsGrid.resolveCylinder(
          liyaofei_tx, liyaofei_tz,
          liyaofei_curY + liyaofei_shinClear, liyaofei_curY + liyaofei_bodyTop,
          liyaofei_capsuleRadius, liyaofei_subX, liyaofei_subZ, liyaofei_cylOut
        );
        liyaofei_tx = liyaofei_res.x;
        liyaofei_tz = liyaofei_res.z;
        if (liyaofei_res.blocked) liyaofei_lastBlocked = true;
      }

      const [liyaofei_fx, liyaofei_fz, liyaofei_fHit] = liyaofei_pushFountain(liyaofei_tx, liyaofei_tz);
      if (liyaofei_fHit) liyaofei_lastBlocked = true;
      liyaofei_tx = liyaofei_clamp(liyaofei_fx, -13.72, 13.72);
      liyaofei_tz = liyaofei_clamp(liyaofei_fz, -10.85, 10.85);

      if (liyaofei_walkGrid && !liyaofei_isStepValid(liyaofei_tx, liyaofei_tz, liyaofei_curY)) {
        liyaofei_lastBlocked = true;
        if (liyaofei_isStepValid(liyaofei_tx, liyaofei_prevZ, liyaofei_curY)) {
          liyaofei_tz = liyaofei_prevZ;
        } else if (liyaofei_isStepValid(liyaofei_prevX, liyaofei_tz, liyaofei_curY)) {
          liyaofei_tx = liyaofei_prevX;
        } else {
          liyaofei_tx = liyaofei_prevX;
          liyaofei_tz = liyaofei_prevZ;
          break;
        }
        // Re-verify obstacle clearance after axis fallback so sliding along a cliff never pushes into a wall.
        if (liyaofei_obsGrid) {
          const liyaofei_re = liyaofei_obsGrid.resolveCylinder(
            liyaofei_tx, liyaofei_tz,
            liyaofei_curY + liyaofei_shinClear, liyaofei_curY + liyaofei_bodyTop,
            liyaofei_capsuleRadius, liyaofei_tx - liyaofei_prevX, liyaofei_tz - liyaofei_prevZ, liyaofei_cylOut
          );
          if (liyaofei_re.blocked && !liyaofei_isStepValid(liyaofei_re.x, liyaofei_re.z, liyaofei_curY)) {
            liyaofei_tx = liyaofei_prevX;
            liyaofei_tz = liyaofei_prevZ;
            break;
          }
          liyaofei_tx = liyaofei_re.x;
          liyaofei_tz = liyaofei_re.z;
        }
      }

      liyaofei_cx = liyaofei_tx;
      liyaofei_cz = liyaofei_tz;
      if (liyaofei_walkGrid) {
        const liyaofei_stepY = liyaofei_sampleFloor(liyaofei_cx, liyaofei_cz, liyaofei_curY);
        if (liyaofei_stepY !== null) liyaofei_curY = liyaofei_stepY;
      }
    }
    return [liyaofei_cx, liyaofei_cz, liyaofei_curY];
  }

  // 5-ray sphere-swept double-sided Spring-Arm prevents 3P camera & near-plane from ever clipping walls or glass.
  function liyaofei_springArmClip(liyaofei_from, liyaofei_to, liyaofei_dt, liyaofei_snap) {
    if (!liyaofei_obsGrid) {
      liyaofei_springPull = 1;
      liyaofei_smoothedPull = 1;
      return false;
    }
    liyaofei_obsGrid.syncVis();
    liyaofei_armDir.subVectors(liyaofei_to, liyaofei_from);
    const liyaofei_len = liyaofei_armDir.length();
    if (liyaofei_len < .08) {
      liyaofei_springPull = 1;
      return false;
    }
    liyaofei_armDir.divideScalar(liyaofei_len);
    liyaofei_armRight.crossVectors(liyaofei_armDir, liyaofei_worldUp);
    if (liyaofei_armRight.lengthSq() < 1e-5) liyaofei_armRight.set(1, 0, 0);
    else liyaofei_armRight.normalize();
    liyaofei_armUp.crossVectors(liyaofei_armRight, liyaofei_armDir).normalize();

    const liyaofei_probeR = .052;
    let liyaofei_minHit = liyaofei_obsGrid.raycast(
      liyaofei_from.x, liyaofei_from.y, liyaofei_from.z,
      liyaofei_armDir.x, liyaofei_armDir.y, liyaofei_armDir.z, .05, liyaofei_len
    );
    // 4 guard whiskers around the camera ray protect corners & near-plane edges.
    for (const [liyaofei_su, liyaofei_sv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const liyaofei_ox = liyaofei_from.x + (liyaofei_armRight.x * liyaofei_su + liyaofei_armUp.x * liyaofei_sv) * liyaofei_probeR;
      const liyaofei_oy = liyaofei_from.y + (liyaofei_armRight.y * liyaofei_su + liyaofei_armUp.y * liyaofei_sv) * liyaofei_probeR;
      const liyaofei_oz = liyaofei_from.z + (liyaofei_armRight.z * liyaofei_su + liyaofei_armUp.z * liyaofei_sv) * liyaofei_probeR;
      const liyaofei_h = liyaofei_obsGrid.raycast(
        liyaofei_ox, liyaofei_oy, liyaofei_oz,
        liyaofei_armDir.x, liyaofei_armDir.y, liyaofei_armDir.z, .05, liyaofei_minHit
      );
      if (liyaofei_h < liyaofei_minHit) liyaofei_minHit = liyaofei_h;
    }

    let liyaofei_targetPull = 1;
    let liyaofei_clipped = false;
    if (liyaofei_minHit < liyaofei_len) {
      const liyaofei_clamped = Math.max(.24, liyaofei_minHit - .085);
      liyaofei_targetPull = liyaofei_clamped / liyaofei_len;
      liyaofei_clipped = true;
    }
    // Pull in immediately to guarantee zero wall clip, relax back out smoothly when clear.
    if (liyaofei_snap || liyaofei_targetPull <= liyaofei_smoothedPull) {
      liyaofei_smoothedPull = liyaofei_targetPull;
    } else {
      liyaofei_smoothedPull += (liyaofei_targetPull - liyaofei_smoothedPull) * -Math.expm1(-10 * Math.max(.008, liyaofei_dt));
      if (Math.abs(liyaofei_targetPull - liyaofei_smoothedPull) < .002) liyaofei_smoothedPull = liyaofei_targetPull;
    }
    liyaofei_springPull = liyaofei_smoothedPull;
    if (liyaofei_smoothedPull < .999) {
      liyaofei_to.copy(liyaofei_from).addScaledVector(liyaofei_armDir, liyaofei_len * liyaofei_smoothedPull);
      return liyaofei_clipped;
    }
    return false;
  }

  function liyaofei_axis(liyaofei_positive, liyaofei_negative) {
    return Number(liyaofei_keys.has(liyaofei_positive)) - Number(liyaofei_keys.has(liyaofei_negative));
  }
  function liyaofei_setForward(liyaofei_angle) {
    const liyaofei_level = Math.cos(liyaofei_angle);
    liyaofei_direction.set(-Math.sin(liyaofei_yaw)*liyaofei_level, Math.sin(liyaofei_angle), -Math.cos(liyaofei_yaw)*liyaofei_level);
    liyaofei_right.set(Math.cos(liyaofei_yaw),0,-Math.sin(liyaofei_yaw));
  }
  function liyaofei_eyeCamera() {
    liyaofei_camera.position.copy(liyaofei_eye);
    liyaofei_camera.rotation.set(liyaofei_pitch,liyaofei_yaw,0,'YXZ');
    liyaofei_camera.updateMatrixWorld(true);
  }
  function liyaofei_followCamera(liyaofei_dt, liyaofei_snap = false) {
    const liyaofei_distance = liyaofei_room ? .75 : 1.41;
    liyaofei_setForward(0);
    liyaofei_focus.copy(liyaofei_eye).y -= .036;
    liyaofei_destination.copy(liyaofei_focus)
      .addScaledVector(liyaofei_direction,-liyaofei_distance*Math.cos(liyaofei_followElevation))
      .addScaledVector(liyaofei_right,liyaofei_room ? .093 : .145);
    liyaofei_destination.y += liyaofei_distance * Math.sin(liyaofei_followElevation);
    const liyaofei_camFloor = liyaofei_sampleFloor(liyaofei_destination.x, liyaofei_destination.z, liyaofei_eye.y - liyaofei_eyeHeight);
    const liyaofei_minCamY = (liyaofei_camFloor ?? liyaofei_groundAt(liyaofei_destination.x, liyaofei_destination.z)) + .094;
    liyaofei_destination.y = Math.max(liyaofei_destination.y, liyaofei_minCamY);
    const liyaofei_clipped = liyaofei_springArmClip(liyaofei_focus, liyaofei_destination, liyaofei_dt, liyaofei_snap);
    if (liyaofei_snap || liyaofei_clipped) {
      liyaofei_camera.position.copy(liyaofei_destination);
      liyaofei_followVelocity.set(0,0,0);
    } else {
      const liyaofei_frequency = 12;
      const liyaofei_decay = Math.exp(-liyaofei_frequency*liyaofei_dt);
      liyaofei_offset.subVectors(liyaofei_camera.position,liyaofei_destination);
      liyaofei_springTerm.copy(liyaofei_followVelocity).addScaledVector(liyaofei_offset,liyaofei_frequency);
      liyaofei_camera.position.copy(liyaofei_offset).addScaledVector(liyaofei_springTerm,liyaofei_dt)
        .multiplyScalar(liyaofei_decay).add(liyaofei_destination);
      liyaofei_followVelocity.addScaledVector(liyaofei_springTerm,-liyaofei_frequency*liyaofei_dt).multiplyScalar(liyaofei_decay);
    }
    liyaofei_followBusy = liyaofei_camera.position.distanceToSquared(liyaofei_destination) > 1e-8
      || liyaofei_followVelocity.lengthSq() > 1e-7
      || (!liyaofei_clipped && liyaofei_smoothedPull < .999);
    if (!liyaofei_followBusy) {
      liyaofei_camera.position.copy(liyaofei_destination);
      liyaofei_followVelocity.set(0,0,0);
    }
    liyaofei_focus.addScaledVector(liyaofei_direction,.22);
    liyaofei_camera.lookAt(liyaofei_focus);
    liyaofei_camera.updateMatrixWorld(true);
  }
  function liyaofei_setAvatarFeet() {
    liyaofei_avatar.liyaofei_root.position.copy(liyaofei_eye).y -= liyaofei_eyeHeight;
  }
  function liyaofei_syncPose() {
    liyaofei_room = liyaofei_roomAt(liyaofei_eye,liyaofei_room);
    if (liyaofei_mode === 'tpv') {
      liyaofei_setAvatarFeet();
      liyaofei_avatar.liyaofei_root.rotation.y = liyaofei_yaw;
      liyaofei_followCamera(0,true);
    } else {
      liyaofei_eyeCamera();
    }
  }
  function liyaofei_clear() {
    liyaofei_keys.clear();
    liyaofei_velocity.set(0,0,0);
    liyaofei_followVelocity.set(0,0,0);
    liyaofei_followBusy = false;
    liyaofei_stride = 0;
    liyaofei_phase = 0;
    liyaofei_avatar?.liyaofei_pose(0,0);
  }
  function liyaofei_setMode(liyaofei_next) {
    if (liyaofei_disposed || !liyaofei_modes.has(liyaofei_next)) return false;
    if (liyaofei_next === liyaofei_mode) return true;
    const liyaofei_previous = liyaofei_mode;
    liyaofei_clear();
    liyaofei_mode = liyaofei_next;
    liyaofei_smoothedPull = 1;
    if (liyaofei_avatar) liyaofei_avatar.liyaofei_root.visible = liyaofei_mode === 'tpv';
    if (liyaofei_mode === 'orbit') {
      liyaofei_room = null;
      return true;
    }
    if (liyaofei_previous === 'orbit') {
      liyaofei_eye.set(0,.36,9.05);
      liyaofei_yaw = 0;
      liyaofei_pitch = 0;
      liyaofei_followElevation = .27;
    }
    if (liyaofei_mode === 'drone' && liyaofei_previous === 'orbit') {
      liyaofei_eye.y = 2.6;
      liyaofei_pitch = -.24;
    }
    if (liyaofei_mode !== 'drone') {
      liyaofei_walkGrid?.syncVis();
      const liyaofei_curFoot = liyaofei_eye.y - liyaofei_eyeHeight;
      const liyaofei_sampled = liyaofei_sampleFloor(liyaofei_eye.x, liyaofei_eye.z, liyaofei_curFoot);
      liyaofei_eye.y = (liyaofei_sampled ?? liyaofei_groundAt(liyaofei_eye.x, liyaofei_eye.z)) + liyaofei_eyeHeight;
    }
    if (liyaofei_mode === 'tpv') {
      liyaofei_avatar ??= liyaofei_explorer(liyaofei_world);
      liyaofei_avatar.liyaofei_root.visible = true;
    }
    liyaofei_syncPose();
    return true;
  }
  function liyaofei_teleport(liyaofei_stop) {
    const liyaofei_view = liyaofei_stops.get(liyaofei_stop);
    if (liyaofei_disposed || !liyaofei_view) return false;
    if (liyaofei_mode === 'orbit') liyaofei_setMode('fpv');
    liyaofei_clear();
    liyaofei_walkGrid?.syncVis();
    const [[liyaofei_x,liyaofei_z],[liyaofei_tx,liyaofei_ty,liyaofei_tz], liyaofei_explicitY] = liyaofei_view;
    const liyaofei_baseY = liyaofei_explicitY ?? liyaofei_groundAt(liyaofei_x, liyaofei_z);
    const liyaofei_snapped = liyaofei_sampleFloor(liyaofei_x, liyaofei_z, liyaofei_baseY);
    const liyaofei_floorY = (liyaofei_snapped !== null && Math.abs(liyaofei_snapped - liyaofei_baseY) <= .24) ? liyaofei_snapped : liyaofei_baseY;
    liyaofei_eye.set(liyaofei_x, liyaofei_floorY + liyaofei_eyeHeight, liyaofei_z);
    const liyaofei_dx = liyaofei_tx-liyaofei_x, liyaofei_dz = liyaofei_tz-liyaofei_z;
    liyaofei_yaw = Math.atan2(-liyaofei_dx,-liyaofei_dz);
    liyaofei_pitch = Math.atan2(liyaofei_ty-liyaofei_eye.y,Math.hypot(liyaofei_dx,liyaofei_dz));
    liyaofei_followElevation = .24;
    liyaofei_smoothedPull = 1;
    liyaofei_syncPose();
    return true;
  }
  function liyaofei_move(liyaofei_action,liyaofei_pressed) {
    if (liyaofei_disposed || liyaofei_mode === 'orbit' || !liyaofei_actions.has(liyaofei_action)) return false;
    if ((liyaofei_action === 'up' || liyaofei_action === 'down') && liyaofei_mode !== 'drone') return false;
    if (liyaofei_pressed) liyaofei_keys.add(liyaofei_action);
    else liyaofei_keys.delete(liyaofei_action);
    return true;
  }
  function liyaofei_look(liyaofei_dx,liyaofei_dy) {
    if (liyaofei_disposed || liyaofei_mode === 'orbit' || !Number.isFinite(liyaofei_dx) || !Number.isFinite(liyaofei_dy)) return false;
    liyaofei_yaw = liyaofei_angle(liyaofei_yaw-liyaofei_dx*.0045);
    if (liyaofei_mode === 'tpv') {
      liyaofei_followElevation = liyaofei_clamp(liyaofei_followElevation+liyaofei_dy*.0045,-.25,1.18);
      liyaofei_followBusy = true;
    } else {
      liyaofei_pitch = liyaofei_clamp(liyaofei_pitch-liyaofei_dy*.0045,-1.53,1.53);
      liyaofei_eyeCamera();
    }
    return true;
  }
  function liyaofei_isMoving() {
    return !liyaofei_disposed && liyaofei_mode !== 'orbit' &&
      (liyaofei_axis('forward','back') !== 0 || liyaofei_axis('right','left') !== 0 ||
       liyaofei_axis('up','down') !== 0 || liyaofei_velocity.lengthSq() > 0 ||
       liyaofei_followBusy || liyaofei_stride > 0);
  }
  function liyaofei_update(liyaofei_seconds) {
    if (liyaofei_disposed || liyaofei_mode === 'orbit') return false;
    if (!Number.isFinite(liyaofei_seconds) || liyaofei_seconds <= 0) return liyaofei_isMoving();
    const liyaofei_t0 = performance.now();
    const liyaofei_dt = Math.min(.10,liyaofei_seconds);
    const liyaofei_flying = liyaofei_mode === 'drone';
    liyaofei_setForward(liyaofei_flying ? liyaofei_pitch : 0);
    liyaofei_wish.copy(liyaofei_direction).multiplyScalar(liyaofei_axis('forward','back'))
      .addScaledVector(liyaofei_right,liyaofei_axis('right','left'));
    if (liyaofei_flying) liyaofei_wish.y += liyaofei_axis('up','down');
    const liyaofei_speed = (liyaofei_flying ? 3.25 : 1.52) * (liyaofei_keys.has('fast') ? 2.15 : 1);
    if (liyaofei_wish.lengthSq() > 0) liyaofei_wish.normalize().multiplyScalar(liyaofei_speed);

    const liyaofei_drag = liyaofei_flying ? 7 : 10;
    const liyaofei_blend = -Math.expm1(-liyaofei_drag*liyaofei_dt);
    const liyaofei_prevX = liyaofei_eye.x, liyaofei_prevZ = liyaofei_eye.z;
    const liyaofei_stepX = liyaofei_velocity.x * (liyaofei_blend / liyaofei_drag) + liyaofei_wish.x * (liyaofei_dt - liyaofei_blend / liyaofei_drag);
    const liyaofei_stepY = liyaofei_velocity.y * (liyaofei_blend / liyaofei_drag) + liyaofei_wish.y * (liyaofei_dt - liyaofei_blend / liyaofei_drag);
    const liyaofei_stepZ = liyaofei_velocity.z * (liyaofei_blend / liyaofei_drag) + liyaofei_wish.z * (liyaofei_dt - liyaofei_blend / liyaofei_drag);
    liyaofei_velocity.lerp(liyaofei_wish,liyaofei_blend);
    if (liyaofei_wish.lengthSq() === 0 && liyaofei_velocity.lengthSq() < 1e-6) liyaofei_velocity.set(0,0,0);

    if (liyaofei_flying) {
      liyaofei_eye.x += liyaofei_stepX;
      liyaofei_eye.y += liyaofei_stepY;
      liyaofei_eye.z += liyaofei_stepZ;
    } else {
      const liyaofei_curFoot = liyaofei_eye.y - liyaofei_eyeHeight;
      const [liyaofei_nx, liyaofei_nz, liyaofei_resFoot] = liyaofei_resolveWalk(liyaofei_prevX, liyaofei_prevZ, liyaofei_stepX, liyaofei_stepZ, liyaofei_curFoot);
      liyaofei_eye.x = liyaofei_nx;
      liyaofei_eye.z = liyaofei_nz;
      if (liyaofei_lastBlocked && Math.hypot(liyaofei_nx - liyaofei_prevX, liyaofei_nz - liyaofei_prevZ) < 1e-4) {
        liyaofei_velocity.set(0, 0, 0);
      }
      const liyaofei_floor = (liyaofei_walkGrid ? liyaofei_resFoot : liyaofei_groundAt(liyaofei_eye.x, liyaofei_eye.z)) + liyaofei_eyeHeight;
      const liyaofei_rate = liyaofei_floor > liyaofei_eye.y ? 22 : 16;
      liyaofei_eye.y += (liyaofei_floor - liyaofei_eye.y) * -Math.expm1(-liyaofei_rate * liyaofei_dt);
      if (Math.abs(liyaofei_floor - liyaofei_eye.y) < .0002) liyaofei_eye.y = liyaofei_floor;
    }
    liyaofei_room = liyaofei_roomAt(liyaofei_eye,liyaofei_room);
    if (liyaofei_mode === 'tpv') {
      const liyaofei_walkSpeed = Math.hypot(liyaofei_eye.x - liyaofei_prevX, liyaofei_eye.z - liyaofei_prevZ) / Math.max(1e-4, liyaofei_dt);
      const liyaofei_targetStride = Math.min(1,liyaofei_walkSpeed/1.52);
      liyaofei_stride += (liyaofei_targetStride-liyaofei_stride) * -Math.expm1(-14*liyaofei_dt);
      if (liyaofei_stride < .001 && liyaofei_targetStride === 0) liyaofei_stride = 0;
      liyaofei_phase += liyaofei_walkSpeed * 8.1 * liyaofei_dt;
      liyaofei_setAvatarFeet();
      if (liyaofei_walkSpeed > .01) {
        const liyaofei_heading = Math.atan2(-(liyaofei_eye.x - liyaofei_prevX), -(liyaofei_eye.z - liyaofei_prevZ));
        const liyaofei_root = liyaofei_avatar.liyaofei_root;
        liyaofei_root.rotation.y += liyaofei_angle(liyaofei_heading-liyaofei_root.rotation.y) * -Math.expm1(-12*liyaofei_dt);
      }
      liyaofei_avatar.liyaofei_pose(liyaofei_phase,liyaofei_stride);
      liyaofei_followCamera(liyaofei_dt);
    } else {
      liyaofei_eyeCamera();
    }
    liyaofei_lastPhysicsMs = performance.now() - liyaofei_t0;
    return liyaofei_isMoving();
  }
  function liyaofei_dispose() {
    if (liyaofei_disposed) return;
    liyaofei_disposed = true;
    liyaofei_clear();
    liyaofei_walkGrid = null;
    liyaofei_obsGrid = null;
    liyaofei_avatar?.liyaofei_release();
    liyaofei_avatar = null;
    liyaofei_room = null;
    liyaofei_mode = 'orbit';
  }
  return {
    setMode:liyaofei_setMode, teleport:liyaofei_teleport, move:liyaofei_move,
    look:liyaofei_look, update:liyaofei_update, clear:liyaofei_clear, dispose:liyaofei_dispose,
    setCollider:liyaofei_setCollider,
    setPose(liyaofei_x, liyaofei_footY, liyaofei_z, liyaofei_newYaw = liyaofei_yaw, liyaofei_newPitch = 0) {
      if (liyaofei_disposed) return false;
      if (liyaofei_mode === 'orbit') liyaofei_setMode('fpv');
      liyaofei_clear();
      liyaofei_eye.set(liyaofei_x, liyaofei_footY + liyaofei_eyeHeight, liyaofei_z);
      liyaofei_yaw = liyaofei_newYaw;
      liyaofei_pitch = liyaofei_newPitch;
      liyaofei_smoothedPull = 1;
      liyaofei_syncPose();
      return true;
    },
    get mode() { return liyaofei_mode; },
    get room() { return liyaofei_room; },
    get moving() { return liyaofei_isMoving(); },
    get blocked() { return liyaofei_lastBlocked; },
    get springPull() { return liyaofei_springPull; },
    get physicsMs() { return liyaofei_lastPhysicsMs; },
    get footY() { return liyaofei_eye.y - liyaofei_eyeHeight; },
    get position() { return [liyaofei_eye.x, liyaofei_eye.y, liyaofei_eye.z]; },
  };
}
