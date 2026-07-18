// phonemeChart.js —— 音标大全：按类型分组展示全部音标，支持点击发音和录音练习
// 参数 enableRecording 控制是否显示录音功能（独立页面=true，浮窗弹窗=false）

import { el, toast } from "../util.js";
import { loadAll, getAllSync } from "../data.js";
import { playPhoneme, playWord, isPlaying } from "../audio.js";
import { go } from "../router.js";
import {
  isRecordingSupported, isAnyRecordingAvailable, recordWithNativeApp,
  isRecording as isRec,
  startRecording, stopRecording, saveRecording,
  getRecording, getRecordingScore, playBlob
} from "../recorder.js";

const CHART_CHAPTER_ID = "phoneme-chart";
const PRACTICE_PHONEME_ID = "practice";

/** 音标类型分组定义（有序） */
const TYPE_GROUPS = [
  { key: "short-vowel",  label: "短元音",  color: "#5DAEDE", bg: "#EBF5FB" },
  { key: "long-vowel",   label: "长元音",  color: "#2ECC71", bg: "#EAFAF1" },
  { key: "diphthong",    label: "双元音",  color: "#9B59B6", bg: "#F5EEF8" },
  { key: "plosive",      label: "爆破音",  color: "#E74C3C", bg: "#FDEDEC" },
  { key: "fricative",    label: "摩擦音",  color: "#E67E22", bg: "#FEF5E7" },
  { key: "affricate",    label: "塞擦音",  color: "#F39C12", bg: "#FEF9E7" },
  { key: "nasal",        label: "鼻音",    color: "#1ABC9C", bg: "#E8F8F5" },
  { key: "liquid",       label: "舌侧音",  color: "#3498DB", bg: "#EBF5FB" },
  { key: "semi-vowel",   label: "半元音",  color: "#8E44AD", bg: "#F4ECF7" },
];

let enableRecording = true;
let detailPanel = null;  // 音标详情弹出层

/** 路由 mount（独立页面模式，带录音） */
export async function mount(container, params) {
  enableRecording = true;
  await renderChart(container, true);
}

/** 弹窗模式渲染（无录音，无返回按钮） */
export async function renderInPopup(container) {
  enableRecording = false;
  await renderChart(container, false);
}

async function renderChart(container, showHeader) {
  await loadAll();
  const { phonemes } = getAllSync();
  if (!phonemes) {
    container.innerHTML = "<p>音标数据加载失败</p>";
    return;
  }

  // 按类型分组
  const groups = {};
  for (const [id, ph] of Object.entries(phonemes)) {
    const type = ph.type || "other";
    if (!groups[type]) groups[type] = [];
    groups[type].push({ id, ...ph });
  }

  // 标题栏（仅独立页面）
  if (showHeader) {
    const header = el("div", { class: "map-title" }, [
      el("button", { class: "icon-btn", onclick: () => go("#/map") }, ["⬅️"]),
      el("h2", {}, ["🔤 音标大全"]),
      el("span", { style: { fontSize: "13px", color: "#8896A6" } }, [`共 ${Object.keys(phonemes).length} 个音标`])
    ]);
    container.append(header);
    container.append(el("p", {
      style: { textAlign: "center", color: "#5D6D7E", margin: "0 0 16px", fontSize: "14px" }
    }, ["点击音标卡片听发音，展开详情可跟读练习和录音"]));
  }

  // 全局录音栏（固定区域，不随详情面板销毁）
  if (enableRecording && isAnyRecordingAvailable()) {
    container.append(buildRecordingBar());
  }

  // 详情弹出层（复用）
  detailPanel = el("div", { class: "phoneme-detail-panel", hidden: true });
  container.append(detailPanel);

  // 渲染各分类
  for (const group of TYPE_GROUPS) {
    const items = groups[group.key];
    if (!items || items.length === 0) continue;

    const section = el("div", { class: "phoneme-section" });
    section.append(el("div", { class: "phoneme-section-title" }, [
      el("span", {
        style: {
          display: "inline-block", width: "10px", height: "10px",
          borderRadius: "50%", background: group.color, marginRight: "8px"
        }
      }),
      el("span", { style: { fontWeight: "bold", fontSize: "16px", color: group.color } }, [group.label]),
      el("span", { style: { fontSize: "13px", color: "#8896A6", marginLeft: "8px" } }, [`${items.length} 个`])
    ]));

    const grid = el("div", { class: "phoneme-chart-grid" });
    for (const ph of items) {
      const card = el("div", {
        class: "phoneme-card",
        style: { borderLeftColor: group.color },
        onclick: () => handleCardClick(ph, card)
      }, [
        el("div", { class: "phoneme-card-ipa", style: { color: group.color } }, [ph.ipa]),
        el("div", { class: "phoneme-card-hint" }, [ph.hint.slice(0, 10)])
      ]);
      grid.append(card);
    }
    section.append(grid);
    container.append(section);
  }
}

