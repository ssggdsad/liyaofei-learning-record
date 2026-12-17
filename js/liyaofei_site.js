// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-16 | 大模型：DeepSeek V4.1 Flash
// 以会话为粒度记录本标签页已在站内浏览：访问业务页或带参数/锚点的首页后，
// 返回普通首页不再重复弹出开场封面。只写入会话标记，不记录任何登录信息。
(function () {
  try {
    var liyaofei_mainPath = /\/(index\.html)?$/.test(location.pathname);
    if (!liyaofei_mainPath || location.search || location.hash) {
      sessionStorage.setItem('liyaofei_site_visited_v8', '1');
    }
  } catch (liyaofei_err) { /* 存储被禁用时保持原会话语义 */ }
})();
