// result.js —— 结算视图：展示闯关成绩、星星、贴纸、解锁下一章

import { $, el, toast, sleep } from "../util.js";
import { getChapter, chapterList, loadAll } from "../data.js";
import {
  getState, recordChapterResult, unlockNext, grantSticker, resetLearnedPhonemes
} from "../store.js";
import { go } from "../router.js";
import { sfxBoss } from "../audio.js";

export async function mount(container, params) {
  await loadAll();
  const c = +params.c || 0;
  const t = +params.t || 10;
  const chapter = getChapter(params.chapterId);
  if (!chapter) { container.innerHTML = `<p>章节不存在。</p>`; return; }

  // 记录成绩、解锁下一章、发放贴纸
  const { stars, bestStars, gained } = recordChapterResult(chapter.id, c, t);
  const nextId = unlockNext(chapterList().map(x => x.id), chapter.id);
  const newSticker = (stars >= 1) ? grantSticker(chapter.reward) : false;

  // 不满 3 星：重置本章音标学习进度，强制再学一遍
  if (bestStars < 3) {
    resetLearnedPhonemes(chapter.id);
  }

  // 标题与动画
  let headline = "继续加油！";
  let emoji = "💪";
  if (stars === 3) { headline = "太厉害了！满分通关 🎉"; emoji = "🏆"; sfxBoss(); }
  else if (stars === 2) { headline = "很棒！再接再厉"; emoji = "🎊"; }
  else if (stars === 1) { headline = "过关啦！下次冲刺更高星"; emoji = "✨"; }
  else { headline = "差一点点，再练一练吧"; emoji = "🌱"; }

  const hero = el("div", { class: "result-hero fade-in" }, [
    el("div", { class: "emoji" }, [emoji]),
    el("h2", { style: { marginTop: "8px" } }, [headline]),
    el("div", { style: { color: "#5D6D7E", marginTop: "4px" } },
      [`答对 ${c} / ${t} 题，正确率 ${Math.round((c / t) * 100)}%`]),
    el("div", { class: "result-stars", id: "result-stars" })
  ]);
  container.append(hero);

  // 星星点亮动画（逐个）
  const starsBox = $("#result-stars", container);
  [0, 1, 2].forEach((i) => {
    const s = el("span", { class: "star" }, ["⭐"]);
    starsBox.append(s);
    if (i < bestStars) {
      setTimeout(() => s.classList.add("on"), 300 + i * 350);
    }
  });

  // 奖励信息
  const rewards = el("div", { class: "quiz-card", style: { marginTop: "14px" } }, [
    el("h3", {}, ["🎁 本次奖励"])
  ]);
  if (gained > 0) {
    rewards.append(el("div", { style: { marginTop: "6px" } },
      [`🎵 新增 ${gained} 个音符，可以喂小恐龙！`]));
  }
  if (newSticker) {
    rewards.append(el("div", { style: { marginTop: "6px" } },
      [`🏆 解锁贴纸：${chapter.reward.replace("sticker_", "")}`]));
  }
  if (nextId) {
    const next = getChapter(nextId);
    rewards.append(el("div", { style: { marginTop: "6px", color: "var(--c-success)" } },
      [`🔓 已解锁下一关：${next?.emoji} ${next?.title}`]));
  }
  container.append(rewards);

  // 操作按钮
  const btnStyle = { display: "flex", gap: "12px", justifyContent: "center", marginTop: "20px", flexWrap: "wrap" };
  const actions = el("div", { style: btnStyle });

  // 满星时显示「再次闯关」快捷入口
  if (bestStars >= 3) {
    actions.append(el("button", { class: "btn btn-primary", onclick: () => go(`#/quiz/${chapter.id}`) },
      [`🔁 再次闯关`]));
  }

  // 再学一遍（始终显示）
  actions.append(el("button", { class: "btn btn-ghost", onclick: () => go(`#/lesson/${chapter.id}`) },
    [`📖 再学一遍`]));

  // 下一关 / 回到地图
  if (nextId) {
    actions.append(el("button", { class: "btn btn-accent", onclick: () => go(`#/lesson/${nextId}`) },
      [`➡️ 下一关`]));
  } else {
    actions.append(el("button", { class: "btn btn-accent", onclick: () => go("#/map") },
      [`🗺️ 回到地图`]));
  }
  container.append(actions);
}

export function unmount() {}
