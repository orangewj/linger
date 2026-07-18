// recorder.js —— 录音模块：录制、回放、IndexedDB 存储（按用户隔离）
// 用 MediaRecorder 录音，IndexedDB 存音频 blob（localStorage 容量不够）
// 评分元数据存 store.js（recordings 字段）
// ID 格式：{username}__{chapterId}_{phonemeId}

import { getState, persist, getCurrentUser } from "./store.js";

const DB_NAME = "linger-recordings";
const DB_VERSION = 1;
const STORE_NAME = "recordings";

let db = null;          // IndexedDB 实例
let recorder = null;    // MediaRecorder 实例
let chunks = [];        // 录音数据块
let recording = false;  // 是否正在录音

/** 初始化 IndexedDB（首次调用时自动打开） */
function openDB() {
  return new Promise((resolve, reject) => {
    if (db) return resolve(db);
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(STORE_NAME)) {
        d.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => { db = req.result; resolve(db); };
    req.onerror = () => reject(req.error);
  });
}

/** 生成用户隔离的录音 ID */
function makeId(username, chapterId, phonemeId) {
  return `${username}__${chapterId}_${phonemeId}`;
}

/** 从 ID 中解析出 phonemeId */
function parsePhonemeId(id, username, chapterId) {
  const prefix = `${username}__${chapterId}_`;
  return id.startsWith(prefix) ? id.slice(prefix.length) : id;
}

/** 检查浏览器是否支持 MediaRecorder 录音 */
export function isRecordingSupported() {
  return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
}

/** 检查是否可用设备原生录音（移动端降级方案） */
export function canUseNativeRecording() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/** 综合判断：是否有任意可用的录音方式 */
export function isAnyRecordingAvailable() {
  return isRecordingSupported() || canUseNativeRecording();
}

/** 通过系统原生录音应用录音（降级方案，适用于非安全上下文的移动设备） */
export function recordWithNativeApp() {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "audio/*";
    input.style.display = "none";
    input.onchange = () => {
      const file = input.files?.[0];
      document.body.removeChild(input);
      resolve(file || null);
    };
    // 用户取消选择时也返回 null
    input.addEventListener("cancel", () => {
      document.body.removeChild(input);
      resolve(null);
    });
    document.body.appendChild(input);
    input.click();
  });
}

/** 开始录音 */
export async function startRecording() {
  if (recording) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    recorder = new MediaRecorder(stream, { mimeType: getSupportedMime() });
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
    recorder.start();
    recording = true;
    return true;
  } catch (e) {
    console.warn("[recorder] 无法启动录音:", e);
    return false;
  }
}

/** 停止录音并保存 blob */
export function stopRecording() {
  return new Promise((resolve) => {
    if (!recorder || !recording) return resolve(null);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      // 停止所有音轨（释放麦克风）
      recorder.stream.getTracks().forEach(t => t.stop());
      recording = false;
      resolve(blob);
    };
    recorder.stop();
  });
}

/** 是否正在录音 */
export function isRecording() { return recording; }

/** 保存录音到 IndexedDB（当前用户） */
export async function saveRecording(chapterId, phonemeId, blob) {
  const username = getCurrentUser() || "_guest";
  const d = await openDB();
  const id = makeId(username, chapterId, phonemeId);
  const record = { id, username, chapterId, phonemeId, blob, createdAt: Date.now() };
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      // 同步元数据到 store.js（当前用户）
      const s = getState();
      if (!s.recordings) s.recordings = {};
      const metaId = `${chapterId}_${phonemeId}`;
      s.recordings[metaId] = { createdAt: record.createdAt, score: s.recordings[metaId]?.score || 0 };
      persist();
      resolve(id);
    };
    tx.onerror = () => reject(tx.error);
  });
}

/** 获取某条录音的 blob（当前用户） */
export async function getRecording(chapterId, phonemeId) {
  const username = getCurrentUser() || "_guest";
  return getRecordingForUser(username, chapterId, phonemeId);
}

