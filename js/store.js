// store.js —— localStorage 进度存储，按用户名隔离 + 版本化 schema
// 用户列表 key: 'linger.users'
// 用户数据 key: 'linger.v1.<username>'

import { now, DAY_MS } from "./util.js";

const USERS_KEY = "linger.users";
const KEY_PREFIX = "linger.v1.";
const SCHEMA_VERSION = 1;

const DEFAULT_STATE = {
  _v: SCHEMA_VERSION,
  stars:    {},           // { ch1: 3, ch2: 1, ... }
  unlocked: ["ch1"],      // 已解锁章节 id
  wrongBook: [],          // [{ wordOrPhoneme, ts, retryCount, nextDue }]
  dino: {
    level: 1,
    skin:  "default",
    food:  0              // 累积音符数（供未来升级消耗）
  },
  stickers: [],           // 已获得贴纸 id 列表
  settings: {
    ttsRate:    1,
    sfx:        true,
    lang:       "en-GB",
    dailyLimitMin: 15,
    parentPin:  ""        // 空 = 未设置，进入家长后台不需 PIN
  },
  lastQuizWords: {},      // { ch1: ["sit","fish",...], ch2: [...] } 上次闯关的词，下次避免重复
  learnedPhonemes: {},    // { ch1: ["i_short","e",...], ch2: [...] }
  recordings: {},          // { ch1_i_short: { createdAt, score }, ... }
  stats: {                // 按章节统计
    byChapter: {}         // ch1: { correct, total, timeSec, lastAt }
  },
  todayStartAt: 0,        // 今日首次使用时间
  todayUsedSec: 0
};

/** 深拷贝（结构简单，用 JSON） */
const clone = (x) => JSON.parse(JSON.stringify(x));

/** 简单深合并（对象字段递归；数组直接替换） */
function deepMerge(target, patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === "object" && !Array.isArray(v) && target[k] && typeof target[k] === "object" && !Array.isArray(target[k])) {
      deepMerge(target[k], v);
    } else {
      target[k] = v;
    }
  }
  return target;
}

/* ============ 用户管理 ============ */

let currentUser = null;   // 当前登录的用户名
let cache = null;

/** 简易哈希（非安全级，仅防止明文存储） */
function hashPwd(pwd) {
  let h = 0;
  for (let i = 0; i < pwd.length; i++) {
    h = ((h << 5) - h + pwd.charCodeAt(i)) | 0;
  }
  return "h" + h;
}

/** 读取用户列表 [{ name, pwd }] */
function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch (_) { return []; }
}

/** 保存用户列表 */
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** 获取所有用户名（供登录界面展示，排除管理员） */
export function getUserList() {
  const a = loadAdmin();
  const adminName = a ? a.name : "admin";
  return loadUsers().filter(u => u.name !== adminName).map(u => u.name);
}

/** 获取所有普通用户名（供家长后台遍历，排除管理员） */
export function getAllStudentNames() {
  const a = loadAdmin();
  const adminName = a ? a.name : "admin";
  return loadUsers().filter(u => u.name !== adminName).map(u => u.name);
}

/** 当前登录用户名 */
export function getCurrentUser() {
  return currentUser;
}

/** 登录：返回 { ok, reason } */
export function login(name, password) {
  const users = loadUsers();
  const u = users.find(x => x.name === name);
  if (u && u.pwd) {
    // 有密码，需校验
    if (!password || hashPwd(password) !== u.pwd) {
      return { ok: false, reason: "密码错误" };
    }
  }
  currentUser = name;
  cache = null; // 切换用户时清空缓存
  // 记住最后登录用户
  localStorage.setItem(KEY_PREFIX + "_last", name);
  return { ok: true };
}

/** 创建新用户（可选密码）并登录 */
export function createUser(name, password) {
  const users = loadUsers();
  if (users.find(u => u.name === name)) {
    return { ok: false, reason: "用户名已存在" };
  }
  users.push({ name, pwd: password ? hashPwd(password) : "" });
  saveUsers(users);
  currentUser = name;
  cache = null;
  localStorage.setItem(KEY_PREFIX + "_last", name);
  return { ok: true };
}

/** 修改密码（空字符串 = 清除密码） */
export function setPassword(name, newPassword) {
  const users = loadUsers();
  const u = users.find(x => x.name === name);
  if (!u) return false;
  u.pwd = newPassword ? hashPwd(newPassword) : "";
  saveUsers(users);
  return true;
}

/** 某用户是否设了密码 */
export function hasPassword(name) {
  const users = loadUsers();
  const u = users.find(x => x.name === name);
  return !!(u && u.pwd);
}

/** 退出登录 */
export function logout() {
  currentUser = null;
  cache = null;
}

