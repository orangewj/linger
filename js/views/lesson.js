// lesson.js —— 教学页：按章节展示音标学习 + 发音规则 + 例词朗读 + 进入闯关
// 闯关按钮需学完本章全部音标后才解锁

import { el, $, toast, pickN } from "../util.js";
import { getChapter, loadAll, getPhoneme, wordsForChapter } from "../data.js";
import { playPhoneme, playWord, speakHint, isPlaying } from "../audio.js";
import { go } from "../router.js";
import {
  markPhonemeLearned, getLearnedPhonemes, isChapterFullyLearned
} from "../store.js";
import {
  isRecordingSupported, isAnyRecordingAvailable, recordWithNativeApp,
  isRecording as isRec,
  startRecording, stopRecording, saveRecording,
  getRecording, getRecordingScore, playBlob
} from "../recorder.js";

let currentIdx = 0;  // 当前展示的音标下标
let rateBtn = null;    // 语速按钮
let quizBtn = null;    // 闯关按钮（需要在进度更新时刷新状态）
let progressLabel = null; // 进度文字
let quizBtnHint = null;   // 闯关按钮下方提示

export async function mount(container, params) {
  await loadAll();
  const chapter = getChapter(params.chapterId);
  if (!chapter) {
    container.innerHTML = `<p>章节不存在。<a href="#/map">返回地图</a></p>`;
    return;
  }

  currentIdx = 0;

  // 顶部标题
  const header = el("div", { class: "map-title" }, [
    el("button", { class: "icon-btn", onclick: () => go("#/map") }, ["⬅️"]),
    el("h2", {}, [`${chapter.emoji} ${chapter.title}`]),
    rateBtn = el("button", {
      class: "icon-btn", title: "切换语速",
      onclick: () => {
        const cycle = [1, 0.8, 0.6];
        const cur = parseFloat(rateBtn.dataset.rate || "1");
        const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        rateBtn.dataset.rate = String(next);
        rateBtn.textContent = next === 1 ? "1×" : next === 0.8 ? "0.8×" : "0.6×";
        toast(`语速：${next}×`);
      }
    }, ["1×"])
  ]);
  container.append(header);

  // 章节简介
  container.append(el("p", {
    style: { textAlign: "center", color: "#5D6D7E", margin: "8px 0 16px" }
  }, [chapter.intro]));

  // 音标轮播区
  const phonemeIds = chapter.phonemes || [];
  if (phonemeIds.length > 0) {
    // 学习进度条
    const learned = getLearnedPhonemes(chapter.id);
    const progressBox = el("div", {
      style: { textAlign: "center", margin: "0 0 12px" }
    }, [
      progressLabel = el("span", {
        style: { fontSize: "14px", color: "#5D6D7E" }
      }, [`📖 已学习 ${learned.length} / ${phonemeIds.length} 个音标`]),
      el("div", {
        style: {
          height: "6px", borderRadius: "3px", background: "#E8ECEF",
          marginTop: "6px", overflow: "hidden"
        }
      }, [
        el("div", {
          id: "learn-progress-bar",
          style: {
            height: "100%", borderRadius: "3px",
            background: "linear-gradient(90deg, #8ED081, #5DAEDE)",
            width: `${(learned.length / phonemeIds.length) * 100}%`,
            transition: "width .4s ease"
          }
        })
      ])
    ]);
    container.append(progressBox);

    // 音标轮播英雄区
    const hero = el("div", { class: "lesson-hero fade-in", id: "phoneme-hero" });
    container.append(hero);
    const dots = el("div", { class: "step-bar", id: "phoneme-dots" });
    phonemeIds.forEach((_, i) => dots.append(el("div", { class: "dot" })));
    container.append(dots);
    renderHero(container, hero, dots, phonemeIds, chapter.id, currentIdx);
  }

  // 例词网格（每次随机抽 20 个）
  const allWords = wordsForChapter(chapter.id);
  const words = pickN(allWords, 20);
  if (words.length > 0) {
    container.append(el("h3", {
      style: { margin: "18px 0 10px", fontSize: "18px" }
    }, [`🎯 例词（随机 ${words.length} 个，共 ${allWords.length} 个）`]));
    const grid = el("div", { class: "word-grid" });
    for (const w of words) {
      const card = el("div", { class: "word-card", onclick: async () => {
        if (isPlaying()) return;
        card.classList.add("is-playing");
        card.style.transform = "scale(.92)";
        setTimeout(() => card.style.transform = "", 150);
        await playWord(w.word, parseFloat(rateBtn?.dataset?.rate || 1));
        card.classList.remove("is-playing");
      } }, [
        el("div", { class: "emoji" }, [w.emoji]),
        el("div", { class: "word" }, [w.word]),
        el("div", { class: "ipa" }, [`/${w.ipa}/`]),
        el("div", { class: "cn" }, [w.cn])
      ]);
      grid.append(card);
    }
    container.append(grid);
  }

  // 进入闯关按钮（带进度锁定）
  const allLearned = isChapterFullyLearned(chapter.id, phonemeIds);
  const btnBox = el("div", {
    style: { display: "flex", flexDirection: "column", alignItems: "center", margin: "24px 0", gap: "8px" }
  });

  quizBtn = el("button", {
    class: `btn btn-primary btn-big ${!allLearned ? "btn-disabled" : ""}`,
    disabled: !allLearned,
    onclick: () => {
      if (!isChapterFullyLearned(chapter.id, phonemeIds)) {
        toast("请先学完本章所有音标再闯关哦～");
        return;
      }
      go(`#/quiz/${chapter.id}`);
    }
  }, [allLearned ? "🚀 进入闯关" : "🔒 学完音标后解锁闯关"]);

  quizBtnHint = el("span", {
    style: { fontSize: "13px", color: "#8896A6" }
  }, [allLearned ? "全部音标已学完，开始挑战吧！" : `还有 ${phonemeIds.length - getLearnedPhonemes(chapter.id).length} 个音标未学习`]);

  btnBox.append(quizBtn, quizBtnHint);
  container.append(btnBox);
}

