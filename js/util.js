// util.js —— 通用工具：DOM 助手、随机、时间
// 遵循规划：每文件 ≤ 200 行、纯原生、单一职责

/** 快捷 querySelector */
export const $  = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** 创建元素 (tag, props?, children?) */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class")      node.className = v;
    else if (k === "style") Object.assign(node.style, v);
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (k === "html")  node.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v, { passive: false });
    }
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  const arr = Array.isArray(children) ? children : [children];
  for (const c of arr) {
    if (c == null || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

/** Fisher–Yates 洗牌，返回新数组 */
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 从数组中随机抽 n 个不重复 */
export function pickN(arr, n) {
  return shuffle(arr).slice(0, Math.min(n, arr.length));
}

/** 从数组中随机抽 n 个不重复且不与 exclude 相同 */
export function pickNExcept(arr, n, exclude) {
  const pool = arr.filter(x => !exclude.includes(x));
  return pickN(pool, n);
}

/** 随机整数 [min, max] */
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** 短暂震动（若支持） */
export function vibrate(pattern) {
  try { navigator.vibrate && navigator.vibrate(pattern); } catch (_) {}
}

/** 显示 toast，2 秒自动消失 */
let toastTimer = null;
export function toast(msg, ms = 1800) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

/** 时间戳（毫秒） */
export const now = () => Date.now();

/** 一天的毫秒 */
export const DAY_MS = 24 * 60 * 60 * 1000;

/** 睡眠 */
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/** 加载 JSON（相对当前文档） */
export async function loadJson(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Load ${path} failed: ${res.status}`);
  return res.json();
}

/** 长按识别：绑定到元素，回调触发前有 ms 延迟 */
export function onLongPress(node, ms, cb) {
  let timer = null;
  const start = () => {
    clearTimeout(timer);
    timer = setTimeout(cb, ms);
  };
  const cancel = () => { clearTimeout(timer); timer = null; };
  node.addEventListener("touchstart", start, { passive: true });
  node.addEventListener("mousedown",  start);
  ["touchend","touchcancel","touchmove","mouseup","mouseleave"].forEach(e =>
    node.addEventListener(e, cancel, { passive: true })
  );
}

/** 全局代理点击 [data-nav="#/xxx"] 触发 hash 跳转 */
export function bindNavClicks(root = document) {
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-nav]");
    if (!btn) return;
    const to = btn.dataset.nav;
    if (to) location.hash = to;
  });
}