/** 获取上次登录的用户名 */
export function getLastUser() {
  return localStorage.getItem(KEY_PREFIX + "_last") || "";
}

/* ============ 管理员（家长）账号 ============ */

const ADMIN_KEY = "linger.admin";

function loadAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function saveAdmin(obj) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(obj));
}

/** 初始化管理员（首次调用自动创建，默认 admin / admin123） */
export function ensureAdmin() {
  if (!loadAdmin()) {
    saveAdmin({ name: "admin", pwd: hashPwd("admin123") });
  }
}

/** 管理员登录验证 */
export function adminLogin(name, password) {
  const a = loadAdmin();
  if (!a) return { ok: false, reason: "管理员未初始化" };
  if (name !== a.name) return { ok: false, reason: "用户名不存在" };
  if (hashPwd(password) !== a.pwd) return { ok: false, reason: "密码错误" };
  return { ok: true };
}

/** 判断是否是管理员用户名 */
export function isAdminName(name) {
  const a = loadAdmin();
  return a && a.name === name;
}

/** 修改管理员密码 */
export function changeAdminPassword(newPassword) {
  const a = loadAdmin();
  if (!a) return false;
  a.pwd = hashPwd(newPassword);
  saveAdmin(a);
  return true;
}

/** 读取指定用户名的状态（只读快照，不影响当前缓存） */
export function getUserStateByName(username) {
  const key = KEY_PREFIX + username;
  try {
    const raw = localStorage.getItem(key);
    const s = raw ? JSON.parse(raw) : null;
    if (s && typeof s === "object") {
      return deepMerge(clone(DEFAULT_STATE), s);
    }
  } catch (_) {}
  return clone(DEFAULT_STATE);
}

