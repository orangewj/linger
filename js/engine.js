// engine.js —— 题目引擎：抽题、判分、错题复习队列
// 题型：听音选标 / 看标选词 / 辨音对比 / 音标拼词 / 陌生词挑战
// 每次闯关题目随机组合，避免重复出相同题

import { shuffle, pickN, pickNExcept } from "./util.js";
import { getDueReviews, clearWrong, getLastQuizWords, recordQuizWords } from "./store.js";

/**
 * 根据章节音标生成一份闯关题单（10 题）
 * 每次调用都随机组合题型和素材，避免重复
 * @param {Object} chapter      章节对象（来自 chapters.json）
 * @param {Object} phonemesData 音标表（来自 phonemes.json）
 * @param {Object} wordsData    词库（来自 words.json）
 * @param {Object} [opts]       可选配置 { count: 10 }
 */
export function buildQuiz(chapter, phonemesData, wordsData, opts = {}) {
  const count = opts.count ?? 10;
  const pool  = chapter.phonemes || [];
  if (pool.length === 0) {
    const allPhonemes = Object.keys(phonemesData);
    return buildMixedQuiz(allPhonemes, phonemesData, wordsData, count);
  }

  // 上次闯关用过的词（尽量避免连续出同一词）
  const lastWords = new Set(getLastQuizWords(chapter.id));
  // 本次已选的词（同一关内不重复）
  const usedWords = new Set();

  // 收集本章可用例词（优先没用过的）
  const allChapterWords = Object.entries(wordsData)
    .filter(([w, wd]) => wd.phonemes && wd.phonemes.some(id => pool.includes(id)));
  const freshWords = allChapterWords.filter(([w]) => !lastWords.has(w));
  // 如果"新词"不足，则用全部词（但优先新鲜的）
  const wordPool = freshWords.length >= 5 ? freshWords : allChapterWords;

  // 收集混淆对
  const confusedPairs = [];
  for (const pid of pool) {
    const ph = phonemesData[pid];
    if (!ph) continue;
    for (const other of ph.confusedWith || []) {
      if (pool.includes(other)) {
        const key = [pid, other].sort().join("|");
        if (!confusedPairs.some(p => [p[0].id, p[1].id].sort().join("|") === key)) {
          confusedPairs.push([
            { id: pid,   ipa: phonemesData[pid].ipa,  examples: phonemesData[pid].examples },
            { id: other, ipa: phonemesData[other].ipa, examples: phonemesData[other].examples }
          ]);
        }
      }
    }
  }

  // 随机分配题型槽位（每次比例不同）
  const typeSlots = buildTypeSlots(count, pool.length, confusedPairs.length, wordPool.length);

  const quiz = [];
  const trackWord = (w) => { usedWords.add(w); };

  for (const type of typeSlots) {
    let q = null;
    let attempts = 0;
    while (!q && attempts < 6) {
      attempts++;
      switch (type) {
        case "compare": {
          const pair = pickN(shuffle(confusedPairs), 1)[0];
          if (pair) q = makeComparePairQuestion(pair, wordsData);
          break;
        }
        case "listen": {
          const pid = pool[Math.floor(Math.random() * pool.length)];
          q = makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, usedWords);
          if (q) trackWord(q.word);
          break;
        }
        case "look": {
          const pid = pool[Math.floor(Math.random() * pool.length)];
          q = makeLookChooseWordQuestion(pid, phonemesData, wordsData, pool, usedWords);
          if (q) trackWord(q.answer);
          break;
        }
        case "spell": {
          const candidates = wordPool.filter(([w]) => !usedWords.has(w) && wordsData[w]?.syllables?.length === 1);
          if (candidates.length === 0) break;
          const [word] = candidates[Math.floor(Math.random() * candidates.length)];
          q = makeSpellPhonemesQuestion(word, wordsData, phonemesData);
          if (q) trackWord(word);
          break;
        }
        case "mystery": {
          const candidates = wordPool.filter(([w]) => !usedWords.has(w));
          if (candidates.length === 0) break;
          const [word] = candidates[Math.floor(Math.random() * candidates.length)];
          q = makeMysteryWordQuestion(word, wordsData);
          if (q) trackWord(word);
          break;
        }
        default: {
          // 兜底：随机一种题
          const pid = pool[Math.floor(Math.random() * pool.length)];
          q = Math.random() < 0.5
            ? makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, usedWords)
            : makeLookChooseWordQuestion(pid, phonemesData, wordsData, pool, usedWords);
          if (q) trackWord(q.word || q.answer);
        }
      }
    }
    if (q) quiz.push(q);
  }

  // 兜底补齐（用 listen 题）
  while (quiz.length < count) {
    const pid = pool[Math.floor(Math.random() * pool.length)];
    const q = makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, usedWords);
    if (q) { quiz.push(q); trackWord(q.word); }
    else break;
  }

  // 记录本次用词（下次避开）
  recordQuizWords(chapter.id, [...usedWords]);

  return shuffle(quiz).slice(0, count);
}

