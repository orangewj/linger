// stickers.js —— 贴纸册视图

import { el } from "../util.js";
import { getState } from "../store.js";
import { chapterList, loadAll } from "../data.js";

const STICKER_EMOJI = {
  sticker_seedling: "🌱",
  sticker_dolphin:  "🐬",
  sticker_rainbow:  "🌈",
  sticker_leaf:     "🍃",
  sticker_boom:     "💥",
  sticker_snake:    "🐍",
  sticker_bolt:     "⚡",
  sticker_nose:     "👃",
  sticker_dragon:   "🐉",
  sticker_puzzle:   "🧩",
  sticker_music:    "🎵",
  sticker_crown:    "👑"
};

export async function mount(container) {
  await loadAll();
  const s = getState();
  const owned = new Set(s.stickers);
  const all = chapterList().map(c => ({
    id: c.reward,
    from: c.title
  }));

  container.append(el("div", { class: "map-title" }, [
    el("h2", {}, [`🏆 我的贴纸册`]),
    el("span", { class: "hint" }, [`已收集 ${owned.size}/${all.length}`])
  ]));

  const grid = el("div", { class: "sticker-grid" });
  for (const s of all) {
    const isOwned = owned.has(s.id);
    grid.append(el("div", {
      class: `sticker ${isOwned ? "owned" : ""}`,
      title: s.from
    }, [STICKER_EMOJI[s.id] || "❓"]));
  }
  container.append(grid);

  if (owned.size === all.length && all.length > 0) {
    container.append(el("div", {
      style: { textAlign: "center", marginTop: "24px", fontSize: "22px" }
    }, ["🎉🎊 全部收集完成！🎊🎉"]));
  } else {
    container.append(el("p", {
      style: { textAlign: "center", color: "#8896A6", marginTop: "20px", fontSize: "13px" }
    }, ["每通过一关（≥1 星）即可解锁一张贴纸，继续加油！"]));
  }
}

export function unmount() {}