/** 为指定用户名写入录音评分（家长打分用） */
export function scoreRecordingForUser(username, recordingId, score) {
  const key = KEY_PREFIX + username;
  let s;
  try {
    const raw = localStorage.getItem(key);
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  if (!s || typeof s !== "object") s = clone(DEFAULT_STATE);
  if (!s.recordings) s.recordings = {};
  if (!s.recordings[recordingId]) s.recordings[recordingId] = { createdAt: Date.now(), score: 0 };
  s.recordings[recordingId].score = score;
  try { localStorage.setItem(key, JSON.stringify(s)); } catch (_) {}
}

/** 为指定用户写入设置项（家长后台修改用） */
export function setUserSettingByName(username, settingKey, value) {
  const key = KEY_PREFIX + username;
  let s;
  try {
    const raw = localStorage.getItem(key);
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  if (!s || typeof s !== "object") s = clone(DEFAULT_STATE);
  if (!s.settings) s.settings = clone(DEFAULT_STATE.settings);
  s.settings[settingKey] = value;
  try { localStorage.setItem(key, JSON.stringify(s)); } catch (_) {}
  // 如果修改的是当前登录用户，同步更新缓存
  if (username === currentUser && cache) {
    if (!cache.settings) cache.settings = clone(DEFAULT_STATE.settings);
    cache.settings[settingKey] = value;
  }
}

/** 当前用户的数据 key */
function userKey() {
  return KEY_PREFIX + (currentUser || "_guest");
}

/* ============ 状态读写 ============ */

/** 读取当前状态（返回引用，不要直接改，通过 setState/patch） */
export function getState() {
  if (cache) return cache;
  let s;
  try {
    const raw = localStorage.getItem(userKey());
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  if (!s || typeof s !== "object") {
    s = clone(DEFAULT_STATE);
  } else {
    // 未来 migrate：这里检查 _v，做字段补齐
    s = deepMerge(clone(DEFAULT_STATE), s);
    s._v = SCHEMA_VERSION;
  }
  cache = s;
  return cache;
}

/** patch: 部分对象深合并进 state，然后持久化 */
export function setState(patch) {
  const s = getState();
  deepMerge(s, patch);
  persist();
  return s;
}

/** 持久化到 localStorage */
export function persist() {
  try { localStorage.setItem(userKey(), JSON.stringify(cache)); }
  catch (e) { console.warn("[store] persist failed", e); }
}

/** 全量重置为默认 */
export function resetAll() {
  cache = clone(DEFAULT_STATE);
  persist();
}

/** 导出 JSON 字符串备份 */
export function exportJson() {
  return JSON.stringify(getState(), null, 2);
}

/** 从字符串导入（校验最少字段） */
export function importJson(text) {
  const obj = JSON.parse(text);
  if (!obj || typeof obj !== "object") throw new Error("非法 JSON");
  cache = deepMerge(clone(DEFAULT_STATE), obj);
  cache._v = SCHEMA_VERSION;
  persist();
  return cache;
}

/** 解锁下一章：本章 stars>=1 时把 next 加入 unlocked */
export function unlockNext(chapterOrder, currentChapterId) {
  const s = getState();
  const idx = chapterOrder.indexOf(currentChapterId);
  const next = idx >= 0 ? chapterOrder[idx + 1] : null;
  if (next && !s.unlocked.includes(next)) {
    s.unlocked.push(next);
    persist();
    return next;
  }
  return null;
}

/** 记录本章闯关结果：正确率 → 星数；star 只增不减；喂食物 */
export function recordChapterResult(chapterId, correct, total) {
  const s = getState();
  const rate = total > 0 ? correct / total : 0;
  let stars = 0;
  if (rate >= 0.95) stars = 3;
  else if (rate >= 0.80) stars = 2;
  else if (rate >= 0.60) stars = 1;

  const prev = s.stars[chapterId] || 0;
  const gained = Math.max(0, stars - prev);
  s.stars[chapterId] = Math.max(prev, stars);

  // 累计统计
  const st = s.stats.byChapter[chapterId] ||= { correct: 0, total: 0, timeSec: 0, lastAt: 0 };
  st.correct += correct;
  st.total   += total;
  st.lastAt   = now();

  s.dino.food += gained; // 每星 1 音符
  persist();
  return { stars, bestStars: s.stars[chapterId], gained };
}

/** 添加贴纸（去重） */
export function grantSticker(id) {
  const s = getState();
  if (!s.stickers.includes(id)) {
    s.stickers.push(id);
    persist();
    return true;
  }
  return false;
}

/** ==== 错题本（简易 SRS，1/3/7 天间隔） ==== */
const SRS_STEPS = [1, 3, 7]; // 天

export function enqueueWrong(key) {
  const s = getState();
  const idx = s.wrongBook.findIndex(w => w.key === key);
  if (idx >= 0) {
    const w = s.wrongBook[idx];
    w.retryCount = (w.retryCount || 0) + 1;
    w.ts = now();
    const step = SRS_STEPS[Math.min(w.retryCount, SRS_STEPS.length - 1)];
    w.nextDue = now() + step * DAY_MS;
  } else {
    s.wrongBook.push({ key, ts: now(), retryCount: 0, nextDue: now() + SRS_STEPS[0] * DAY_MS });
  }
  persist();
}

export function getDueReviews() {
  return getState().wrongBook.filter(w => w.nextDue <= now());
}

export function clearWrong(key) {
  const s = getState();
  s.wrongBook = s.wrongBook.filter(w => w.key !== key);
  persist();
}

/** ==== 闯关出题历史（避免重复） ==== */

/** 记录本次闯关用过的词，供下次对比排除 */
export function recordQuizWords(chapterId, words) {
  const s = getState();
  s.lastQuizWords[chapterId] = words;
  persist();
}

/** 获取上次闯关用过的词列表 */
export function getLastQuizWords(chapterId) {
  return getState().lastQuizWords[chapterId] || [];
}

/** ==== 音标学习进度追踪 ==== */

/** 标记某章节的某个音标已学习 */
export function markPhonemeLearned(chapterId, phonemeId) {
  const s = getState();
  if (!s.learnedPhonemes[chapterId]) s.learnedPhonemes[chapterId] = [];
  if (!s.learnedPhonemes[chapterId].includes(phonemeId)) {
    s.learnedPhonemes[chapterId].push(phonemeId);
    persist();
    return true;
  }
  return false;
}

/** 获取某章节已学习的音标列表 */
export function getLearnedPhonemes(chapterId) {
  return getState().learnedPhonemes[chapterId] || [];
}

/** 重置某章节的音标学习进度（闯关不满星时强制重学） */
export function resetLearnedPhonemes(chapterId) {
  const s = getState();
  s.learnedPhonemes[chapterId] = [];
  persist();
}

/** 判断某章节是否全部音标已学完 */
export function isChapterFullyLearned(chapterId, requiredPhonemes) {
  if (!requiredPhonemes || requiredPhonemes.length === 0) return true;
  const learned = getLearnedPhonemes(chapterId);
  return requiredPhonemes.every(p => learned.includes(p));
}

/** 今日使用时长跟踪 */
export function tickUsage(seconds) {
  const s = getState();
  const t0 = now();
  const isNewDay = !s.todayStartAt || (t0 - s.todayStartAt) > DAY_MS;
  if (isNewDay) { s.todayStartAt = t0; s.todayUsedSec = 0; }
  s.todayUsedSec += seconds;
  persist();
  return s.todayUsedSec;
}

export function isOverDailyLimit() {
  const s = getState();
  return s.todayUsedSec >= (s.settings.dailyLimitMin || 15) * 60;
}
