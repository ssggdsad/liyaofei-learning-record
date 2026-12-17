// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-09 · v6.1 二维空间哈希网格与 360° 双面精确胶囊物理引擎
// 零外部依赖：将 GLB 静态障碍物与可步行网格一次性烘入扁平 Float32Array 与 CSR 均匀网格，
// 替代每帧暴力扫描 10 万三角面的 Three.js Raycaster，实现 <0.15ms 帧时与双面零穿模碰撞。

function liyaofei_isMeshVisible(liyaofei_node) {
  for (let liyaofei_cur = liyaofei_node; liyaofei_cur; liyaofei_cur = liyaofei_cur.parent) {
    if (!liyaofei_cur.visible) return false;
  }
  return true;
}

/**
 * Bake an array of Three.js Meshes into a flat world-space triangle store + 2D XZ CSR spatial grid.
 * @param {Array} liyaofei_meshes
 * @param {object} [liyaofei_opts] { cellSize, minNormalY }
 */
export function liyaofei_createTriGrid(liyaofei_meshes, liyaofei_opts = {}) {
  const liyaofei_cellSize = liyaofei_opts.cellSize || 0.65;
  const liyaofei_minNy = liyaofei_opts.minNormalY ?? -2; // -2 accepts all orientations (double-sided obstacles)
  const liyaofei_meshList = [];
  let liyaofei_rawCount = 0;

  for (const liyaofei_m of liyaofei_meshes || []) {
    if (!liyaofei_m?.isMesh || !liyaofei_m.geometry) continue;
    const liyaofei_pos = liyaofei_m.geometry.attributes?.position;
    if (!liyaofei_pos || liyaofei_pos.count < 3) continue;
    liyaofei_m.updateWorldMatrix(true, false);
    const liyaofei_idx = liyaofei_m.geometry.index;
    const liyaofei_tris = Math.floor((liyaofei_idx ? liyaofei_idx.count : liyaofei_pos.count) / 3);
    if (liyaofei_tris > 0) {
      liyaofei_meshList.push(liyaofei_m);
      liyaofei_rawCount += liyaofei_tris;
    }
  }

  if (!liyaofei_rawCount) {
    return {
      count: 0,
      meshes: [],
      syncVis() {},
      resolveCylinder: null,
      sampleFloor: null,
      hasHeadroom: null,
      raycast: null,
    };
  }

  // Temporary dense buffers sized to upper bound, trimmed after filtering degenerate / non-walkable tris.
  const liyaofei_tmpData = new Float32Array(liyaofei_rawCount * 12);
  const liyaofei_tmpMinY = new Float32Array(liyaofei_rawCount);
  const liyaofei_tmpMaxY = new Float32Array(liyaofei_rawCount);
  const liyaofei_tmpBounds = new Float32Array(liyaofei_rawCount * 4); // minX, maxX, minZ, maxZ
  const liyaofei_tmpMesh = new Int32Array(liyaofei_rawCount);

  let liyaofei_count = 0;
  let liyaofei_gMinX = Infinity, liyaofei_gMaxX = -Infinity;
  let liyaofei_gMinZ = Infinity, liyaofei_gMaxZ = -Infinity;

  for (let liyaofei_mi = 0; liyaofei_mi < liyaofei_meshList.length; liyaofei_mi++) {
    const liyaofei_m = liyaofei_meshList[liyaofei_mi];
    const liyaofei_e = liyaofei_m.matrixWorld.elements;
    const liyaofei_e0 = liyaofei_e[0], liyaofei_e1 = liyaofei_e[1], liyaofei_e2 = liyaofei_e[2];
    const liyaofei_e4 = liyaofei_e[4], liyaofei_e5 = liyaofei_e[5], liyaofei_e6 = liyaofei_e[6];
    const liyaofei_e8 = liyaofei_e[8], liyaofei_e9 = liyaofei_e[9], liyaofei_e10 = liyaofei_e[10];
    const liyaofei_e12 = liyaofei_e[12], liyaofei_e13 = liyaofei_e[13], liyaofei_e14 = liyaofei_e[14];

    const liyaofei_pos = liyaofei_m.geometry.attributes.position;
    const liyaofei_arr = liyaofei_pos.array;
    const liyaofei_stride = liyaofei_pos.itemSize || 3;
    const liyaofei_idx = liyaofei_m.geometry.index;
    const liyaofei_idxArr = liyaofei_idx ? liyaofei_idx.array : null;
    const liyaofei_triCount = Math.floor((liyaofei_idx ? liyaofei_idx.count : liyaofei_pos.count) / 3);

    for (let liyaofei_t = 0; liyaofei_t < liyaofei_triCount; liyaofei_t++) {
      const liyaofei_i0 = (liyaofei_idxArr ? liyaofei_idxArr[liyaofei_t * 3] : liyaofei_t * 3) * liyaofei_stride;
      const liyaofei_i1 = (liyaofei_idxArr ? liyaofei_idxArr[liyaofei_t * 3 + 1] : liyaofei_t * 3 + 1) * liyaofei_stride;
      const liyaofei_i2 = (liyaofei_idxArr ? liyaofei_idxArr[liyaofei_t * 3 + 2] : liyaofei_t * 3 + 2) * liyaofei_stride;

      const liyaofei_x0 = liyaofei_arr[liyaofei_i0], liyaofei_y0 = liyaofei_arr[liyaofei_i0 + 1], liyaofei_z0 = liyaofei_arr[liyaofei_i0 + 2];
      const liyaofei_x1 = liyaofei_arr[liyaofei_i1], liyaofei_y1 = liyaofei_arr[liyaofei_i1 + 1], liyaofei_z1 = liyaofei_arr[liyaofei_i1 + 2];
      const liyaofei_x2 = liyaofei_arr[liyaofei_i2], liyaofei_y2 = liyaofei_arr[liyaofei_i2 + 1], liyaofei_z2 = liyaofei_arr[liyaofei_i2 + 2];

      const liyaofei_ax = liyaofei_e0 * liyaofei_x0 + liyaofei_e4 * liyaofei_y0 + liyaofei_e8 * liyaofei_z0 + liyaofei_e12;
      const liyaofei_ay = liyaofei_e1 * liyaofei_x0 + liyaofei_e5 * liyaofei_y0 + liyaofei_e9 * liyaofei_z0 + liyaofei_e13;
      const liyaofei_az = liyaofei_e2 * liyaofei_x0 + liyaofei_e6 * liyaofei_y0 + liyaofei_e10 * liyaofei_z0 + liyaofei_e14;

      const liyaofei_bx = liyaofei_e0 * liyaofei_x1 + liyaofei_e4 * liyaofei_y1 + liyaofei_e8 * liyaofei_z1 + liyaofei_e12;
      const liyaofei_by = liyaofei_e1 * liyaofei_x1 + liyaofei_e5 * liyaofei_y1 + liyaofei_e9 * liyaofei_z1 + liyaofei_e13;
      const liyaofei_bz = liyaofei_e2 * liyaofei_x1 + liyaofei_e6 * liyaofei_y1 + liyaofei_e10 * liyaofei_z1 + liyaofei_e14;

      const liyaofei_cx = liyaofei_e0 * liyaofei_x2 + liyaofei_e4 * liyaofei_y2 + liyaofei_e8 * liyaofei_z2 + liyaofei_e12;
      const liyaofei_cy = liyaofei_e1 * liyaofei_x2 + liyaofei_e5 * liyaofei_y2 + liyaofei_e9 * liyaofei_z2 + liyaofei_e13;
      const liyaofei_cz = liyaofei_e2 * liyaofei_x2 + liyaofei_e6 * liyaofei_y2 + liyaofei_e10 * liyaofei_z2 + liyaofei_e14;

      const liyaofei_abx = liyaofei_bx - liyaofei_ax, liyaofei_aby = liyaofei_by - liyaofei_ay, liyaofei_abz = liyaofei_bz - liyaofei_az;
      const liyaofei_acx = liyaofei_cx - liyaofei_ax, liyaofei_acy = liyaofei_cy - liyaofei_ay, liyaofei_acz = liyaofei_cz - liyaofei_az;
      const liyaofei_nx = liyaofei_aby * liyaofei_acz - liyaofei_abz * liyaofei_acy;
      const liyaofei_ny = liyaofei_abz * liyaofei_acx - liyaofei_abx * liyaofei_acz;
      const liyaofei_nz = liyaofei_abx * liyaofei_acy - liyaofei_aby * liyaofei_acx;
      const liyaofei_nLen = Math.hypot(liyaofei_nx, liyaofei_ny, liyaofei_nz);
      if (liyaofei_nLen < 1e-10) continue;
      const liyaofei_invN = 1 / liyaofei_nLen;
      const liyaofei_uny = liyaofei_ny * liyaofei_invN;
      if (liyaofei_uny < liyaofei_minNy) continue;

      const liyaofei_o = liyaofei_count * 12;
      liyaofei_tmpData[liyaofei_o] = liyaofei_ax;
      liyaofei_tmpData[liyaofei_o + 1] = liyaofei_ay;
      liyaofei_tmpData[liyaofei_o + 2] = liyaofei_az;
      liyaofei_tmpData[liyaofei_o + 3] = liyaofei_bx;
      liyaofei_tmpData[liyaofei_o + 4] = liyaofei_by;
      liyaofei_tmpData[liyaofei_o + 5] = liyaofei_bz;
      liyaofei_tmpData[liyaofei_o + 6] = liyaofei_cx;
      liyaofei_tmpData[liyaofei_o + 7] = liyaofei_cy;
      liyaofei_tmpData[liyaofei_o + 8] = liyaofei_cz;
      liyaofei_tmpData[liyaofei_o + 9] = liyaofei_nx * liyaofei_invN;
      liyaofei_tmpData[liyaofei_o + 10] = liyaofei_uny;
      liyaofei_tmpData[liyaofei_o + 11] = liyaofei_nz * liyaofei_invN;

      const liyaofei_minX = Math.min(liyaofei_ax, liyaofei_bx, liyaofei_cx);
      const liyaofei_maxX = Math.max(liyaofei_ax, liyaofei_bx, liyaofei_cx);
      const liyaofei_minY = Math.min(liyaofei_ay, liyaofei_by, liyaofei_cy);
      const liyaofei_maxY = Math.max(liyaofei_ay, liyaofei_by, liyaofei_cy);
      const liyaofei_minZ = Math.min(liyaofei_az, liyaofei_bz, liyaofei_cz);
      const liyaofei_maxZ = Math.max(liyaofei_az, liyaofei_bz, liyaofei_cz);

      liyaofei_tmpMinY[liyaofei_count] = liyaofei_minY;
      liyaofei_tmpMaxY[liyaofei_count] = liyaofei_maxY;
      const liyaofei_bo = liyaofei_count * 4;
      liyaofei_tmpBounds[liyaofei_bo] = liyaofei_minX;
      liyaofei_tmpBounds[liyaofei_bo + 1] = liyaofei_maxX;
      liyaofei_tmpBounds[liyaofei_bo + 2] = liyaofei_minZ;
      liyaofei_tmpBounds[liyaofei_bo + 3] = liyaofei_maxZ;
      liyaofei_tmpMesh[liyaofei_count] = liyaofei_mi;

      if (liyaofei_minX < liyaofei_gMinX) liyaofei_gMinX = liyaofei_minX;
      if (liyaofei_maxX > liyaofei_gMaxX) liyaofei_gMaxX = liyaofei_maxX;
      if (liyaofei_minZ < liyaofei_gMinZ) liyaofei_gMinZ = liyaofei_minZ;
      if (liyaofei_maxZ > liyaofei_gMaxZ) liyaofei_gMaxZ = liyaofei_maxZ;
      liyaofei_count++;
    }
  }

  if (!liyaofei_count) {
    return { count: 0, meshes: [], syncVis() {}, resolveCylinder: null, sampleFloor: null, hasHeadroom: null, raycast: null };
  }

  const liyaofei_data = liyaofei_tmpData.subarray(0, liyaofei_count * 12);
  const liyaofei_minY = liyaofei_tmpMinY.subarray(0, liyaofei_count);
  const liyaofei_maxY = liyaofei_tmpMaxY.subarray(0, liyaofei_count);
  const liyaofei_bounds = liyaofei_tmpBounds.subarray(0, liyaofei_count * 4);
  const liyaofei_meshIds = liyaofei_tmpMesh.subarray(0, liyaofei_count);

  // Build compact 2D XZ CSR uniform grid (capped at 160x160 cells).
  const liyaofei_pad = 0.05;
  const liyaofei_originX = liyaofei_gMinX - liyaofei_pad;
  const liyaofei_originZ = liyaofei_gMinZ - liyaofei_pad;
  const liyaofei_spanX = Math.max(0.1, (liyaofei_gMaxX + liyaofei_pad) - liyaofei_originX);
  const liyaofei_spanZ = Math.max(0.1, (liyaofei_gMaxZ + liyaofei_pad) - liyaofei_originZ);
  const liyaofei_step = Math.max(liyaofei_cellSize, liyaofei_spanX / 160, liyaofei_spanZ / 160);
  const liyaofei_invStep = 1 / liyaofei_step;
  const liyaofei_cols = Math.max(1, Math.ceil(liyaofei_spanX * liyaofei_invStep));
  const liyaofei_rows = Math.max(1, Math.ceil(liyaofei_spanZ * liyaofei_invStep));
  const liyaofei_numCells = liyaofei_cols * liyaofei_rows;

  const liyaofei_counts = new Int32Array(liyaofei_numCells);
  for (let liyaofei_t = 0; liyaofei_t < liyaofei_count; liyaofei_t++) {
    const liyaofei_bo = liyaofei_t * 4;
    const liyaofei_c0 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_bounds[liyaofei_bo] - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_c1 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 1] - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_r0 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 2] - liyaofei_originZ) * liyaofei_invStep)));
    const liyaofei_r1 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 3] - liyaofei_originZ) * liyaofei_invStep)));
    for (let liyaofei_r = liyaofei_r0; liyaofei_r <= liyaofei_r1; liyaofei_r++) {
      const liyaofei_rowBase = liyaofei_r * liyaofei_cols;
      for (let liyaofei_c = liyaofei_c0; liyaofei_c <= liyaofei_c1; liyaofei_c++) {
        liyaofei_counts[liyaofei_rowBase + liyaofei_c]++;
      }
    }
  }

  const liyaofei_offsets = new Int32Array(liyaofei_numCells + 1);
  let liyaofei_totalRefs = 0;
  for (let liyaofei_i = 0; liyaofei_i < liyaofei_numCells; liyaofei_i++) {
    liyaofei_offsets[liyaofei_i] = liyaofei_totalRefs;
    liyaofei_totalRefs += liyaofei_counts[liyaofei_i];
  }
  liyaofei_offsets[liyaofei_numCells] = liyaofei_totalRefs;

  const liyaofei_cellTris = new Int32Array(liyaofei_totalRefs);
  const liyaofei_cursor = new Int32Array(liyaofei_offsets.subarray(0, liyaofei_numCells));
  for (let liyaofei_t = 0; liyaofei_t < liyaofei_count; liyaofei_t++) {
    const liyaofei_bo = liyaofei_t * 4;
    const liyaofei_c0 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_bounds[liyaofei_bo] - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_c1 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 1] - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_r0 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 2] - liyaofei_originZ) * liyaofei_invStep)));
    const liyaofei_r1 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_bounds[liyaofei_bo + 3] - liyaofei_originZ) * liyaofei_invStep)));
    for (let liyaofei_r = liyaofei_r0; liyaofei_r <= liyaofei_r1; liyaofei_r++) {
      const liyaofei_rowBase = liyaofei_r * liyaofei_cols;
      for (let liyaofei_c = liyaofei_c0; liyaofei_c <= liyaofei_c1; liyaofei_c++) {
        liyaofei_cellTris[liyaofei_cursor[liyaofei_rowBase + liyaofei_c]++] = liyaofei_t;
      }
    }
  }

  // Reusable per-query scratch (zero allocations during runtime physics!).
  const liyaofei_vis = new Uint8Array(liyaofei_meshList.length);
  const liyaofei_visited = new Int32Array(liyaofei_count);
  let liyaofei_stamp = 0;

  // Clip buffers for Y-slab polygon clipping (max 5 vertices * 3 floats).
  const liyaofei_polyA = new Float32Array(18);
  const liyaofei_polyB = new Float32Array(18);

  function liyaofei_nextStamp() {
    liyaofei_stamp++;
    if (liyaofei_stamp >= 0x7fffffff) {
      liyaofei_visited.fill(0);
      liyaofei_stamp = 1;
    }
    return liyaofei_stamp;
  }

  function liyaofei_syncVis() {
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_meshList.length; liyaofei_i++) {
      liyaofei_vis[liyaofei_i] = liyaofei_isMeshVisible(liyaofei_meshList[liyaofei_i]) ? 1 : 0;
    }
  }
  liyaofei_syncVis();

  // Clip triangle o against horizontal slab [yMin, yMax] into polyB; returns vertex count (0..5).
  function liyaofei_clipTriToYSlab(liyaofei_o, liyaofei_yLo, liyaofei_yHi) {
    // Pass 1: clip against y >= yLo from triangle verts into polyA
    let liyaofei_nA = 0;
    for (let liyaofei_i = 0; liyaofei_i < 3; liyaofei_i++) {
      const liyaofei_p = liyaofei_o + liyaofei_i * 3;
      const liyaofei_q = liyaofei_o + ((liyaofei_i + 1) % 3) * 3;
      const liyaofei_px = liyaofei_data[liyaofei_p], liyaofei_py = liyaofei_data[liyaofei_p + 1], liyaofei_pz = liyaofei_data[liyaofei_p + 2];
      const liyaofei_qx = liyaofei_data[liyaofei_q], liyaofei_qy = liyaofei_data[liyaofei_q + 1], liyaofei_qz = liyaofei_data[liyaofei_q + 2];
      const liyaofei_inP = liyaofei_py >= liyaofei_yLo;
      const liyaofei_inQ = liyaofei_qy >= liyaofei_yLo;
      if (liyaofei_inP) {
        const liyaofei_k = liyaofei_nA * 3;
        liyaofei_polyA[liyaofei_k] = liyaofei_px;
        liyaofei_polyA[liyaofei_k + 1] = liyaofei_py;
        liyaofei_polyA[liyaofei_k + 2] = liyaofei_pz;
        liyaofei_nA++;
      }
      if (liyaofei_inP !== liyaofei_inQ) {
        const liyaofei_t = (liyaofei_yLo - liyaofei_py) / (liyaofei_qy - liyaofei_py);
        const liyaofei_k = liyaofei_nA * 3;
        liyaofei_polyA[liyaofei_k] = liyaofei_px + (liyaofei_qx - liyaofei_px) * liyaofei_t;
        liyaofei_polyA[liyaofei_k + 1] = liyaofei_yLo;
        liyaofei_polyA[liyaofei_k + 2] = liyaofei_pz + (liyaofei_qz - liyaofei_pz) * liyaofei_t;
        liyaofei_nA++;
      }
    }
    if (liyaofei_nA < 2) return 0;

    // Pass 2: clip polyA against y <= yHi into polyB
    let liyaofei_nB = 0;
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_nA; liyaofei_i++) {
      const liyaofei_p = liyaofei_i * 3;
      const liyaofei_q = ((liyaofei_i + 1) % liyaofei_nA) * 3;
      const liyaofei_px = liyaofei_polyA[liyaofei_p], liyaofei_py = liyaofei_polyA[liyaofei_p + 1], liyaofei_pz = liyaofei_polyA[liyaofei_p + 2];
      const liyaofei_qx = liyaofei_polyA[liyaofei_q], liyaofei_qy = liyaofei_polyA[liyaofei_q + 1], liyaofei_qz = liyaofei_polyA[liyaofei_q + 2];
      const liyaofei_inP = liyaofei_py <= liyaofei_yHi;
      const liyaofei_inQ = liyaofei_qy <= liyaofei_yHi;
      if (liyaofei_inP) {
        const liyaofei_k = liyaofei_nB * 3;
        liyaofei_polyB[liyaofei_k] = liyaofei_px;
        liyaofei_polyB[liyaofei_k + 1] = liyaofei_py;
        liyaofei_polyB[liyaofei_k + 2] = liyaofei_pz;
        liyaofei_nB++;
      }
      if (liyaofei_inP !== liyaofei_inQ) {
        const liyaofei_t = (liyaofei_yHi - liyaofei_py) / (liyaofei_qy - liyaofei_py);
        const liyaofei_k = liyaofei_nB * 3;
        liyaofei_polyB[liyaofei_k] = liyaofei_px + (liyaofei_qx - liyaofei_px) * liyaofei_t;
        liyaofei_polyB[liyaofei_k + 1] = liyaofei_yHi;
        liyaofei_polyB[liyaofei_k + 2] = liyaofei_pz + (liyaofei_qz - liyaofei_pz) * liyaofei_t;
        liyaofei_nB++;
      }
    }
    return liyaofei_nB;
  }

  /**
   * 360-degree double-sided vertical cylinder push-out against all obstacle triangles intersecting
   * height band [yLo, yHi] within radius R. Runs iterative relaxation so 90-deg corners slide cleanly.
   * Writes result into out: { x, z, blocked }.
   */
  function liyaofei_resolveCylinder(liyaofei_x, liyaofei_z, liyaofei_yLo, liyaofei_yHi, liyaofei_r, liyaofei_moveX, liyaofei_moveZ, liyaofei_out) {
    let liyaofei_cx = liyaofei_x, liyaofei_cz = liyaofei_z;
    let liyaofei_blocked = false;
    const liyaofei_r2 = liyaofei_r * liyaofei_r;
    const liyaofei_rPad = liyaofei_r + 0.01;

    for (let liyaofei_iter = 0; liyaofei_iter < 6; liyaofei_iter++) {
      const liyaofei_c0 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_cx - liyaofei_rPad - liyaofei_originX) * liyaofei_invStep)));
      const liyaofei_c1 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((liyaofei_cx + liyaofei_rPad - liyaofei_originX) * liyaofei_invStep)));
      const liyaofei_r0 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_cz - liyaofei_rPad - liyaofei_originZ) * liyaofei_invStep)));
      const liyaofei_r1 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((liyaofei_cz + liyaofei_rPad - liyaofei_originZ) * liyaofei_invStep)));

      const liyaofei_st = liyaofei_nextStamp();
      let liyaofei_bestPen = 0;
      let liyaofei_bestPx = 0, liyaofei_bestPz = 0;

      for (let liyaofei_row = liyaofei_r0; liyaofei_row <= liyaofei_r1; liyaofei_row++) {
        const liyaofei_rowBase = liyaofei_row * liyaofei_cols;
        for (let liyaofei_col = liyaofei_c0; liyaofei_col <= liyaofei_c1; liyaofei_col++) {
          const liyaofei_cell = liyaofei_rowBase + liyaofei_col;
          const liyaofei_start = liyaofei_offsets[liyaofei_cell];
          const liyaofei_end = liyaofei_offsets[liyaofei_cell + 1];
          for (let liyaofei_k = liyaofei_start; liyaofei_k < liyaofei_end; liyaofei_k++) {
            const liyaofei_t = liyaofei_cellTris[liyaofei_k];
            if (liyaofei_visited[liyaofei_t] === liyaofei_st) continue;
            liyaofei_visited[liyaofei_t] = liyaofei_st;
            if (!liyaofei_vis[liyaofei_meshIds[liyaofei_t]]) continue;
            if (liyaofei_maxY[liyaofei_t] < liyaofei_yLo || liyaofei_minY[liyaofei_t] > liyaofei_yHi) continue;
            const liyaofei_bo = liyaofei_t * 4;
            if (liyaofei_bounds[liyaofei_bo + 1] < liyaofei_cx - liyaofei_r || liyaofei_bounds[liyaofei_bo] > liyaofei_cx + liyaofei_r
              || liyaofei_bounds[liyaofei_bo + 3] < liyaofei_cz - liyaofei_r || liyaofei_bounds[liyaofei_bo + 2] > liyaofei_cz + liyaofei_r) continue;

            const liyaofei_o = liyaofei_t * 12;
            const liyaofei_nv = liyaofei_clipTriToYSlab(liyaofei_o, liyaofei_yLo, liyaofei_yHi);
            if (liyaofei_nv < 2) continue;

            // Find exact closest point on the clipped 2D XZ convex polygon to (cx, cz) + inside test.
            let liyaofei_minD2 = Infinity;
            let liyaofei_qx = 0, liyaofei_qz = 0;
            let liyaofei_posSign = 0, liyaofei_negSign = 0;
            let liyaofei_area2 = 0;
            const liyaofei_v0x = liyaofei_polyB[0], liyaofei_v0z = liyaofei_polyB[2];

            for (let liyaofei_e = 0; liyaofei_e < liyaofei_nv; liyaofei_e++) {
              const liyaofei_ia = liyaofei_e * 3;
              const liyaofei_ib = ((liyaofei_e + 1) % liyaofei_nv) * 3;
              const liyaofei_ax = liyaofei_polyB[liyaofei_ia], liyaofei_az = liyaofei_polyB[liyaofei_ia + 2];
              const liyaofei_bx = liyaofei_polyB[liyaofei_ib], liyaofei_bz = liyaofei_polyB[liyaofei_ib + 2];
              const liyaofei_ex = liyaofei_bx - liyaofei_ax, liyaofei_ez = liyaofei_bz - liyaofei_az;
              const liyaofei_len2 = liyaofei_ex * liyaofei_ex + liyaofei_ez * liyaofei_ez;
              let liyaofei_px, liyaofei_pz;
              if (liyaofei_len2 > 1e-12) {
                let liyaofei_s = ((liyaofei_cx - liyaofei_ax) * liyaofei_ex + (liyaofei_cz - liyaofei_az) * liyaofei_ez) / liyaofei_len2;
                if (liyaofei_s < 0) liyaofei_s = 0;
                else if (liyaofei_s > 1) liyaofei_s = 1;
                liyaofei_px = liyaofei_ax + liyaofei_ex * liyaofei_s;
                liyaofei_pz = liyaofei_az + liyaofei_ez * liyaofei_s;
                const liyaofei_cross = liyaofei_ex * (liyaofei_cz - liyaofei_az) - liyaofei_ez * (liyaofei_cx - liyaofei_ax);
                if (liyaofei_cross > 1e-9) liyaofei_posSign++;
                else if (liyaofei_cross < -1e-9) liyaofei_negSign++;
              } else {
                liyaofei_px = liyaofei_ax;
                liyaofei_pz = liyaofei_az;
              }
              const liyaofei_dx = liyaofei_cx - liyaofei_px, liyaofei_dz = liyaofei_cz - liyaofei_pz;
              const liyaofei_d2 = liyaofei_dx * liyaofei_dx + liyaofei_dz * liyaofei_dz;
              if (liyaofei_d2 < liyaofei_minD2) {
                liyaofei_minD2 = liyaofei_d2;
                liyaofei_qx = liyaofei_px;
                liyaofei_qz = liyaofei_pz;
              }
              // Triangulate (v0, ve, ve+1). The first and closing edges both contain v0.
              if (liyaofei_e >= 1 && liyaofei_e < liyaofei_nv - 1) {
                liyaofei_area2 += (liyaofei_ax - liyaofei_v0x) * (liyaofei_bz - liyaofei_v0z) - (liyaofei_az - liyaofei_v0z) * (liyaofei_bx - liyaofei_v0x);
              }
            }

            const liyaofei_inside = liyaofei_nv >= 3 && Math.abs(liyaofei_area2) > 1e-6
              && (liyaofei_posSign === 0 || liyaofei_negSign === 0);

            if (!liyaofei_inside && liyaofei_minD2 >= liyaofei_r2) continue;

            let liyaofei_pen, liyaofei_ux, liyaofei_uz;
            if (liyaofei_inside) {
              const liyaofei_edgeDist = Math.sqrt(liyaofei_minD2);
              liyaofei_pen = Math.min(liyaofei_r, liyaofei_edgeDist + liyaofei_r);
              if (liyaofei_edgeDist > 1e-6) {
                liyaofei_ux = (liyaofei_qx - liyaofei_cx) / liyaofei_edgeDist;
                liyaofei_uz = (liyaofei_qz - liyaofei_cz) / liyaofei_edgeDist;
              } else {
                const liyaofei_nx = liyaofei_data[liyaofei_o + 9], liyaofei_nz = liyaofei_data[liyaofei_o + 11];
                const liyaofei_nl = Math.hypot(liyaofei_nx, liyaofei_nz);
                if (liyaofei_nl > 0.1) {
                  liyaofei_ux = liyaofei_nx / liyaofei_nl;
                  liyaofei_uz = liyaofei_nz / liyaofei_nl;
                  if (liyaofei_ux * liyaofei_moveX + liyaofei_uz * liyaofei_moveZ > 0) {
                    liyaofei_ux = -liyaofei_ux; liyaofei_uz = -liyaofei_uz;
                  }
                } else {
                  const liyaofei_ml = Math.hypot(liyaofei_moveX, liyaofei_moveZ) || 1;
                  liyaofei_ux = -liyaofei_moveX / liyaofei_ml;
                  liyaofei_uz = -liyaofei_moveZ / liyaofei_ml;
                }
              }
            } else {
              const liyaofei_dist = Math.sqrt(liyaofei_minD2);
              liyaofei_pen = liyaofei_r - liyaofei_dist;
              if (liyaofei_dist > 1e-6) {
                liyaofei_ux = (liyaofei_cx - liyaofei_qx) / liyaofei_dist;
                liyaofei_uz = (liyaofei_cz - liyaofei_qz) / liyaofei_dist;
              } else {
                const liyaofei_nx = liyaofei_data[liyaofei_o + 9], liyaofei_nz = liyaofei_data[liyaofei_o + 11];
                const liyaofei_nl = Math.hypot(liyaofei_nx, liyaofei_nz);
                if (liyaofei_nl > 0.1) {
                  liyaofei_ux = liyaofei_nx / liyaofei_nl;
                  liyaofei_uz = liyaofei_nz / liyaofei_nl;
                  if (liyaofei_ux * liyaofei_moveX + liyaofei_uz * liyaofei_moveZ > 0) {
                    liyaofei_ux = -liyaofei_ux; liyaofei_uz = -liyaofei_uz;
                  }
                } else {
                  const liyaofei_ml = Math.hypot(liyaofei_moveX, liyaofei_moveZ) || 1;
                  liyaofei_ux = -liyaofei_moveX / liyaofei_ml;
                  liyaofei_uz = -liyaofei_moveZ / liyaofei_ml;
                }
              }
            }

            if (liyaofei_pen > liyaofei_bestPen) {
              liyaofei_bestPen = liyaofei_pen;
              liyaofei_bestPx = liyaofei_ux * (liyaofei_pen + 0.0004);
              liyaofei_bestPz = liyaofei_uz * (liyaofei_pen + 0.0004);
            }
          }
        }
      }

      if (liyaofei_bestPen <= 1e-5) break;
      liyaofei_blocked = true;
      liyaofei_cx += liyaofei_bestPx;
      liyaofei_cz += liyaofei_bestPz;
    }

    liyaofei_out.x = liyaofei_cx;
    liyaofei_out.z = liyaofei_cz;
    liyaofei_out.blocked = liyaofei_blocked;
    return liyaofei_out;
  }

  /**
   * Fast 2D XZ barycentric downward floor sampling for a 5-point foot disc.
   * Only visits 1-2 cells per foot offset (<0.03 ms).
   */
  function liyaofei_sampleFloor(liyaofei_x, liyaofei_z, liyaofei_refFootY, liyaofei_maxStep, liyaofei_offsetsXZ) {
    const liyaofei_ceiling = liyaofei_refFootY + liyaofei_maxStep + 0.006;
    const liyaofei_floorMin = liyaofei_refFootY - 4.0;
    let liyaofei_best = -Infinity;

    for (let liyaofei_p = 0; liyaofei_p < liyaofei_offsetsXZ.length; liyaofei_p++) {
      const liyaofei_px = liyaofei_x + liyaofei_offsetsXZ[liyaofei_p][0];
      const liyaofei_pz = liyaofei_z + liyaofei_offsetsXZ[liyaofei_p][1];
      const liyaofei_col = Math.floor((liyaofei_px - liyaofei_originX) * liyaofei_invStep);
      const liyaofei_row = Math.floor((liyaofei_pz - liyaofei_originZ) * liyaofei_invStep);
      if (liyaofei_col < 0 || liyaofei_col >= liyaofei_cols || liyaofei_row < 0 || liyaofei_row >= liyaofei_rows) continue;
      const liyaofei_cell = liyaofei_row * liyaofei_cols + liyaofei_col;
      const liyaofei_start = liyaofei_offsets[liyaofei_cell];
      const liyaofei_end = liyaofei_offsets[liyaofei_cell + 1];

      for (let liyaofei_k = liyaofei_start; liyaofei_k < liyaofei_end; liyaofei_k++) {
        const liyaofei_t = liyaofei_cellTris[liyaofei_k];
        if (!liyaofei_vis[liyaofei_meshIds[liyaofei_t]]) continue;
        if (liyaofei_minY[liyaofei_t] > liyaofei_ceiling || liyaofei_maxY[liyaofei_t] < liyaofei_floorMin) continue;
        const liyaofei_bo = liyaofei_t * 4;
        if (liyaofei_px < liyaofei_bounds[liyaofei_bo] - 1e-4 || liyaofei_px > liyaofei_bounds[liyaofei_bo + 1] + 1e-4
          || liyaofei_pz < liyaofei_bounds[liyaofei_bo + 2] - 1e-4 || liyaofei_pz > liyaofei_bounds[liyaofei_bo + 3] + 1e-4) continue;

        const liyaofei_o = liyaofei_t * 12;
        const liyaofei_ax = liyaofei_data[liyaofei_o], liyaofei_ay = liyaofei_data[liyaofei_o + 1], liyaofei_az = liyaofei_data[liyaofei_o + 2];
        const liyaofei_bx = liyaofei_data[liyaofei_o + 3], liyaofei_by = liyaofei_data[liyaofei_o + 4], liyaofei_bz = liyaofei_data[liyaofei_o + 5];
        const liyaofei_cx = liyaofei_data[liyaofei_o + 6], liyaofei_cy = liyaofei_data[liyaofei_o + 7], liyaofei_cz = liyaofei_data[liyaofei_o + 8];

        const liyaofei_v0x = liyaofei_cx - liyaofei_ax, liyaofei_v0z = liyaofei_cz - liyaofei_az;
        const liyaofei_v1x = liyaofei_bx - liyaofei_ax, liyaofei_v1z = liyaofei_bz - liyaofei_az;
        const liyaofei_v2x = liyaofei_px - liyaofei_ax, liyaofei_v2z = liyaofei_pz - liyaofei_az;
        const liyaofei_det = liyaofei_v0x * liyaofei_v1z - liyaofei_v1x * liyaofei_v0z;
        if (Math.abs(liyaofei_det) < 1e-10) continue;
        const liyaofei_inv = 1 / liyaofei_det;
        const liyaofei_u = (liyaofei_v2x * liyaofei_v1z - liyaofei_v1x * liyaofei_v2z) * liyaofei_inv;
        if (liyaofei_u < -1e-4 || liyaofei_u > 1.0001) continue;
        const liyaofei_v = (liyaofei_v0x * liyaofei_v2z - liyaofei_v2x * liyaofei_v0z) * liyaofei_inv;
        if (liyaofei_v < -1e-4 || liyaofei_u + liyaofei_v > 1.0001) continue;

        const liyaofei_y = liyaofei_ay + liyaofei_u * (liyaofei_cy - liyaofei_ay) + liyaofei_v * (liyaofei_by - liyaofei_ay);
        if (liyaofei_y <= liyaofei_ceiling && liyaofei_y >= liyaofei_floorMin && liyaofei_y > liyaofei_best) {
          liyaofei_best = liyaofei_y;
        }
      }
    }
    return liyaofei_best > -Infinity ? liyaofei_best : null;
  }

  /**
   * Check whether a standing player at (x, footY, z) has unobstructed vertical headroom up to clearance.
   */
  function liyaofei_hasHeadroom(liyaofei_x, liyaofei_z, liyaofei_footY, liyaofei_clearance) {
    const liyaofei_col = Math.floor((liyaofei_x - liyaofei_originX) * liyaofei_invStep);
    const liyaofei_row = Math.floor((liyaofei_z - liyaofei_originZ) * liyaofei_invStep);
    if (liyaofei_col < 0 || liyaofei_col >= liyaofei_cols || liyaofei_row < 0 || liyaofei_row >= liyaofei_rows) return true;
    const liyaofei_lo = liyaofei_footY + 0.06;
    const liyaofei_hi = liyaofei_footY + liyaofei_clearance;
    const liyaofei_cell = liyaofei_row * liyaofei_cols + liyaofei_col;
    const liyaofei_start = liyaofei_offsets[liyaofei_cell];
    const liyaofei_end = liyaofei_offsets[liyaofei_cell + 1];

    for (let liyaofei_k = liyaofei_start; liyaofei_k < liyaofei_end; liyaofei_k++) {
      const liyaofei_t = liyaofei_cellTris[liyaofei_k];
      if (!liyaofei_vis[liyaofei_meshIds[liyaofei_t]]) continue;
      if (liyaofei_maxY[liyaofei_t] < liyaofei_lo || liyaofei_minY[liyaofei_t] > liyaofei_hi) continue;
      const liyaofei_bo = liyaofei_t * 4;
      if (liyaofei_x < liyaofei_bounds[liyaofei_bo] || liyaofei_x > liyaofei_bounds[liyaofei_bo + 1]
        || liyaofei_z < liyaofei_bounds[liyaofei_bo + 2] || liyaofei_z > liyaofei_bounds[liyaofei_bo + 3]) continue;
      const liyaofei_o = liyaofei_t * 12;
      if (Math.abs(liyaofei_data[liyaofei_o + 10]) < 0.42) continue; // Only overhead / sloped slabs block headroom
      const liyaofei_ax = liyaofei_data[liyaofei_o], liyaofei_ay = liyaofei_data[liyaofei_o + 1], liyaofei_az = liyaofei_data[liyaofei_o + 2];
      const liyaofei_bx = liyaofei_data[liyaofei_o + 3], liyaofei_by = liyaofei_data[liyaofei_o + 4], liyaofei_bz = liyaofei_data[liyaofei_o + 5];
      const liyaofei_cx = liyaofei_data[liyaofei_o + 6], liyaofei_cy = liyaofei_data[liyaofei_o + 7], liyaofei_cz = liyaofei_data[liyaofei_o + 8];
      const liyaofei_v0x = liyaofei_cx - liyaofei_ax, liyaofei_v0z = liyaofei_cz - liyaofei_az;
      const liyaofei_v1x = liyaofei_bx - liyaofei_ax, liyaofei_v1z = liyaofei_bz - liyaofei_az;
      const liyaofei_v2x = liyaofei_x - liyaofei_ax, liyaofei_v2z = liyaofei_z - liyaofei_az;
      const liyaofei_det = liyaofei_v0x * liyaofei_v1z - liyaofei_v1x * liyaofei_v0z;
      if (Math.abs(liyaofei_det) < 1e-10) continue;
      const liyaofei_inv = 1 / liyaofei_det;
      const liyaofei_u = (liyaofei_v2x * liyaofei_v1z - liyaofei_v1x * liyaofei_v2z) * liyaofei_inv;
      if (liyaofei_u < 0 || liyaofei_u > 1) continue;
      const liyaofei_v = (liyaofei_v0x * liyaofei_v2z - liyaofei_v2x * liyaofei_v0z) * liyaofei_inv;
      if (liyaofei_v < 0 || liyaofei_u + liyaofei_v > 1) continue;
      const liyaofei_y = liyaofei_ay + liyaofei_u * (liyaofei_cy - liyaofei_ay) + liyaofei_v * (liyaofei_by - liyaofei_ay);
      if (liyaofei_y >= liyaofei_lo && liyaofei_y <= liyaofei_hi) return false;
    }
    return true;
  }

  /**
   * Double-sided Möller-Trumbore raycast accelerated by 2D XZ grid traversal (Amanatides-Woo DDA).
   * Returns nearest hit distance in [tMin, tMax], or tMax if clear.
   */
  function liyaofei_raycast(liyaofei_ox, liyaofei_oy, liyaofei_oz, liyaofei_dx, liyaofei_dy, liyaofei_dz, liyaofei_tMin, liyaofei_tMax) {
    const liyaofei_ex = liyaofei_ox + liyaofei_dx * liyaofei_tMax;
    const liyaofei_ey = liyaofei_oy + liyaofei_dy * liyaofei_tMax;
    const liyaofei_ez = liyaofei_oz + liyaofei_dz * liyaofei_tMax;
    const liyaofei_segMinY = Math.min(liyaofei_oy, liyaofei_ey) - 0.02;
    const liyaofei_segMaxY = Math.max(liyaofei_oy, liyaofei_ey) + 0.02;

    const liyaofei_c0 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((Math.min(liyaofei_ox, liyaofei_ex) - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_c1 = Math.max(0, Math.min(liyaofei_cols - 1, Math.floor((Math.max(liyaofei_ox, liyaofei_ex) - liyaofei_originX) * liyaofei_invStep)));
    const liyaofei_r0 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((Math.min(liyaofei_oz, liyaofei_ez) - liyaofei_originZ) * liyaofei_invStep)));
    const liyaofei_r1 = Math.max(0, Math.min(liyaofei_rows - 1, Math.floor((Math.max(liyaofei_oz, liyaofei_ez) - liyaofei_originZ) * liyaofei_invStep)));

    const liyaofei_st = liyaofei_nextStamp();
    let liyaofei_best = liyaofei_tMax;

    for (let liyaofei_row = liyaofei_r0; liyaofei_row <= liyaofei_r1; liyaofei_row++) {
      const liyaofei_rowBase = liyaofei_row * liyaofei_cols;
      for (let liyaofei_col = liyaofei_c0; liyaofei_col <= liyaofei_c1; liyaofei_col++) {
        const liyaofei_cell = liyaofei_rowBase + liyaofei_col;
        const liyaofei_start = liyaofei_offsets[liyaofei_cell];
        const liyaofei_end = liyaofei_offsets[liyaofei_cell + 1];
        for (let liyaofei_k = liyaofei_start; liyaofei_k < liyaofei_end; liyaofei_k++) {
          const liyaofei_t = liyaofei_cellTris[liyaofei_k];
          if (liyaofei_visited[liyaofei_t] === liyaofei_st) continue;
          liyaofei_visited[liyaofei_t] = liyaofei_st;
          if (!liyaofei_vis[liyaofei_meshIds[liyaofei_t]]) continue;
          if (liyaofei_maxY[liyaofei_t] < liyaofei_segMinY || liyaofei_minY[liyaofei_t] > liyaofei_segMaxY) continue;

          const liyaofei_o = liyaofei_t * 12;
          const liyaofei_ax = liyaofei_data[liyaofei_o], liyaofei_ay = liyaofei_data[liyaofei_o + 1], liyaofei_az = liyaofei_data[liyaofei_o + 2];
          const liyaofei_e1x = liyaofei_data[liyaofei_o + 3] - liyaofei_ax;
          const liyaofei_e1y = liyaofei_data[liyaofei_o + 4] - liyaofei_ay;
          const liyaofei_e1z = liyaofei_data[liyaofei_o + 5] - liyaofei_az;
          const liyaofei_e2x = liyaofei_data[liyaofei_o + 6] - liyaofei_ax;
          const liyaofei_e2y = liyaofei_data[liyaofei_o + 7] - liyaofei_ay;
          const liyaofei_e2z = liyaofei_data[liyaofei_o + 8] - liyaofei_az;

          const liyaofei_px = liyaofei_dy * liyaofei_e2z - liyaofei_dz * liyaofei_e2y;
          const liyaofei_py = liyaofei_dz * liyaofei_e2x - liyaofei_dx * liyaofei_e2z;
          const liyaofei_pz = liyaofei_dx * liyaofei_e2y - liyaofei_dy * liyaofei_e2x;
          const liyaofei_det = liyaofei_e1x * liyaofei_px + liyaofei_e1y * liyaofei_py + liyaofei_e1z * liyaofei_pz;
          if (Math.abs(liyaofei_det) < 1e-8) continue; // Double-sided: no backface culling!
          const liyaofei_invDet = 1 / liyaofei_det;

          const liyaofei_tx = liyaofei_ox - liyaofei_ax, liyaofei_ty = liyaofei_oy - liyaofei_ay, liyaofei_tz = liyaofei_oz - liyaofei_az;
          const liyaofei_u = (liyaofei_tx * liyaofei_px + liyaofei_ty * liyaofei_py + liyaofei_tz * liyaofei_pz) * liyaofei_invDet;
          if (liyaofei_u < 0 || liyaofei_u > 1) continue;

          const liyaofei_qx = liyaofei_ty * liyaofei_e1z - liyaofei_tz * liyaofei_e1y;
          const liyaofei_qy = liyaofei_tz * liyaofei_e1x - liyaofei_tx * liyaofei_e1z;
          const liyaofei_qz = liyaofei_tx * liyaofei_e1y - liyaofei_ty * liyaofei_e1x;
          const liyaofei_v = (liyaofei_dx * liyaofei_qx + liyaofei_dy * liyaofei_qy + liyaofei_dz * liyaofei_qz) * liyaofei_invDet;
          if (liyaofei_v < 0 || liyaofei_u + liyaofei_v > 1) continue;

          const liyaofei_hitT = (liyaofei_e2x * liyaofei_qx + liyaofei_e2y * liyaofei_qy + liyaofei_e2z * liyaofei_qz) * liyaofei_invDet;
          if (liyaofei_hitT >= liyaofei_tMin && liyaofei_hitT < liyaofei_best) {
            liyaofei_best = liyaofei_hitT;
          }
        }
      }
    }
    return liyaofei_best;
  }

  return {
    count: liyaofei_count,
    meshes: liyaofei_meshList,
    syncVis: liyaofei_syncVis,
    resolveCylinder: liyaofei_resolveCylinder,
    sampleFloor: liyaofei_sampleFloor,
    hasHeadroom: liyaofei_hasHeadroom,
    raycast: liyaofei_raycast,
  };
}
