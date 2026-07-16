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

/** 取本章的全部相关例词 */
export function wordsForChapter(chapterId) {
  if (!cache) return [];
  const chapter = cache.chapters.chapters[chapterId];
  if (!chapter || !chapter.phonemes) return [];
  const pool = chapter.phonemes;
  return Object.entries(cache.words)
    .filter(([_, w]) => w.phonemes && w.phonemes.some(id => pool.includes(id)))
    .map(([word, w]) => ({ word, ...w }));
}
