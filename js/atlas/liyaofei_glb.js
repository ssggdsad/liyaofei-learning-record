// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05 修改
import * as liyaofei_T from '../../assets/vendor/three/three.module.min.js';

export function liyaofei_releaseModel(liyaofei_root) {
  const liyaofei_geometries = new Set(), liyaofei_materials = new Set(), liyaofei_maps = new Set();
  liyaofei_root.traverse(liyaofei_node => {
    if (liyaofei_node.geometry) liyaofei_geometries.add(liyaofei_node.geometry);
    for (const liyaofei_material of [].concat(liyaofei_node.material || [])) liyaofei_materials.add(liyaofei_material);
  });
  for (const liyaofei_mat of liyaofei_materials) {
    for (const liyaofei_value of Object.values(liyaofei_mat)) if (liyaofei_value?.isTexture) liyaofei_maps.add(liyaofei_value);
    liyaofei_mat.dispose();
  }
  for (const liyaofei_map of liyaofei_maps) { liyaofei_map.source?.data?.close?.(); liyaofei_map.dispose(); }
  for (const liyaofei_geo of liyaofei_geometries) liyaofei_geo.dispose();
  liyaofei_root.removeFromParent();
}

// The map uses absolute campus world coordinates, Y up and yaw in degrees.
export function liyaofei_placeModel(liyaofei_root, liyaofei_config) {
  const liyaofei_number = (liyaofei_value, liyaofei_fallback) => liyaofei_value != null && Number.isFinite(Number(liyaofei_value)) ? Number(liyaofei_value) : liyaofei_fallback;
  liyaofei_root.position.set(...['x','y','z'].map(liyaofei_key => liyaofei_number(liyaofei_config[liyaofei_key], 0)));
  liyaofei_root.rotation.y = liyaofei_T.MathUtils.degToRad(liyaofei_number(liyaofei_config.yaw, 0));
  const liyaofei_scale = liyaofei_number(liyaofei_config.scale, 1);
  liyaofei_root.scale.setScalar(liyaofei_scale > 0 ? liyaofei_scale : 1);
  liyaofei_root.updateMatrixWorld(true);
}

async function liyaofei_readModel(liyaofei_response, liyaofei_progress) {
  const liyaofei_length = Number(liyaofei_response.headers.get('content-length'));
  if (!liyaofei_progress || !liyaofei_response.body?.getReader || !Number.isSafeInteger(liyaofei_length)
      || liyaofei_length <= 0 || liyaofei_length > 32 * 1024 * 1024 || liyaofei_response.headers.has('content-encoding')) {
    return liyaofei_response.arrayBuffer();
  }
  const liyaofei_bytes = new Uint8Array(liyaofei_length);
  const liyaofei_reader = liyaofei_response.body.getReader();
  let liyaofei_received = 0, liyaofei_percent = -1;
  try {
    while (true) {
      const {done:liyaofei_done, value:liyaofei_chunk} = await liyaofei_reader.read();
      if (liyaofei_done) break;
      if (liyaofei_received + liyaofei_chunk.length > liyaofei_length) {
        await liyaofei_reader.cancel();
        throw Error('模型长度不一致。');
      }
      liyaofei_bytes.set(liyaofei_chunk, liyaofei_received);
      liyaofei_received += liyaofei_chunk.length;
      const liyaofei_next = Math.floor(liyaofei_received / liyaofei_length * 10) * 10;
      if (liyaofei_next !== liyaofei_percent) {
        liyaofei_percent = liyaofei_next;
        liyaofei_progress(liyaofei_percent);
      }
    }
  } finally { liyaofei_reader.releaseLock(); }
  if (liyaofei_received !== liyaofei_length) throw Error('模型下载不完整。');
  return liyaofei_bytes.buffer;
}

