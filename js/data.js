// data.js —— 集中加载并缓存 4 份核心数据
// 所有视图通过本模块取数据，避免重复 fetch

import { loadJson } from "./util.js";

let cache = null;

/** 一次性加载全部数据 */
export async function loadAll() {
  if (cache) return cache;
  const [phonemes, chapters, words, phonics] = await Promise.all([
    loadJson("data/phonemes.json"),
    loadJson("data/chapters.json"),
    loadJson("data/words.json"),
    loadJson("data/phonics.json")
  ]);
  cache = { phonemes, chapters, words, phonics };
  return cache;
}

/** 已加载则同步返回；否则返回 null */
export function getAllSync() { return cache; }

/** 便捷取章节列表（按 order 排序） */
export function chapterList() {
  if (!cache) return [];
  return cache.chapters.order.map(id => ({ id, ...cache.chapters.chapters[id] }));
}

/** 按 id 取章节对象 */
export function getChapter(id) {
  if (!cache) return null;
  const c = cache.chapters.chapters[id];
  return c ? { id, ...c } : null;
}

/** 取音标对象 */
export function getPhoneme(id) {
  return cache?.phonemes?.[id] || null;
}

/** 取单词对象 */
export function getWord(word) {
  return cache?.words?.[word] || null;
}

/** 取本章的全部相关例词（只检查元音音标是否在已学范围内，辅音不限） */
export function wordsForChapter(chapterId) {
  if (!cache) return [];
  const chapter = cache.chapters.chapters[chapterId];
  if (!chapter || !chapter.phonemes) return [];

  // 汇总当前章节及之前所有章节的音标池
  const order = cache.chapters.order;
  const idx = order.indexOf(chapterId);
  const learnedPool = new Set();
  for (let i = 0; i <= idx; i++) {
    const ch = cache.chapters.chapters[order[i]];
    if (ch && ch.phonemes) {
      ch.phonemes.forEach(id => learnedPool.add(id));
    }
  }

  // 收集所有元音音标 id（短元音、长元音、双元音）
  const vowelIds = new Set();
  for (const [id, ph] of Object.entries(cache.phonemes)) {
    if (ph.type === "short-vowel" || ph.type === "long-vowel" || ph.type === "diphthong") {
      vowelIds.add(id);
    }
  }

  const pool = chapter.phonemes;
  return Object.entries(cache.words)
    .filter(([_, w]) => {
      if (!w.phonemes || w.phonemes.length === 0) return false;
      // 必须至少包含一个本章音标
      const hasChapterPhoneme = w.phonemes.some(id => pool.includes(id));
      if (!hasChapterPhoneme) return false;
      // 词中所有元音音标必须在已学范围内（辅音不限）
      const vowelPhonemes = w.phonemes.filter(id => vowelIds.has(id));
      return vowelPhonemes.every(id => learnedPool.has(id));
    })
    .sort(([_, a], [__, b]) => {
      // 优先展示包含更多本章音标的词
      const aMatch = a.phonemes.filter(id => pool.includes(id)).length;
      const bMatch = b.phonemes.filter(id => pool.includes(id)).length;
      return bMatch - aMatch;
    })
    .map(([word, w]) => ({ word, ...w }));
}