/** 获取某条录音的 blob（指定用户） */
export async function getRecordingForUser(username, chapterId, phonemeId) {
  const d = await openDB();
  const id = makeId(username, chapterId, phonemeId);
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result?.blob || null);
    req.onerror = () => reject(req.error);
  });
}

/** 删除某条录音（IndexedDB + store 元数据，当前用户） */
export async function deleteRecording(chapterId, phonemeId) {
  const username = getCurrentUser() || "_guest";
  const d = await openDB();
  const id = makeId(username, chapterId, phonemeId);
  return new Promise((resolve) => {
    const tx = d.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      const s = getState();
      const metaId = `${chapterId}_${phonemeId}`;
      if (s.recordings) delete s.recordings[metaId];
      persist();
      resolve();
    };
  });
}

/** 家长打分（1-3 星，当前用户） */
export function scoreRecording(chapterId, phonemeId, score) {
  const s = getState();
  if (!s.recordings) s.recordings = {};
  const id = `${chapterId}_${phonemeId}`;
  if (!s.recordings[id]) s.recordings[id] = { createdAt: Date.now(), score: 0 };
  s.recordings[id].score = score;
  persist();
}

/** 获取某条录音的评分（当前用户） */
export function getRecordingScore(chapterId, phonemeId) {
  const s = getState();
  const id = `${chapterId}_${phonemeId}`;
  return s.recordings?.[id]?.score || 0;
}

/** 获取某章节全部录音元数据（当前用户，不含 blob） */
export function getChapterRecordingMeta(chapterId) {
  const s = getState();
  if (!s.recordings) return [];
  return Object.entries(s.recordings)
    .filter(([id]) => id.startsWith(chapterId + "_"))
    .map(([id, meta]) => ({
      id,
      phonemeId: id.replace(chapterId + "_", ""),
      ...meta
    }));
}

/** 获取某用户某章节全部录音元数据（家长后台用，不含 blob） */
export function getChapterRecordingMetaForUser(username, chapterId) {
  // 从该用户的 localStorage 状态中读取评分元数据
  const key = "linger.v1." + username;
  let s;
  try {
    const raw = localStorage.getItem(key);
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  if (!s || !s.recordings) return [];
  return Object.entries(s.recordings)
    .filter(([id]) => id.startsWith(chapterId + "_"))
    .map(([id, meta]) => ({
      id,
      phonemeId: id.replace(chapterId + "_", ""),
      ...meta
    }));
}

/** 获取某用户某条录音的评分 */
export function getRecordingScoreForUser(username, chapterId, phonemeId) {
  const key = "linger.v1." + username;
  let s;
  try {
    const raw = localStorage.getItem(key);
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  const id = `${chapterId}_${phonemeId}`;
  return s?.recordings?.[id]?.score || 0;
}

/** 为指定用户打分（家长后台用） */
export function scoreRecordingForUser(username, chapterId, phonemeId, score) {
  const key = "linger.v1." + username;
  let s;
  try {
    const raw = localStorage.getItem(key);
    s = raw ? JSON.parse(raw) : null;
  } catch (_) { s = null; }
  if (!s || typeof s !== "object") return;
  if (!s.recordings) s.recordings = {};
  const id = `${chapterId}_${phonemeId}`;
  if (!s.recordings[id]) s.recordings[id] = { createdAt: Date.now(), score: 0 };
  s.recordings[id].score = score;
  try { localStorage.setItem(key, JSON.stringify(s)); } catch (_) {}
}

/** 播放 blob 音频 */
export function playBlob(blob) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.onended = () => URL.revokeObjectURL(url);
  audio.play().catch(e => console.warn("[recorder] 播放失败:", e));
  return audio;
}

/** 获取浏览器支持的最佳音频编码 */
function getSupportedMime() {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}
