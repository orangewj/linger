// map.js —— 主地图视图：显示 12 章星球卡片

import { el, $, onLongPress } from "../util.js";
import { chapterList, loadAll } from "../data.js";
import { getState, getDueReviews, isOverDailyLimit } from "../store.js";
import { go } from "../router.js";
import { openParentPanel } from "./parent.js";

export async function mount(container) {
  await loadAll();
  const s = getState();
  const list = chapterList();

  // 顶部每日提示
  if (isOverDailyLimit()) {
    container.append(el("div", { class: "toast inline-warn fade-in" },
      ["⏰ 今天学习时长已超 15 分钟，眼睛要休息啦！明天再来闯关吧~"]));
  }
  const reviewCount = getDueReviews().length;
  if (reviewCount > 0) {
    const box = el("div", { class: "review-banner fade-in" }, [
      el("span", {}, [`🔔 今日复习盒有 ${reviewCount} 个词等你再挑战`]),
      el("button", { class: "btn btn-primary", onclick: () => go(`#/review`) }, ["现在复习"])
    ]);
    container.append(box);
  }

  const title = el("div", { class: "map-title" }, [
    el("h2", {}, ["🗺️ 音标星球地图"]),
    el("span", { class: "hint" }, [`已收集 ${totalStars(s)} ⭐`])
  ]);
  container.append(title);

  const grid = el("div", { class: "map-grid" });
  for (const ch of list) {
    const unlocked = s.unlocked.includes(ch.id);
    const stars    = s.stars[ch.id] || 0;
    const done     = stars >= 3;
    const card = el("div", {
      class: `planet-card ${!unlocked ? "locked" : ""} ${done ? "done" : ""}`,
      style: unlocked ? { background: ch.color + "22", borderColor: ch.color + "88" } : {},
      onclick: () => {
        if (!unlocked) return;
        go(`#/lesson/${ch.id}`);
      }
    }, [
      !unlocked ? el("span", { class: "lock-badge" }, ["🔒"]) : null,
      el("div", { class: "planet-emoji" }, [ch.emoji]),
      el("div", { class: "planet-title" }, [ch.title]),
      el("div", { class: "planet-sub" },   [ch.phonemes?.length ? `${ch.phonemes.length} 个音标` : "综合章"]),
      stars > 0 ? el("div", { class: "planet-stars" }, [
        ...[0,1,2].map(i => i < stars ? "⭐" : "☆")
      ]) : el("div", { class: "planet-stars", style: { color: "#ccc" } }, ["☆ ☆ ☆"])
    ]);
    grid.append(card);
  }
  container.append(grid);

  // 长按标题 5 秒进入家长后台
  onLongPress($("h2", container), 5000, () => openParentPanel());

  // 底部使用建议
  container.append(el("p", {
    style: { textAlign: "center", color: "#8896A6", marginTop: "24px", fontSize: "13px" }
  }, ["💡 提示：长按标题 5 秒进入家长后台"]));
}

function totalStars(s) {
  return Object.values(s.stars).reduce((a, b) => a + b, 0);
}

export function unmount() {}