/** 音标卡片点击：发音 + 展开详情 */
async function handleCardClick(ph, cardEl) {
  // 先发音
  if (!isPlaying()) {
    cardEl.classList.add("is-playing");
    await playPhoneme(ph.id, 1, ph.examples?.[0] || null);
    cardEl.classList.remove("is-playing");
  }
  // 展示详情面板
  showDetail(ph);
}

/** 显示音标详情面板（内嵌在页面中） */
function showDetail(ph) {
  if (!detailPanel) return;
  detailPanel.innerHTML = "";
  detailPanel.hidden = false;

  const typeInfo = TYPE_GROUPS.find(g => g.key === ph.type) || { label: "音标", color: "#5DAEDE", bg: "#EBF5FB" };

  // 关闭按钮
  detailPanel.append(el("div", {
    style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }
  }, [
    el("span", { style: { fontSize: "13px", color: "#8896A6" } }, [typeInfo.label]),
    el("button", {
      class: "icon-btn", style: { fontSize: "20px" },
      onclick: () => { detailPanel.hidden = true; }
    }, ["✕"])
  ]));

  // IPA 大字符
  detailPanel.append(el("div", { class: "phoneme-detail-ipa", style: { color: typeInfo.color } }, [ph.ipa]));
  detailPanel.append(el("div", {
    style: { fontSize: "14px", color: "#5D6D7E", marginBottom: "8px" }
  }, [`💡 ${ph.hint}`]));

  // 发音规则
  if (ph.rules) {
    detailPanel.append(el("div", { class: "phoneme-detail-rules" }, [
      el("div", { style: { fontWeight: "bold", marginBottom: "4px", fontSize: "14px" } }, ["🔤 发音规则"]),
      el("div", { style: { fontSize: "13px", lineHeight: "1.7" } }, [ph.rules])
    ]));
  }

  // 常见拼写
  if (ph.spellings && ph.spellings.length > 0) {
    detailPanel.append(el("div", {
      style: { marginTop: "8px", fontSize: "13px", color: "#5D6D7E" }
    }, [
      "常见拼写：",
      ...ph.spellings.map(sp => el("span", {
        style: {
          display: "inline-block", background: "#EBF5FB", borderRadius: "6px",
          padding: "2px 8px", margin: "2px 4px", fontSize: "13px", color: "#1A5276"
        }
      }, [sp]))
    ]));
  }

  // 按钮行：听发音 + 读提示
  const btnRow = el("div", {
    style: { display: "flex", gap: "10px", justifyContent: "center", marginTop: "12px", flexWrap: "wrap" }
  });
  btnRow.append(el("button", {
    class: "btn btn-primary",
    onclick: async function() {
      if (isPlaying()) return;
      this.classList.add("is-playing");
      await playPhoneme(ph.id, 1, ph.examples?.[0] || null);
      this.classList.remove("is-playing");
    }
  }, ["🔊 听发音"]));
  if (ph.examples && ph.examples[0]) {
    btnRow.append(el("button", {
      class: "btn btn-accent",
      onclick: async function() {
        if (isPlaying()) return;
        this.classList.add("is-playing");
        await playWord(ph.examples[0], 0.8);
        this.classList.remove("is-playing");
      }
    }, ["🗣️ 读例词"]));
  }
  detailPanel.append(btnRow);

  // 例词（点击发音）
  if (ph.examples && ph.examples.length > 0) {
    detailPanel.append(el("div", {
      style: { marginTop: "10px", color: "#5D6D7E", fontSize: "13px" }
    }, ["例词（点击听发音）："]));
    const exRow = el("div", {
      style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "4px" }
    });
    for (const ex of ph.examples) {
      exRow.append(el("button", {
        class: "btn", style: { fontSize: "14px", padding: "8px 14px", minHeight: "36px" },
        onclick: async function() {
          if (isPlaying()) return;
          this.classList.add("is-playing");
          await playWord(ex, 0.8);
          this.classList.remove("is-playing");
        }
      }, [ex]));
    }
    detailPanel.append(exRow);
  }

  // 滚动到详情区域
  detailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/** 构建全局录音栏（独立于详情面板，始终可见） */
