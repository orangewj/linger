// dino.js —— 小恐龙养成视图

import { $, el, toast } from "../util.js";
import { getState, setState } from "../store.js";

// 升级所需音符
const LEVEL_REQ = [5, 15, 30, 50, 80, 120, 200];
// 等级对应皮肤
const SKINS = ["🦖", "🦕", "🐲", "🐉", "🐊", "🐢", "🐍", "🐾"];

export async function mount(container) {
  container.append(el("div", { class: "map-title" }, [
    el("h2", {}, ["🦕 我的小恐龙"])
  ]));

  render(container);
}

function render(container) {
  const body = $("#dino-body", container) || el("div", { id: "dino-body" });
  body.innerHTML = "";

  const s = getState().dino;
  const lvl = s.level || 1;
  const food = s.food || 0;
  const need = LEVEL_REQ[lvl - 1] ?? 999;
  const skin = SKINS[lvl - 1] ?? "🦕";

  const page = el("div", { class: "dino-page fade-in" }, [
    el("div", { class: "dino" }, [skin]),
    el("div", { class: "level" }, [`等级 ${lvl} · ${levelName(lvl)}`]),
    el("div", { class: "dino-progress" }, [
      el("div", { style: { width: `${Math.min(100, (food / need) * 100)}%` } })
    ]),
    el("div", { style: { color: "#8896A6", fontSize: "14px" } },
      [`当前 ${food} 个音符，升级到下一关还需要 ${Math.max(0, need - food)} 个`])
  ]);
  body.append(page);

  // 喂食按钮
  if (food >= need) {
    body.append(el("div", { style: { textAlign: "center", marginTop: "16px" } }, [
      el("button", { class: "btn btn-accent btn-big", onclick: () => {
        const ns = getState();
        ns.dino.food -= need;
        ns.dino.level += 1;
        setState({}); // 触发持久
        toast(`🎉 小恐龙升到 ${ns.dino.level} 级！`);
        render(container);
      } }, [`🎵 升级！`])
    ]));
  }

  body.append(el("p", {
    style: { textAlign: "center", color: "#8896A6", marginTop: "24px", fontSize: "13px", maxWidth: "400px", marginLeft: "auto", marginRight: "auto" }
  }, ["每闯一关获得的星星数，都会变成 1 个音符喂给小恐龙。继续闯关，看它成长吧！"]));

  if (!container.contains(body)) container.append(body);
}

function levelName(l) {
  const names = ["小恐龙宝宝", "小恐龙少年", "小恐龙勇士", "小恐龙骑士", "小恐龙领主", "小恐龙王子", "恐龙王"];
  return names[l - 1] || "恐龙王";
}

export function unmount() {}