/**
 * 随机生成题型槽位分配（每次比例随机，但有下限保护）
 * 保证：每种主要题型至少 1 道（如果有素材），总题数 = count
 */
function buildTypeSlots(count, phonemeCount, confusedCount, wordCount) {
  const types = [];
  // 辨音对比（0-2 题，取决于混淆对数量）
  const compareMax = Math.min(2, confusedCount);
  const compareN = Math.floor(Math.random() * (compareMax + 1));
  for (let i = 0; i < compareN; i++) types.push("compare");
  // 音标拼词（0-2 题）
  const spellN = Math.floor(Math.random() * 3);
  for (let i = 0; i < spellN; i++) types.push("spell");
  // 陌生词（0-1 题）
  if (Math.random() < 0.6) types.push("mystery");
  // 剩余在 listen / look 之间随机分配
  const remaining = count - types.length;
  for (let i = 0; i < remaining; i++) {
    types.push(Math.random() < 0.5 ? "listen" : "look");
  }
  return shuffle(types).slice(0, count);
}

/** 综合章：全音标混合出题 */
function buildMixedQuiz(allPhonemes, phonemesData, wordsData, count) {
  const quiz = [];
  const words = Object.keys(wordsData);
  const usedWords = new Set();
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    let q = null;
    if (r < 0.3 && words.length > 3) {
      const w = words[Math.floor(Math.random() * words.length)];
      const pid = wordsData[w]?.phonemes?.[0];
      if (pid) q = makeLookChooseWordQuestion(pid, phonemesData, wordsData, allPhonemes, usedWords);
      if (q) usedWords.add(q.answer);
    } else if (r < 0.55) {
      const pid = allPhonemes[Math.floor(Math.random() * allPhonemes.length)];
      q = makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, usedWords);
      if (q) usedWords.add(q.word);
    } else if (r < 0.75 && words.length > 0) {
      const w = words[Math.floor(Math.random() * words.length)];
      q = makeSpellPhonemesQuestion(w, wordsData, phonemesData);
      if (q) usedWords.add(w);
    } else if (r < 0.9 && words.length > 0) {
      const w = words[Math.floor(Math.random() * words.length)];
      q = makeMysteryWordQuestion(w, wordsData);
      if (q) usedWords.add(w);
    } else {
      const pid = allPhonemes[Math.floor(Math.random() * allPhonemes.length)];
      q = makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, usedWords);
      if (q) usedWords.add(q.word);
    }
    if (q) quiz.push(q);
  }
  return shuffle(quiz).slice(0, count);
}

/**
 * 题型 1：听音选标
 * 播放单词音频 → 4 选 1 选择该词中含有的关键音标
 * @param {Set} usedWords 已用词集合，避免重复
 */
function makeListenChoosePhonemeQuestion(targetPhonemeId, phonemesData, wordsData, usedWords) {
  const target = phonemesData[targetPhonemeId];
  if (!target) return null;
  // 优先未用过的例词
  const available = (target.examples || []).filter(w => !usedWords?.has(w));
  const pool = available.length > 0 ? available : target.examples;
  if (!pool || pool.length === 0) return null;
  const example = pool[Math.floor(Math.random() * pool.length)];
  // 干扰项：优先混淆音标，不足补随机
  const distractIds = pickNExcept(Object.keys(phonemesData), 3, [targetPhonemeId]);
  const choices = shuffle([
    { id: targetPhonemeId, ipa: target.ipa, correct: true },
    ...distractIds.map(id => ({ id, ipa: phonemesData[id]?.ipa, correct: false }))
  ]);
  return {
    type:    "listen-choose-phoneme",
    word:    example,
    ipa:     wordsData[example]?.ipa || "",
    answer:  targetPhonemeId,
    choices,
    prompt:  `听一听 "${example}"，它里面藏着哪个音标？`
  };
}

/**
 * 题型 2：看标选词
 * 显示目标音标 → 4 张单词图 → 选出含有该音标的词
 */
function makeLookChooseWordQuestion(targetPhonemeId, phonemesData, wordsData, pool, usedWords) {
  const target = phonemesData[targetPhonemeId];
  if (!target) return null;
  const correctWords = Object.entries(wordsData)
    .filter(([w, wd]) => wd.phonemes?.includes(targetPhonemeId) && !usedWords?.has(w));
  const fallback = correctWords.length > 0 ? correctWords
    : Object.entries(wordsData).filter(([, wd]) => wd.phonemes?.includes(targetPhonemeId));
  if (fallback.length === 0) return null;
  const [correctWord, correctData] = fallback[Math.floor(Math.random() * fallback.length)];
  // 干扰词：从其他音标例词中取
  const distractors = pickNExcept(Object.keys(phonemesData), 3, [targetPhonemeId])
    .flatMap(did => {
      const ph = phonemesData[did];
      return (ph?.examples || []).filter(w => wordsData[w] && w !== correctWord && !usedWords?.has(w));
    });
  const distrWords = pickN(shuffle(distractors), 3).map(w => ({
    word: w, emoji: wordsData[w].emoji, ipa: wordsData[w].ipa, correct: false
  }));
  // 不足 3 个干扰项时，从全部词里补
  while (distrWords.length < 3) {
    const w = Object.keys(wordsData)[Math.floor(Math.random() * Object.keys(wordsData).length)];
    if (w && w !== correctWord && !distrWords.some(d => d.word === w)) {
      distrWords.push({ word: w, emoji: wordsData[w]?.emoji, ipa: wordsData[w]?.ipa, correct: false });
    }
  }
  const choices = shuffle([
    { word: correctWord, emoji: correctData.emoji, ipa: correctData.ipa, correct: true },
    ...distrWords
  ]);
  return {
    type:    "look-choose-word",
    focus:   `/${target.ipa}/`,
    prompt:  `下面哪个词含有 "${target.ipa}" 这个音？`,
    answer:  correctWord,
    choices
  };
}

