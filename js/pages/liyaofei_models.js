// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_call, liyaofei_siteMode, liyaofei_token, liyaofei_signInUrl } from '../server.js';
import { liyaofei_initMotion } from '../liyaofei_motion.js';
liyaofei_initMotion();

const liyaofei_el = liyaofei_id => document.getElementById('liyaofei_' + liyaofei_id);
const liyaofei_maxBytes = 8 * 1024 * 1024;
const liyaofei_axes = ['x', 'y', 'z', 'scale', 'yaw'];
const liyaofei_state = { venue: '', areas: [], workspace: null, model: null, busy: false, dirty: false };
const liyaofei_root = () => 'admin/venues/' + encodeURIComponent(liyaofei_state.venue) + '/models';
const liyaofei_private = (liyaofei_path, liyaofei_options = {}) => liyaofei_call(liyaofei_path, { ...liyaofei_options, privateRoute: true });
const liyaofei_editor = liyaofei_el('editor');
const liyaofei_upload = liyaofei_el('upload');

function liyaofei_note(liyaofei_value = '') {
  liyaofei_el('notice').textContent = liyaofei_value;
  liyaofei_el('error').hidden = true;
}
function liyaofei_error(liyaofei_message) {
  liyaofei_el('error').textContent = liyaofei_message;
  liyaofei_el('error').hidden = false;
}
function liyaofei_gate(liyaofei_message, liyaofei_href = 'venues.html', liyaofei_link = '查看场馆列表') {
  liyaofei_el('work').hidden = true;
  liyaofei_note(liyaofei_message);
  const liyaofei_anchor = document.createElement('a');
  liyaofei_anchor.href = liyaofei_href;
  liyaofei_anchor.textContent = liyaofei_link;
  liyaofei_el('access').replaceChildren(liyaofei_anchor);
  liyaofei_el('access').hidden = false;
}
function liyaofei_report(liyaofei_e) {
  if (liyaofei_e.status === 401) return location.replace(liyaofei_signInUrl());
  if (liyaofei_e.status === 403) return liyaofei_gate('仅管理员可访问', liyaofei_signInUrl(), '管理员登录');
  liyaofei_error(liyaofei_e.status === 413 ? '单个模型最多 8 MiB，请精简文件后重新选择。' : (liyaofei_e.message || '请求失败，请重新载入。'));
}
function liyaofei_button(liyaofei_caption, liyaofei_handler) {
  const liyaofei_b = document.createElement('button');
  liyaofei_b.type = 'button';
  liyaofei_b.textContent = liyaofei_caption;
  liyaofei_b.addEventListener('click', liyaofei_handler);
  return liyaofei_b;
}
function liyaofei_sync() {
  const { busy: liyaofei_busy, workspace: liyaofei_w, model: liyaofei_m } = liyaofei_state;
  liyaofei_el('venue').disabled = liyaofei_busy;
  liyaofei_el('reload').disabled = liyaofei_busy;
  liyaofei_upload.querySelector('fieldset').disabled = liyaofei_busy || Boolean(liyaofei_w?.draft);
  liyaofei_editor.querySelectorAll('fieldset').forEach(liyaofei_f => { liyaofei_f.disabled = liyaofei_busy; });
  liyaofei_el('files').querySelectorAll('button').forEach(liyaofei_b => { liyaofei_b.disabled = liyaofei_busy; });
  for (const liyaofei_id of ['publish', 'save', 'remove']) liyaofei_el(liyaofei_id).disabled = liyaofei_busy;
  liyaofei_el('add').disabled = !liyaofei_m || !liyaofei_state.areas.length ||
    liyaofei_el('bindings').childElementCount >= Math.min(256, liyaofei_m.nodes.length);
}
async function liyaofei_run(liyaofei_work) {
  if (liyaofei_state.busy) return;
  liyaofei_state.busy = true;
  liyaofei_sync();
  liyaofei_el('error').hidden = true;
  try { await liyaofei_work(); }
  catch (liyaofei_e) { liyaofei_report(liyaofei_e); }
  finally { liyaofei_state.busy = false; liyaofei_sync(); }
}
const liyaofei_leave = () => !liyaofei_state.dirty || window.confirm('放弃尚未保存的配置？');
const liyaofei_mark = () => { liyaofei_state.dirty = true; };

