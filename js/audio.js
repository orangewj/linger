// audio.js —— 三级音频降级层
// 播放顺序：本地音标文件 → 有道词典 → 浏览器语音合成
// 关键：AudioContext 和语音合成必须在用户手势内首次触发（iOS Safari 硬性要求）

import { getState } from "./store.js";

let ctx = null;                 // 全局 AudioContext 单例
let voicesReady = false;        // speechSynthesis 是否就绪
let unlocked = false;           // 音频是否已解锁（首屏点击后）
let playing = false;            // 播放锁：防止重复点击

/** 查询是否正在播放 */
export function isPlaying() { return playing; }

/** 获取 AudioContext（懒初始化） */
function getContext() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    ctx = Ctor ? new Ctor() : null;
  }
  return ctx;
}

/** 解锁音频：必须在首屏按钮的点击事件内调用 */
export async function unlock() {
  if (unlocked) return;
  const c = getContext();
  if (c && c.state === "suspended") {
    try { await c.resume(); } catch (_) {}
  }
  if (window.speechSynthesis) {
    // iOS 首次会返回空数组；触发一次空朗读以"激活"
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0.01;
      window.speechSynthesis.speak(u);
    } catch (_) {}
    // voices 异步加载
    if (window.speechSynthesis.onvoiceschanged === undefined) {
      window.speechSynthesis.onvoiceschanged = () => { voicesReady = true; };
    }
    voicesReady = window.speechSynthesis.getVoices().length > 0;
  }
  unlocked = true;
}

/** 选择语音（优先英音） */
function pickVoice(lang = "en-GB") {
  if (!window.speechSynthesis) return null;
  const list = window.speechSynthesis.getVoices();
  return (
    list.find(v => v.lang === lang && /UK|GB|Daniel|Kate|Serena/i.test(v.name)) ||
    list.find(v => v.lang === lang) ||
    list.find(v => /^en/i.test(v.lang)) ||
    list[0]
  );
}

/** 浏览器语音合成朗读（兜底） */
function speakTTS(text, opts = {}) {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) return reject(new Error("TTS 不可用"));
    const s = getState().settings || {};
    // 先清空队列避免 iOS 卡死
    try { window.speechSynthesis.cancel(); } catch (_) {}
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang || s.lang || "en-GB";
    u.rate = opts.rate || s.ttsRate || 0.8;
    u.pitch = opts.pitch || 1;
    u.volume = opts.volume || 1;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    u.onend = resolve;
    u.onerror = (e) => reject(new Error(e.error || "TTS 错误"));
    // 超时兜底
    const timer = setTimeout(() => {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      reject(new Error("TTS 超时"));
    }, 6000);
    u.onend = () => { clearTimeout(timer); resolve(); };
    u.onerror = (e) => { clearTimeout(timer); reject(new Error(e.error || "TTS 错误")); };
    try { window.speechSynthesis.speak(u); }
    catch (e) { clearTimeout(timer); reject(e); }
  });
}

/** 尝试加载远程音频 URL（有道词典 CDN 等）
 * 注意：有道 CDN 不返回 CORS 头，所以 fetch 会被拦截；
 * 改用 HTMLAudioElement 即可跨域播放（不受 CORS 限制）。 */
function playAudioElement(url, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    // 不设置 crossOrigin，避免服务端不支持 CORS 时被浏览器拒绝播放
    const timer = setTimeout(() => {
      try { audio.pause(); } catch (_) {}
      reject(new Error("音频元素超时"));
    }, timeoutMs);
    audio.onended = () => { clearTimeout(timer); resolve(); };
    audio.onerror = () => { clearTimeout(timer); reject(new Error("音频元素错误")); };
    try {
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(e => { clearTimeout(timer); reject(e); });
      }
    } catch (e) { clearTimeout(timer); reject(e); }
  });
}

/** 尝试加载本地音频文件（48 音标一级源） */
async function fetchLocalAudio(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`本地音频失败 ${path}`);
  const buf = await res.arrayBuffer();
  const c = getContext();
  if (!c) throw new Error("AudioContext 不可用");
  return await c.decodeAudioData(buf.slice(0));
}

/** 播放 AudioBuffer（支持慢速） */
function playBuffer(audioBuf, rate = 1) {
  const c = getContext();
  if (!c) return Promise.reject(new Error("AudioContext 不可用"));
  return new Promise((resolve) => {
    const src = c.createBufferSource();
    src.buffer = audioBuf;
    src.preservesPitch = true;  // iOS 16+
    src.playbackRate.value = rate;
    src.connect(c.destination);
    src.onended = resolve;
    try { src.start(0); } catch (_) { resolve(); }
  });
}

/** 播放音标：优先本地文件 → 例词音频 → TTS 兜底 */
export async function playPhoneme(phonemeId, rate = 1, exampleWord = null) {
  if (playing) return false;
  playing = true;
  try {
    const localPath = `assets/audio/phonemes/${phonemeId}.mp3`;
    const sources = [
      () => fetchLocalAudio(localPath).then(buf => playBuffer(buf, rate)),
    ];
    // 有例词时，用本地缓存的例词音频作为降级方案
    if (exampleWord) {
      const wordPath = `assets/audio/words/${encodeURIComponent(exampleWord)}.mp3`;
      const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(exampleWord)}&type=2`;
      sources.push(
        () => fetchLocalAudio(wordPath).then(buf => playBuffer(buf, rate)),
        () => playAudioElement(youdaoUrl, 2500),
      );
    }
    sources.push(() => speakTTS(phonemeId.replace(/_/g, ' '), { rate }));
    for (const src of sources) {
      try { await src(); return true; } catch (_) { /* 继续降级 */ }
    }
    return false;
  } finally {
    playing = false;
  }
}

/** 播放单词：本地（Web Audio 支持慢速）→ 有道词典（Audio 元素跨域）→ TTS 兜底 */
export async function playWord(word, rate = 1) {
  if (playing) return false;
  playing = true;
  try {
    const localPath = `assets/audio/words/${encodeURIComponent(word)}.mp3`;
    const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;
    const sources = [
      () => fetchLocalAudio(localPath).then(buf => playBuffer(buf, rate)),
      () => playAudioElement(youdaoUrl, 2500),
      () => speakTTS(word, { rate })
    ];
    for (const src of sources) {
      try { await src(); return true; } catch (_) { /* 继续降级 */ }
    }
    return false;
  } finally {
    playing = false;
  }
}

/** 朗读音标提示短语（如 "/θ/ 舌头夹牙齿中间"），仅 TTS 中文 */
export async function speakHint(text) {
  try { await speakTTS(text, { lang: "zh-CN", rate: 0.9 }); return true; }
  catch (_) { return false; }
}

/** 简单播放提示音（用 AudioContext 生成正弦波 beep，无需额外音效文件） */
export function beep(freq = 880, duration = 120, type = "sine") {
  if (!getState().settings?.sfx) return;
  const c = getContext();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.2, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration / 1000);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration / 1000);
}

/** 答对 / 答错 音效 */
export const sfxCorrect = () => { beep(880, 120); setTimeout(() => beep(1320, 140), 100); };
export const sfxWrong   = () => beep(220, 180, "square");
export const sfxBoss    = () => { beep(440, 100); setTimeout(() => beep(660, 100), 110); setTimeout(() => beep(880, 200), 220); };

/** 切后台回来时重置 TTS（避免 iOS 死锁） */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
});