/**
 * 题型 3：辨音对比
 * 播放两个词（可能相同/不同）→ 判断是否含有同一目标音
 */
function makeComparePairQuestion(pair, wordsData) {
  const same = Math.random() < 0.5;
  const a = pickN(pair[0].examples, 1)[0];
  const b = same
    ? pickN(pair[0].examples.filter(x => x !== a), 1)[0] || pickN(pair[1].examples, 1)[0]
    : pickN(pair[1].examples, 1)[0];
  return {
    type:       "compare-pair",
    wordA:      a,
    wordB:      b,
    phonemeA:   pair[0].ipa,
    phonemeB:   pair[1].ipa,
    answer:     (same && a !== b) ? "same" : (a === b ? "same" : "different"),
    prompt:     `听这两个词：「${a}」和「${b}」。它们包含的元音/辅音相同吗？`
  };
}

/**
 * 题型 4：音标拼词
 * 显示单词 + 音标 → 打乱的音标块 → 按正确顺序点击拼出
 */
function makeSpellPhonemesQuestion(word, wordsData, phonemesData) {
  const data = wordsData[word];
  if (!data) return null;
  const pieces = data.phonemes.filter(id => phonemesData[id]);
  if (pieces.length < 2) return null;
  return {
    type:    "spell-phonemes",
    word,
    emoji:   data.emoji,
    ipa:     data.ipa,
    cn:      data.cn,
    pieces:  pieces.map(id => ({ id, ipa: phonemesData[id].ipa })),
    answer:  pieces,
    prompt:  `按顺序点击音标块，拼出 "${word}" 的读音`
  };
}

/**
 * 题型 5：陌生词挑战（自评，家长可打星）
 */
function makeMysteryWordQuestion(word, wordsData) {
  const data = wordsData[word];
  if (!data) return null;
  return {
    type:   "mystery-word",
    word,
    emoji:  data.emoji,
    ipa:    data.ipa,
    cn:     data.cn,
    prompt: `试试读一读这个新词，再听参考答案对比一下！`
  };
}

/** 判分：根据题型返回是否正确 */
export function checkAnswer(question, userInput) {
  if (!question) return { correct: false };
  switch (question.type) {
    case "listen-choose-phoneme":
    case "look-choose-word":
      return { correct: userInput === question.answer };
    case "compare-pair":
      return { correct: userInput === question.answer };
    case "spell-phonemes": {
      const answer = question.answer;
      if (!Array.isArray(userInput) || userInput.length !== answer.length) {
        return { correct: false };
      }
      const ok = answer.every((id, i) => userInput[i] === id);
      return { correct: ok };
    }
    case "mystery-word":
      return { correct: true, selfStars: userInput || 1 };
    default:
      return { correct: false };
  }
}

/** 从错题本取待复习题目（返回最多 max 条） */
export function buildReviewQuiz(phonemesData, wordsData, max = 5) {
  const due = getDueReviews().slice(0, max);
  const quiz = [];
  for (const item of due) {
    if (item.key.startsWith("ph_")) {
      const pid = item.key.slice(3);
      if (phonemesData[pid]) {
        quiz.push(makeListenChoosePhonemeQuestion(pid, phonemesData, wordsData, new Set()));
      }
    } else if (item.key.startsWith("w_")) {
      const w = item.key.slice(2);
      if (wordsData[w]) {
        quiz.push(makeLookChooseWordQuestion(
          wordsData[w].phonemes[0], phonemesData, wordsData, [], new Set()
        ));
      }
    }
  }
  return quiz.filter(Boolean);
}

/** 根据题型的错题，入队错题本 */
export function recordWrong(question) {
  const key = question.word
    ? `w_${question.word}`
    : question.answer
      ? `ph_${question.answer}`
      : null;
  if (key) {
    import("./store.js").then(({ enqueueWrong }) => enqueueWrong(key));
  }
}

/** 复习通过 → 从错题本移除 */
export function recordPassed(question) {
  const key = question.word
    ? `w_${question.word}`
    : question.answer
      ? `ph_${question.answer}`
      : null;
  if (key) clearWrong(key);
}