function liyaofei_select(liyaofei_caption, liyaofei_items, liyaofei_wanted) {
  const liyaofei_label = document.createElement('label');
  liyaofei_label.append(liyaofei_caption);
  const liyaofei_select = document.createElement('select');
  liyaofei_select.required = true;
  liyaofei_select.add(new Option('请选择', ''));
  for (const [liyaofei_value, liyaofei_name] of liyaofei_items) liyaofei_select.add(new Option(liyaofei_name, liyaofei_value));
  liyaofei_select.value = liyaofei_wanted || '';
  if (liyaofei_wanted && !liyaofei_select.value) liyaofei_select.options[0].text = '已移除，请重新选择';
  liyaofei_label.append(liyaofei_select);
  return liyaofei_label;
}
function liyaofei_binding(liyaofei_node = '', liyaofei_area = '') {
  const liyaofei_row = document.createElement('div');
  liyaofei_row.className = 'liyaofei_binding';
  liyaofei_row.append(
    liyaofei_select('模型节点', liyaofei_state.model.nodes.map(liyaofei_name => [liyaofei_name, liyaofei_name]), liyaofei_node),
    liyaofei_select('业务区域', liyaofei_state.areas.map(liyaofei_a => [liyaofei_a.id, liyaofei_a.name]), liyaofei_area),
    liyaofei_button('移除', () => { liyaofei_row.remove(); liyaofei_mark(); liyaofei_sync(); })
  );
  liyaofei_el('bindings').append(liyaofei_row);
}
function liyaofei_render(liyaofei_workspace, liyaofei_focus) {
  liyaofei_state.workspace = liyaofei_workspace;
  const liyaofei_m = [liyaofei_workspace.draft, liyaofei_workspace.published].find(liyaofei_x => liyaofei_x && liyaofei_x.id === liyaofei_focus)
    || liyaofei_workspace.draft || liyaofei_workspace.published;
  liyaofei_state.model = liyaofei_m;
  liyaofei_state.dirty = false;
  const liyaofei_files = liyaofei_el('files');
  liyaofei_files.replaceChildren();
  for (const [liyaofei_entry, liyaofei_status] of [[liyaofei_workspace.published, '已发布'], [liyaofei_workspace.draft, '草稿']]) {
    if (!liyaofei_entry) continue;
    const liyaofei_li = document.createElement('li');
    const liyaofei_size = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 }).format(liyaofei_entry.byteSize / 1024);
    const liyaofei_b = liyaofei_button(`${liyaofei_status} · ${liyaofei_entry.label}（${liyaofei_size} KiB）`, () => {
      if (liyaofei_entry.id !== liyaofei_state.model?.id && liyaofei_leave()) liyaofei_render(liyaofei_workspace, liyaofei_entry.id);
    });
    liyaofei_b.setAttribute('aria-pressed', String(liyaofei_m?.id === liyaofei_entry.id));
    liyaofei_li.append(liyaofei_b);
    liyaofei_files.append(liyaofei_li);
  }
  if (!liyaofei_m) {
    const liyaofei_li = document.createElement('li');
    liyaofei_li.textContent = liyaofei_workspace.pending ? '待上传 · ' + liyaofei_workspace.pending.label : '此场馆暂无上传模型。';
    liyaofei_files.append(liyaofei_li);
  }
  const liyaofei_draft = liyaofei_m?.state === 'DRAFT';
  liyaofei_editor.hidden = !liyaofei_m;
  liyaofei_el('editor_note').textContent = liyaofei_m ?
    (liyaofei_draft ? '正在编辑草稿。发布后，访客才能在地图中查看。' : '正在编辑已发布模型。发布修改后，地图会使用新配置。') :
    '上传模型即可设置位置和可点选区域。访客仍可使用场馆列表和预约。';
  liyaofei_el('bindings').replaceChildren();
  if (liyaofei_m) {
    for (const liyaofei_axis of liyaofei_axes) liyaofei_editor.elements.namedItem(liyaofei_axis).value = liyaofei_m[liyaofei_axis];
    for (const [liyaofei_node, liyaofei_area] of Object.entries(liyaofei_m.mappings)) liyaofei_binding(liyaofei_node, liyaofei_area);
    liyaofei_el('mapnote').textContent = !liyaofei_m.nodes.length ? '没有可绑定的命名节点。可直接发布，或为模型节点取唯一名称后重新导出。' :
      !liyaofei_state.areas.length ? '本场馆暂无业务区域，可先发布外观模型。' : '只需关联可点选的区域。其余节点可保留为空。';
    liyaofei_el('add').hidden = !liyaofei_m.nodes.length || !liyaofei_state.areas.length;
    liyaofei_el('publish').textContent = liyaofei_draft ? '发布模型' : '发布修改';
    liyaofei_el('save').hidden = !liyaofei_draft;
    liyaofei_el('remove').textContent = liyaofei_draft ? '放弃草稿' : '下架模型';
  }
  liyaofei_sync();
}
async function liyaofei_loadVenue(liyaofei_id) {
  await liyaofei_run(async () => {
    liyaofei_note('正在读取场馆模型和业务区域…');
    liyaofei_state.venue = liyaofei_id;
    liyaofei_state.workspace = liyaofei_state.model = null;
    liyaofei_state.dirty = false;
    liyaofei_el('panels').hidden = true;
    liyaofei_upload.reset();
    const [liyaofei_workspace, liyaofei_areas] = await Promise.all([
      liyaofei_private(liyaofei_root()), liyaofei_call('venues/' + encodeURIComponent(liyaofei_id) + '/areas')
    ]);
    liyaofei_state.areas = liyaofei_areas;
    liyaofei_render(liyaofei_workspace);
    liyaofei_el('venue_link').href = 'venue-detail.html?' + new URLSearchParams({ id: liyaofei_id });
    liyaofei_el('panels').hidden = false;
    liyaofei_note(liyaofei_workspace.published ? '地图正在使用此场馆的已发布模型。' : '此场馆暂未发布自定义模型。');
  });
}
function liyaofei_edit(liyaofei_publish) {
  const liyaofei_mappings = Object.create(null);
  for (const liyaofei_row of liyaofei_el('bindings').children) {
    const [liyaofei_node, liyaofei_area] = liyaofei_row.querySelectorAll('select');
    if (!liyaofei_node.value || !liyaofei_area.value) throw Error('请为每条映射选择节点和区域，或移除该行。');
    if (Object.hasOwn(liyaofei_mappings, liyaofei_node.value)) throw Error('同一个模型节点只能关联一个业务区域。');
    liyaofei_mappings[liyaofei_node.value] = liyaofei_area.value;
  }
  const liyaofei_live = liyaofei_state.workspace.published;
  return {
    ...Object.fromEntries(liyaofei_axes.map(liyaofei_k => [liyaofei_k, liyaofei_editor.elements.namedItem(liyaofei_k).valueAsNumber])),
    mappings: liyaofei_mappings, revision: liyaofei_state.model.revision, publish: liyaofei_publish,
    expectedPublished: liyaofei_live ? `${liyaofei_live.id}:${liyaofei_live.revision}` : null
  };
}
liyaofei_el('venue').addEventListener('change', liyaofei_event => {
  if (liyaofei_leave()) liyaofei_loadVenue(liyaofei_event.target.value);
  else liyaofei_event.target.value = liyaofei_state.venue;
});
liyaofei_el('reload').addEventListener('click', () => { if (liyaofei_leave()) liyaofei_loadVenue(liyaofei_state.venue); });
liyaofei_el('add').addEventListener('click', () => { liyaofei_binding(); liyaofei_mark(); liyaofei_sync(); });
liyaofei_editor.addEventListener('input', liyaofei_mark);
liyaofei_upload.addEventListener('submit', liyaofei_event => {
  liyaofei_event.preventDefault();
  liyaofei_run(async () => {
    const liyaofei_file = liyaofei_el('file').files[0];
    if (!liyaofei_file || !/\.glb$/i.test(liyaofei_file.name)) throw Error('请选择 .glb 文件。');
    if (!liyaofei_file.size || liyaofei_file.size > liyaofei_maxBytes) throw Error('请选择非空且不超过 8 MiB 的模型。');
    if (!liyaofei_leave()) return;
    const liyaofei_body = new FormData();
    liyaofei_body.append('file', liyaofei_file);
    const liyaofei_w = await liyaofei_private(liyaofei_root(), { method: 'POST', body: liyaofei_body });
    liyaofei_upload.reset();
    liyaofei_render(liyaofei_w, liyaofei_w.draft.id);
    liyaofei_note('草稿已上传，可设置地图位置和区域。');
  });
});
liyaofei_editor.addEventListener('submit', liyaofei_event => {
  liyaofei_event.preventDefault();
  const liyaofei_publish = liyaofei_event.submitter?.value === 'publish';
  liyaofei_run(async () => {
    const liyaofei_id = liyaofei_state.model.id;
    const liyaofei_body = liyaofei_edit(liyaofei_publish);
    const liyaofei_w = await liyaofei_private(liyaofei_root() + '/' + encodeURIComponent(liyaofei_id), { method: 'PUT', body: liyaofei_body });
    liyaofei_render(liyaofei_w, liyaofei_id);
    liyaofei_note(liyaofei_publish ? '模型和配置已发布。' : '草稿配置已保存。');
  });
});
liyaofei_el('remove').addEventListener('click', () => {
  const liyaofei_m = liyaofei_state.model;
  const liyaofei_draft = liyaofei_m.state === 'DRAFT';
  if (!window.confirm(liyaofei_draft ? '放弃这个草稿及其文件？' : '从地图下架这个模型并移除文件？预约仍可使用。')) return;
  liyaofei_run(async () => {
    const liyaofei_path = `${liyaofei_root()}/${encodeURIComponent(liyaofei_m.id)}?revision=${liyaofei_m.revision}`;
    liyaofei_render(await liyaofei_private(liyaofei_path, { method: 'DELETE' }));
    liyaofei_note(liyaofei_draft ? '草稿已放弃。' : '模型已下架。');
  });
});
async function liyaofei_start() {
  try {
    if (!await liyaofei_siteMode()) return liyaofei_gate('请在项目全栈服务中打开模型管理。');
    if (!liyaofei_token()) return location.replace(liyaofei_signInUrl());
    const liyaofei_user = await liyaofei_private('me');
    if (liyaofei_user.role !== 'ADMIN') return liyaofei_gate('仅管理员可访问', liyaofei_signInUrl(), '管理员登录');
    const liyaofei_venues = await liyaofei_call('venues');
    if (!liyaofei_venues.length) return liyaofei_gate('请先在管理后台建立场馆。', 'admin.html', '返回管理后台');
    const liyaofei_picker = liyaofei_el('venue');
    for (const liyaofei_v of liyaofei_venues) liyaofei_picker.add(new Option(liyaofei_v.name, liyaofei_v.id));
    const liyaofei_requested = new URLSearchParams(location.search).get('venueId');
    if (liyaofei_venues.some(liyaofei_v => liyaofei_v.id === liyaofei_requested)) liyaofei_picker.value = liyaofei_requested;
    liyaofei_el('work').hidden = false;
    await liyaofei_loadVenue(liyaofei_picker.value);
  } catch (liyaofei_e) { liyaofei_note('模型管理暂时不可用。'); liyaofei_report(liyaofei_e); }
}
liyaofei_start();