/** 刷新闯关按钮状态（每次学了新音标后调用） */
function refreshQuizLock(chapterId, phonemeIds) {
  if (!quizBtn || !progressLabel || !quizBtnHint) return;
  const learned = getLearnedPhonemes(chapterId);
  const allLearned = isChapterFullyLearned(chapterId, phonemeIds);

  // 更新进度条
  progressLabel.textContent = `📖 已学习 ${learned.length} / ${phonemeIds.length} 个音标`;
  const bar = document.getElementById("learn-progress-bar");
  if (bar) bar.style.width = `${(learned.length / phonemeIds.length) * 100}%`;

  // 更新按钮
  if (allLearned) {
    quizBtn.disabled = false;
    quizBtn.classList.remove("btn-disabled");
    quizBtn.textContent = "🚀 进入闯关";
    quizBtnHint.textContent = "全部音标已学完，开始挑战吧！";
    quizBtnHint.style.color = "#27AE60";
    toast("🎉 全部音标学完了，可以闯关啦！");
  } else {
    quizBtnHint.textContent = `还有 ${phonemeIds.length - learned.length} 个音标未学习`;
  }
}

/** 渲染音标英雄区（轮播）+ 发音规则卡片 */
function renderHero(pageContainer, hero, dots, phonemeIds, chapterId, idx) {
  hero.innerHTML = "";
  const ph = getPhoneme(phonemeIds[idx]);
  if (!ph) return;

  // 浏览即标记为已学习
  markPhonemeLearned(chapterId, phonemeIds[idx]);
  refreshQuizLock(chapterId, phonemeIds);

  // 更新指示点（已学的点用高亮色）
  const learned = getLearnedPhonemes(chapterId);
  [...dots.children].forEach((d, i) => {
    d.classList.toggle("on", i === idx);
    d.style.background = learned.includes(phonemeIds[i]) ? "#27AE60" : "";
  });

  // 音标大字符 + 类型标签
  const typeLabel = ph.type === "long-vowel" ? "长元音"
    : ph.type === "short-vowel" ? "短元音"
    : ph.type === "diphthong" ? "双元音"
    : ph.type === "plosive" ? "爆破音"
    : ph.type === "fricative" ? "摩擦音"
    : ph.type === "affricate" ? "塞擦音"
    : ph.type === "nasal" ? "鼻音"
    : ph.type === "lateral" ? "舌侧音"
    : ph.type === "approximant" ? "近音"
    : "音标";
  hero.append(
    el("div", { class: "ipa-big" }, [ph.ipa]),
    el("div", {
      style: { fontSize: "13px", color: "#8896A6", marginBottom: "4px" }
    }, [typeLabel]),
    el("div", { class: "hint" }, [`💡 ${ph.hint}`])
  );

  // 发音规则卡片（核心功能）
  if (ph.rules) {
    hero.append(el("div", {
      class: "rules-card fade-in",
      style: {
        background: "linear-gradient(135deg, #FFF9E6, #FFF4D5)",
        borderRadius: "12px", padding: "14px 16px", marginTop: "14px",
        border: "1px solid #F5D78E", fontSize: "14px", lineHeight: "1.7",
        color: "#5A4A00"
      }
    }, [
      el("div", {
        style: { fontWeight: "bold", marginBottom: "6px", fontSize: "15px" }
      }, [`🔤 发音规则`]),
      el("div", {}, [ph.rules])
    ]));
  }

  // 常见拼写列表
  if (ph.spellings && ph.spellings.length > 0) {
    hero.append(el("div", {
      style: { marginTop: "10px", fontSize: "13px", color: "#5D6D7E" }
    }, [
      `常见拼写：`,
      ...ph.spellings.map((sp, i) =>
        el("span", {
          style: {
            display: "inline-block", background: "#EBF5FB", borderRadius: "6px",
            padding: "2px 8px", margin: "2px 4px", fontSize: "13px", color: "#1A5276"
          }
        }, [sp])
      )
    ]));
  }

  // 播放按钮组
  const btnRow = el("div", { class: "btn-row", style: { marginTop: "14px" } }, [
    el("button", { class: "btn btn-primary", onclick: async function() {
      if (isPlaying()) return;
      this.classList.add("is-playing");
      if (ph.examples && ph.examples[0]) {
        await playWord(ph.examples[0], parseFloat(rateBtn?.dataset?.rate || 1));
      }
      this.classList.remove("is-playing");
    } }, [`🔊 听发音`]),
    el("button", { class: "btn btn-accent", onclick: () => speakHint(ph.hint) },
      [`🗣️ 读提示`])
  ]);
  hero.append(btnRow);

  // 易混淆音标提示
  if (ph.confusedWith && ph.confusedWith.length > 0) {
    const confusedItems = ph.confusedWith
      .map(id => getPhoneme(id))
      .filter(Boolean);
    if (confusedItems.length > 0) {
      hero.append(el("div", {
        style: {
          marginTop: "10px", padding: "8px 12px", borderRadius: "10px",
          background: "#FFF0F0", border: "1px solid #F5B7B1",
          fontSize: "13px", color: "#922B21"
        }
      }, [
        `⚠️ 易混淆：`,
        ...confusedItems.map(c => `${c.ipa}（${c.hint.slice(0, 15)}…）`).join(" / ")
      ]));
    }
  }

  // 例词展示（点击播放）
  if (ph.examples && ph.examples.length) {
    hero.append(el("div", {
      style: { marginTop: "14px", color: "#5D6D7E", fontSize: "14px" }
    }, ["例词（点击听发音）："]));
    const row = el("div", { class: "btn-row", style: { marginTop: "6px" } });
    for (const ex of ph.examples) {
      row.append(el("button", {
        class: "btn",
        onclick: async function() {
          if (isPlaying()) return;
          this.classList.add("is-playing");
          await playWord(ex, parseFloat(rateBtn?.dataset?.rate || 1));
          this.classList.remove("is-playing");
        }
      }, [ex]));
    }
    hero.append(row);
  }

  // 录音功能区（支持 MediaRecorder 或系统原生录音降级）
  if (isAnyRecordingAvailable()) {
    const useMediaRecorder = isRecordingSupported();
    const recBox = el("div", {
      style: {
        marginTop: "16px", padding: "12px 16px", borderRadius: "12px",
        background: "linear-gradient(135deg, #F0F9FF, #E8F4FD)",
        border: "1px solid #BEE3F8"
      }
    });
    recBox.append(el("div", {
      style: { fontWeight: "bold", fontSize: "14px", marginBottom: "10px", color: "#2C5F7C" }
    }, ["🎙️ 跟读练习（录下你的发音）"]));

    // 录音状态指示
    const statusDot = el("span", {
      style: {
        display: "inline-block", width: "10px", height: "10px",
        borderRadius: "50%", marginRight: "6px", background: "#ccc",
        transition: "background .3s"
      }
    });
    const statusText = el("span", {
      style: { fontSize: "13px", color: "#5D6D7E" }
    }, ["准备录音"]);

    // 录音按钮
    const recBtn = el("button", {
      class: "btn btn-primary",
      style: { background: "#E74C3C", minWidth: "120px" },
      onclick: async () => {
        if (useMediaRecorder) {
          // 使用 MediaRecorder 的完整流程
          if (isRec()) {
            // 停止录音
            recBtn.disabled = true;
            statusText.textContent = "保存中…";
            const blob = await stopRecording();
            if (blob) {
              await saveRecording(chapterId, phonemeIds[idx], blob);
              toast("✅ 录音已保存！");
              statusText.textContent = "已保存，点击回放听听";
              statusDot.style.background = "#27AE60";
              // 显示回放按钮
              playbackBtn.style.display = "";
            } else {
              statusText.textContent = "录音失败，请重试";
              statusDot.style.background = "#ccc";
            }
            recBtn.textContent = "🎤 开始录音";
            recBtn.disabled = false;
          } else {
            // 开始录音
            const ok = await startRecording();
            if (ok) {
              recBtn.textContent = "⏹️ 停止录音";
              statusDot.style.background = "#E74C3C";
              statusDot.style.animation = "pulse 1s infinite";
              statusText.textContent = "正在录音…请发音";
            } else {
              toast("无法启动录音，请允许麦克风权限");
            }
          }
        } else {
          // 降级：调用系统原生录音应用
          recBtn.disabled = true;
          statusText.textContent = "正在打开录音…";
          const blob = await recordWithNativeApp();
          if (blob) {
            await saveRecording(chapterId, phonemeIds[idx], blob);
            toast("✅ 录音已保存！");
            statusText.textContent = "已保存，点击回放听听";
            statusDot.style.background = "#27AE60";
            playbackBtn.style.display = "";
          } else {
            statusText.textContent = "录音已取消";
          }
          recBtn.textContent = "🎤 开始录音";
          recBtn.disabled = false;
        }
      }
    }, ["🎤 开始录音"]);

    // 回放按钮（初始隐藏，检查是否有已存在的录音）
    const playbackBtn = el("button", {
      class: "btn btn-ghost",
      style: { display: "none", color: "#2980B9" },
      onclick: async () => {
        const blob = await getRecording(chapterId, phonemeIds[idx]);
        if (blob) playBlob(blob);
        else toast("还没有录音哦~");
      }
    }, ["▶️ 回放"]);

    // 检查是否已有录音
    getRecording(chapterId, phonemeIds[idx]).then(blob => {
      if (blob) {
        playbackBtn.style.display = "";
        statusDot.style.background = "#27AE60";
        statusText.textContent = "已有录音，点击回放";
        // 显示家长评分
        const score = getRecordingScore(chapterId, phonemeIds[idx]);
        if (score > 0) {
          scoreLabel.textContent = `家长评分：${"⭐".repeat(score)}${"☆".repeat(3 - score)}`;
          scoreLabel.style.display = "";
        }
      }
    });

    // 家长评分显示
    const scoreLabel = el("div", {
      style: { display: "none", marginTop: "6px", fontSize: "13px", color: "#8B6914" }
    });

    recBox.append(
      el("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" } }, [statusDot, statusText]),
      el("div", { class: "btn-row" }, [recBtn, playbackBtn]),
      scoreLabel
    );
    hero.append(recBox);
  }

  // 翻页按钮（左右）
  const nav = el("div", {
    style: { display: "flex", justifyContent: "space-between", marginTop: "14px" }
  }, [
    el("button", {
      class: "btn btn-ghost",
      onclick: () => {
        if (idx > 0) renderHero(pageContainer, hero, dots, phonemeIds, chapterId, idx - 1);
        else toast("这是第一个音标啦~");
      }
    }, ["⬅️ 上一个"]),
    el("span", {
      style: { color: "#8896A6", alignSelf: "center" }
    }, [`${idx + 1} / ${phonemeIds.length}`]),
    el("button", {
      class: "btn btn-ghost",
      onclick: () => {
        if (idx < phonemeIds.length - 1) renderHero(pageContainer, hero, dots, phonemeIds, chapterId, idx + 1);
        else toast("最后一个音标，学完就能闯关啦！");
      }
    }, ["下一个 ➡️"])
  ]);
  hero.append(nav);
}

export function unmount() {
  currentIdx = 0;
  quizBtn = null;
  progressLabel = null;
  quizBtnHint = null;
}