export async function liyaofei_loadGlb(liyaofei_config, liyaofei_signal, liyaofei_progress) {
  if(typeof liyaofei_config?.url!=='string' || !liyaofei_config.url.trim()) throw Error('模型地址为空。');
  const liyaofei_url = new URL(liyaofei_config.url, location.href);
  if (liyaofei_url.origin !== location.origin || !['http:','https:'].includes(liyaofei_url.protocol) || liyaofei_url.username || liyaofei_url.password) throw Error('模型地址必须是本站公开模型。');
  const liyaofei_response = await fetch(liyaofei_url, {signal:liyaofei_signal, redirect:'error', credentials:'omit'});
  if (!liyaofei_response.ok) throw Error('模型文件读取失败（HTTP ' + liyaofei_response.status + '）。');
  const liyaofei_bytes = await liyaofei_readModel(liyaofei_response, liyaofei_progress);
  if (liyaofei_signal?.aborted) liyaofei_signal.throwIfAborted();
  const liyaofei_header = new DataView(liyaofei_bytes);
  if (liyaofei_bytes.byteLength < 20 || liyaofei_header.getUint32(0,true) !== 0x46546c67 || liyaofei_header.getUint32(4,true) !== 2 || liyaofei_header.getUint32(8,true) !== liyaofei_bytes.byteLength || liyaofei_header.getUint32(16,true) !== 0x4e4f534a) throw Error('文件不是完整的 GLB 2.0 模型。');
  const liyaofei_json = JSON.parse(new TextDecoder().decode(new Uint8Array(liyaofei_bytes,20,liyaofei_header.getUint32(12,true))));
  for (const liyaofei_resource of [...(liyaofei_json.buffers || []), ...(liyaofei_json.images || [])]) {
    if (liyaofei_resource.uri && !liyaofei_resource.uri.startsWith('data:')) throw Error('请将贴图和几何数据一并嵌入 GLB。');
  }
  const {GLTFLoader:liyaofei_Loader} = await import('./vendor/loaders/GLTFLoader.js');
  const liyaofei_manager = new liyaofei_T.LoadingManager();
  liyaofei_manager.setURLModifier(liyaofei_path => {
    if (/^(blob:|data:)/i.test(liyaofei_path)) return liyaofei_path;
    throw Error('此模型引用了外部资源。');
  });
  const liyaofei_asset = await new liyaofei_Loader(liyaofei_manager).parseAsync(liyaofei_bytes, '');
  const liyaofei_root = new liyaofei_T.Group();
  liyaofei_root.add(liyaofei_asset.scene);
  if (liyaofei_signal?.aborted) { liyaofei_releaseModel(liyaofei_root); liyaofei_signal.throwIfAborted(); }
  const liyaofei_map = liyaofei_config.mappings || {}, liyaofei_meshes = [];
  liyaofei_asset.scene.traverse(liyaofei_node => {
    if (!liyaofei_node.isMesh) return;
    // GLTFLoader sanitizes Object3D.name and uniquifies duplicates. The node index preserves the uploaded name, even on ancestor groups.
    for (let liyaofei_parent = liyaofei_node; liyaofei_parent; liyaofei_parent = liyaofei_parent.parent) {
      const liyaofei_index = liyaofei_asset.parser.associations.get(liyaofei_parent)?.nodes;
      const liyaofei_name = liyaofei_json.nodes?.[liyaofei_index]?.name;
      if (liyaofei_name && Object.hasOwn(liyaofei_map,liyaofei_name) && liyaofei_map[liyaofei_name] != null) {
        liyaofei_node.userData.liyaofei_areaId = String(liyaofei_map[liyaofei_name]); break;
      }
    }
    liyaofei_meshes.push(liyaofei_node);
  });
  if (!liyaofei_meshes.length || new liyaofei_T.Box3().setFromObject(liyaofei_root).isEmpty()) {
    liyaofei_releaseModel(liyaofei_root); throw Error('这个模型没有可显示的几何体。');
  }
  return {root:liyaofei_root, meshes:liyaofei_meshes};
}