function buildRecordingBar() {
  const useMediaRecorder = isRecordingSupported();
  const recBox = el("div", { class: "phoneme-rec-bar" });

  const statusDot = el("span", {
    style: {
      display: "inline-block", width: "12px", height: "12px",
      borderRadius: "50%", marginRight: "8px", background: "#ccc",
      transition: "background .3s", flexShrink: "0"
    }
  });
  const statusText = el("span", {
    style: { fontSize: "14px", color: "#5D6D7E", flex: "1" }
  }, ["点击开始，自由练习跟读"]);

  const recBtn = el("button", {
    class: "btn", style: { background: "#E74C3C", color: "#fff", minWidth: "130px", flexShrink: "0" },
    onclick: async () => {
      if (useMediaRecorder) {
        if (isRec()) {
          recBtn.disabled = true;
          statusText.textContent = "保存中…";
          const blob = await stopRecording();
          if (blob) {
            await saveRecording(CHART_CHAPTER_ID, PRACTICE_PHONEME_ID, blob);
            toast("✅ 练习录音已保存！");
            statusText.textContent = "已保存，可以回放或继续练习";
            statusDot.style.background = "#27AE60";
            statusDot.style.animation = "";
            playbackBtn.style.display = "";
          } else {
            statusText.textContent = "保存失败，请重试";
            statusDot.style.background = "#ccc";
            statusDot.style.animation = "";
          }
          recBtn.textContent = "🎤 开始录音";
          recBtn.disabled = false;
        } else {
          const ok = await startRecording();
          if (ok) {
            recBtn.textContent = "⏹️ 停止并保存";
            statusDot.style.background = "#E74C3C";
            statusDot.style.animation = "rec-pulse 1s infinite";
            statusText.textContent = "正在录音…可以自由浏览和跟读";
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
          await saveRecording(CHART_CHAPTER_ID, PRACTICE_PHONEME_ID, blob);
          toast("✅ 练习录音已保存！");
          statusText.textContent = "已保存，可以回放或继续练习";
          statusDot.style.background = "#27AE60";
          statusDot.style.animation = "";
          playbackBtn.style.display = "";
        } else {
          statusText.textContent = "录音已取消";
        }
        recBtn.textContent = "🎤 开始录音";
        recBtn.disabled = false;
      }
    }
  }, ["🎤 开始录音"]);

  const playbackBtn = el("button", {
    class: "btn btn-ghost", style: { display: "none", color: "#2980B9", flexShrink: "0" },
    onclick: async () => {
      const blob = await getRecording(CHART_CHAPTER_ID, PRACTICE_PHONEME_ID);
      if (blob) playBlob(blob);
      else toast("还没有录音哦~");
    }
  }, ["▶️ 回放"]);

  // 家长评分显示
  const scoreLabel = el("span", {
    style: { display: "none", fontSize: "13px", color: "#8B6914", flexShrink: "0" }
  });

  // 检查已有录音
  getRecording(CHART_CHAPTER_ID, PRACTICE_PHONEME_ID).then(blob => {
    if (blob) {
      playbackBtn.style.display = "";
      statusDot.style.background = "#27AE60";
      statusText.textContent = "已有练习录音，可回放";
      const score = getRecordingScore(CHART_CHAPTER_ID, PRACTICE_PHONEME_ID);
      if (score > 0) {
        scoreLabel.textContent = `${"⭐".repeat(score)}${"☆".repeat(3 - score)}`;
        scoreLabel.style.display = "";
      }
    }
  });

  recBox.append(
    el("div", {
      style: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }
    }, [statusDot, statusText, recBtn, playbackBtn, scoreLabel])
  );
  return recBox;
}

export function unmount() {
  detailPanel = null;
}
