// router.js —— 极简 hash 路由，view 需实现 mount(container, params) / unmount()
// 支持路由：
//   #/map                              主地图
//   #/lesson/:chapterId                 教学页
//   #/quiz/:chapterId                   闯关页
//   #/result/:chapterId?c=&t=           结算页
//   #/stickers                          贴纸册
//   #/dino                              小恐龙
//   #/phoneme-chart                     音标大全
//   #/parent                            家长后台

const routes = new Map();
let currentView = null;
let currentContainer = null;

/** 注册路由：pattern 支持 :id 占位；handler = view 模块（含 mount/unmount） */
export function register(pattern, viewModule) {
  routes.set(pattern, viewModule);
}

export function start(container) {
  currentContainer = container;
  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("visibilitychange", () => {
    // 切后台回来时给 audio 层机会重置（audio.js 会监听自身）
  });
  if (!location.hash) location.hash = "#/map";
  else handleRoute();
}

/** 解析当前 hash → 路由 */
function handleRoute() {
  const hash = location.hash || "#/map";
  const [pathPart, queryPart] = hash.slice(1).split("?");
  const segs = pathPart.split("/").filter(Boolean);
  const query = parseQuery(queryPart);

  for (const [pattern, view] of routes) {
    const patSegs = pattern.slice(1).split("/").filter(Boolean);
    if (patSegs.length !== segs.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < patSegs.length; i++) {
      if (patSegs[i].startsWith(":")) {
        params[patSegs[i].slice(1)] = decodeURIComponent(segs[i]);
      } else if (patSegs[i] !== segs[i]) {
        match = false; break;
      }
    }
    if (match) {
      mountView(view, { ...params, ...query });
      return;
    }
  }
  // 无匹配 → 兜底
  currentContainer.innerHTML = `<p style="padding:40px;text-align:center;color:#8896A6">页面不存在，<a href="#/map" style="color:#5DAEDE">回到地图</a></p>`;
}

function parseQuery(str) {
  const q = {};
  if (!str) return q;
  for (const kv of str.split("&")) {
    const [k, v] = kv.split("=");
    if (k) q[decodeURIComponent(k)] = v == null ? true : decodeURIComponent(v);
  }
  return q;
}

async function mountView(view, params) {
  if (currentView && typeof currentView.unmount === "function") {
    try { currentView.unmount(); } catch (e) { console.warn("unmount error", e); }
  }
  currentContainer.innerHTML = "";
  currentView = view;
  try {
    await view.mount(currentContainer, params);
  } catch (e) {
    console.error("mount error", e);
    currentContainer.innerHTML = `<p style="padding:40px;text-align:center;color:#E74C3C">加载失败：${e.message}</p>`;
  }
}

/** 手动跳转 */
export function go(hash) {
  location.hash = hash;
}
