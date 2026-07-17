// parent.js —— 家长后台弹窗（管理员登录后进入）

import { el, $, toast } from "../util.js";
import {
  getAllStudentNames, getUserStateByName, changeAdminPassword,
  setUserSettingByName
} from "../store.js";
import { chapterList, loadAll, getPhoneme, getAllSync } from "../data.js";
import { playWord } from "../audio.js";
import {
  getRecordingForUser, playBlob,
  getChapterRecordingMetaForUser, getRecordingScoreForUser,
  scoreRecordingForUser
} from "../recorder.js";

let modalRoot = null;
let mask = null;

/** 打开家长后台模态框（调用前须已完成管理员认证） */
export async function openParentPanel() {
  modalRoot = $("#modal-root");
  if (!modalRoot) return;
  await loadAll();
  renderPanel();
}

function closeModal() {
  if (mask && mask.parentNode) mask.parentNode.removeChild(mask);
  mask = null;
}

/** 随机头像（与 main.js 一致） */
const AVATARS = ["🦊","🐼","🐨","🐯","🦁","🐸","🐵","🐰","🐻","🐶","🦄","🐲"];
function avatarFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATARS[Math.abs(h) % AVATARS.length];
}

async function renderPanel() {
  closeModal();
  mask = el("div", { class: "modal-mask", onclick: (e) => {
    if (e.target === mask) closeModal();
  } });
  const modal = el("div", { class: "modal", style: { maxWidth: "560px" } });
  mask.append(modal);
  modalRoot.append(mask);

  // 标题
  modal.append(el("h3", {}, ["👨‍👩‍👧 家长后台"]));

  // 用户选择器
  const students = getAllStudentNames();
  if (students.length === 0) {
    modal.append(el("p", { style: { color: "#8896A6", marginTop: "16px" } },
      ["还没有任何学生账号，请先在登录界面创建用户。"]));
    const actions = el("div", { class: "actions" }, [
      el("button", { class: "btn btn-primary", onclick: () => closeModal() }, ["关闭"])
    ]);
    modal.append(actions);
    renderAdminSettings(modal);
    return;
  }

  // 用户标签行
  let selectedUser = students[0];
  const userTabRow = el("div", {
    style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px", marginTop: "8px" }
  });

  function renderUserTabs() {
    userTabRow.innerHTML = "";
    students.forEach(name => {
      const isActive = name === selectedUser;
      const btn = el("button", {
        class: isActive ? "btn btn-primary" : "btn",
        style: { fontSize: "13px", padding: "8px 14px", minHeight: "36px" },
        onclick: () => {
          selectedUser = name;
          renderUserTabs();
          renderContentTabs();
        }
      }, [`${avatarFor(name)} ${name}`]);
      userTabRow.append(btn);
    });
  }
  renderUserTabs();
  modal.append(userTabRow);

  // 内容 Tab 切换：学习报告 / 录音检查
  const tabRow = el("div", {
    style: { display: "flex", gap: "8px", marginBottom: "12px" }
  });
  const tabReport = el("button", { class: "btn btn-primary", style: { flex: "1" } }, ["📊 学习报告"]);
  const tabRecord = el("button", { class: "btn", style: { flex: "1" } }, ["🎙️ 录音检查"]);
  tabRow.append(tabReport, tabRecord);
  modal.append(tabRow);

  const content = el("div", {});
  modal.append(content);

  function renderContentTabs() {
    tabReport.onclick = () => {
      tabReport.className = "btn btn-primary"; tabReport.style.flex = "1";
      tabRecord.className = "btn";             tabRecord.style.flex = "1";
      renderReportTab(content, selectedUser);
    };
    tabRecord.onclick = () => {
      tabRecord.className = "btn btn-primary"; tabRecord.style.flex = "1";
      tabReport.className = "btn";             tabReport.style.flex = "1";
      renderRecordTab(content, selectedUser);
    };
    // 默认显示学习报告
    tabReport.className = "btn btn-primary"; tabReport.style.flex = "1";
    tabRecord.className = "btn";             tabRecord.style.flex = "1";
    renderReportTab(content, selectedUser);
  }
  renderContentTabs();

  // 管理员设置区
  renderAdminSettings(modal);

  // 操作按钮
  const actions = el("div", { class: "actions" }, [
    el("button", { class: "btn", onclick: () => {
      // 导出所有用户数据
      const allData = {};
      students.forEach(name => { allData[name] = getUserStateByName(name); });
      const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `linger-backup-all-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("✅ 全部用户数据已导出");
    } }, ["💾 导出全部"]),
    el("button", { class: "btn btn-primary", onclick: () => closeModal() }, ["关闭"])
  ]);
  modal.append(actions);
}

/** 管理员设置（修改密码） */
function renderAdminSettings(modal) {
  const section = el("div", { style: { marginTop: "16px", borderTop: "1px solid #E5EEF7", paddingTop: "12px" } });
  section.append(el("h4", {}, ["⚙️ 管理员设置"]));

  section.append(makeSettingRow("修改管理员密码",
    el("div", { style: { display: "flex", gap: "8px" } }, [
      el("input", {
        type: "password", placeholder: "输入新密码", maxlength: "30",
        style: { flex: "1", padding: "10px 12px", border: "1px solid #E5EEF7", borderRadius: "10px", background: "#F7FAFF" }
      }),
      el("button", {
        class: "btn btn-primary",
        style: { minWidth: "60px", minHeight: "40px", fontSize: "13px" },
        onclick: function() {
          const input = this.parentNode.querySelector("input");
          const pwd = input.value.trim();
          if (!pwd) { toast("请输入新密码"); return; }
          if (pwd.length < 4) { toast("密码至少 4 位"); return; }
          changeAdminPassword(pwd);
          input.value = "";
          toast("✅ 密码已修改");
        }
      }, ["确认"])
    ])
  ));
  modal.append(section);
}

/** Tab1：学习报告（指定用户） */
function renderReportTab(content, username) {
  content.innerHTML = "";
  const s = getUserStateByName(username);

  content.append(el("h4", { style: { marginTop: "4px" } }, [`📊 ${username} 的学习报告`]));
  const list = chapterList();
  for (const ch of list) {
    const st = s.stats.byChapter[ch.id];
    const stars = s.stars[ch.id] || 0;
    const unlocked = s.unlocked.includes(ch.id);
    const right = st && st.total > 0
      ? `正确率 ${Math.round((st.correct / st.total) * 100)}% (${st.correct}/${st.total})`
      : "未尝试";
    content.append(el("div", { class: "stats-row" }, [
      el("span", {}, [`${unlocked ? "🔓" : "🔒"} ${ch.emoji} ${ch.title}`]),
      el("span", {}, [`⭐${stars} · ${right}`])
    ]));
  }

  // 错题本
  content.append(el("h4", { style: { marginTop: "16px" } }, [`📖 错题本（${s.wrongBook.length} 条）`]));
  if (s.wrongBook.length === 0) {
    content.append(el("div", { style: { color: "#8896A6", fontSize: "13px" } },
      ["暂无错题，太棒了！"]));
  } else {
    for (const item of s.wrongBook.slice(0, 20)) {
      const due = item.nextDue <= Date.now();
      content.append(el("div", { class: "stats-row" }, [
        el("span", {}, [`${due ? "🔴" : "⏳"} ${item.key}`]),
        el("span", { style: { fontSize: "12px", color: "#8896A6" } }, [`错误 ${item.retryCount || 0} 次`])
      ]));
    }
  }

  // 今日使用时长
  const usedMin = Math.round((s.todayUsedSec || 0) / 60);
  content.append(el("div", { class: "stats-row", style: { marginTop: "12px" } }, [
    el("span", {}, ["⏱️ 今日学习时长"]),
    el("span", {}, [`${usedMin} 分钟`])
  ]));

  // 设置区（对该用户的设置）
  content.append(el("h4", { style: { marginTop: "16px" } }, ["⚙️ 该用户设置"]));
  // 朗读语速（可编辑）
  const rateOptions = [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2];
  const rateSelect = el("select", {
    style: { padding: "10px 12px", border: "1px solid #E5EEF7", borderRadius: "10px", background: "#F7FAFF", fontSize: "15px" },
    onchange: function() {
      const val = parseFloat(this.value);
      setUserSettingByName(username, "ttsRate", val);
      toast(`✅ 已将 ${username} 的朗读语速设为 ${val} ×`);
    }
  });
  for (const rate of rateOptions) {
    const opt = el("option", { value: rate }, [`${rate} ×`]);
    if (rate === s.settings.ttsRate) opt.selected = true;
    rateSelect.append(opt);
  }
  if (!rateOptions.includes(s.settings.ttsRate)) {
    const opt = el("option", { value: s.settings.ttsRate, selected: true }, [`${s.settings.ttsRate} ×（自定义）`]);
    rateSelect.append(opt);
  }
  content.append(makeSettingRow("朗读语速", rateSelect));

  // 每日限时（可编辑）
  const limitOptions = [10, 15, 20, 25, 30, 45, 60, 90, 120];
  const limitSelect = el("select", {
    style: { padding: "10px 12px", border: "1px solid #E5EEF7", borderRadius: "10px", background: "#F7FAFF", fontSize: "15px" },
    onchange: function() {
      const val = parseInt(this.value, 10);
      setUserSettingByName(username, "dailyLimitMin", val);
      toast(`✅ 已将 ${username} 的每日限时设为 ${val} 分钟`);
    }
  });
  for (const min of limitOptions) {
    const opt = el("option", { value: min }, [`${min} 分钟`]);
    if (min === s.settings.dailyLimitMin) opt.selected = true;
    limitSelect.append(opt);
  }
  // 若当前值不在预设列表中，补一个自定义项
  if (!limitOptions.includes(s.settings.dailyLimitMin)) {
    const opt = el("option", { value: s.settings.dailyLimitMin, selected: true }, [`${s.settings.dailyLimitMin} 分钟（自定义）`]);
    limitSelect.append(opt);
  }
  content.append(makeSettingRow("每日限时", limitSelect));
}

/** Tab2：录音检查 + 打分（指定用户） */
function renderRecordTab(content, username) {
  content.innerHTML = "";
  content.append(el("h4", { style: { marginTop: "4px" } }, [`🎙️ ${username} 的录音检查`]));

  const s = getUserStateByName(username);
  const list = chapterList();
  const { phonemes } = getAllSync();

  for (const ch of list) {
    if (!s.unlocked.includes(ch.id)) continue;
    const phonemeIds = ch.phonemes || [];
    if (phonemeIds.length === 0) continue;

    const meta = getChapterRecordingMetaForUser(username, ch.id);
    const recCount = meta.length;
    const scoredCount = meta.filter(m => m.score > 0).length;

    const card = el("div", {
      style: {
        marginBottom: "10px", borderRadius: "12px", overflow: "hidden",
        border: `2px solid ${ch.color}44`, background: ch.color + "0D"
      }
    });

    const body = el("div", { style: { display: "none", padding: "0 14px 14px" } });

    const header = el("div", {
      style: {
        padding: "12px 14px", cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "space-between"
      },
      onclick: () => { body.style.display = body.style.display === "none" ? "block" : "none"; }
    }, [
      el("span", { style: { fontWeight: "bold", fontSize: "15px" } },
        [`${ch.emoji} ${ch.title}`]),
      el("span", { style: { fontSize: "13px", color: "#5D6D7E" } },
        [recCount > 0 ? `${recCount} 条录音 · ${scoredCount} 已评分` : "暂无录音"])
    ]);

    // 加载每个音标的录音
    for (const pid of phonemeIds) {
      const ph = getPhoneme(pid);
      if (!ph) continue;
      const hasRec = meta.some(m => m.phonemeId === pid);
      const score = getRecordingScoreForUser(username, ch.id, pid);

      const row = el("div", {
        style: {
          display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap",
          padding: "10px 0", borderBottom: "1px solid #eee"
        }
      });

      // 音标标签
      row.append(el("span", {
        style: {
          fontFamily: "var(--font-ipa)", fontSize: "20px", fontWeight: "bold",
          minWidth: "40px", color: ch.color
        }
      }, [ph.ipa]));
      row.append(el("span", {
        style: { fontSize: "12px", color: "#8896A6", minWidth: "60px" }
      }, [ph.hint.slice(0, 12) + "…"]));

      if (hasRec) {
        // 播放录音按钮
        row.append(el("button", {
          class: "btn", style: { minWidth: "48px", minHeight: "36px", fontSize: "13px", padding: "4px 10px" },
          onclick: async () => {
            const blob = await getRecordingForUser(username, ch.id, pid);
            if (blob) playBlob(blob);
            else toast("找不到录音文件");
          }
        }, ["▶️ 听录音"]));

        // 听参考发音
        if (ph.examples && ph.examples[0]) {
          row.append(el("button", {
            class: "btn btn-ghost", style: { minWidth: "48px", minHeight: "36px", fontSize: "13px", padding: "4px 10px" },
            onclick: () => playWord(ph.examples[0], 0.8)
          }, ["🔊 参考"]));
        }

        // 打分按钮（1-3 星）
        const starBox = el("div", { style: { display: "flex", gap: "2px", marginLeft: "auto" } });
        for (let star = 1; star <= 3; star++) {
          const btn = el("button", {
            style: {
              background: "transparent", border: "none", fontSize: "22px", cursor: "pointer",
              color: star <= score ? "#F7B801" : "#D5DBE3",
              transition: "color .2s, transform .15s"
            },
            onclick: () => {
              scoreRecordingForUser(username, ch.id, pid, star);
              toast(`已给 ${username} 的 /${ph.ipa}/ 打 ${star} 星`);
              [...starBox.children].forEach((b, i) => {
                b.style.color = (i < star) ? "#F7B801" : "#D5DBE3";
              });
            }
          }, [star <= score ? "⭐" : "☆"]);
          starBox.append(btn);
        }
        row.append(starBox);
      } else {
        row.append(el("span", {
          style: { fontSize: "13px", color: "#BDC3C7", marginLeft: "auto" }
        }, ["未录音"]));
      }

      body.append(row);
    }

    card.append(header, body);
    content.append(card);
  }

  // 音标大全录音（phoneme-chart）
  const chartMeta = getChapterRecordingMetaForUser(username, "phoneme-chart");
  if (chartMeta.length > 0) {
    const { phonemes } = getAllSync();
    const chartScored = chartMeta.filter(m => m.score > 0).length;
    const chartCard = el("div", {
      style: {
        marginBottom: "10px", borderRadius: "12px", overflow: "hidden",
        border: "2px solid #5DAEDE44", background: "#5DAEDE0D"
      }
    });
    const chartBody = el("div", { style: { display: "none", padding: "0 14px 14px" } });
    const chartHeader = el("div", {
      style: {
        padding: "12px 14px", cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "space-between"
      },
      onclick: () => { chartBody.style.display = chartBody.style.display === "none" ? "block" : "none"; }
    }, [
      el("span", { style: { fontWeight: "bold", fontSize: "15px" } }, ["🔤 音标大全"]),
      el("span", { style: { fontSize: "13px", color: "#5D6D7E" } },
        [`${chartMeta.length} 条录音 · ${chartScored} 已评分`])
    ]);

    for (const item of chartMeta) {
      const ph = phonemes[item.phonemeId];
      const isPractice = item.phonemeId === "practice";
      if (!ph && !isPractice) continue;
      const score = getRecordingScoreForUser(username, "phoneme-chart", item.phonemeId);
      const row = el("div", {
        style: {
          display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap",
          padding: "10px 0", borderBottom: "1px solid #eee"
        }
      });

      // 显示名称：自由练习或音标符号
      if (isPractice) {
        row.append(el("span", {
          style: { fontSize: "15px", fontWeight: "bold", minWidth: "70px", color: "#5DAEDE" }
        }, ["🎙️ 自由练习"]));
      } else {
        row.append(el("span", {
          style: { fontFamily: "var(--font-ipa)", fontSize: "20px", fontWeight: "bold", minWidth: "40px", color: "#5DAEDE" }
        }, [ph.ipa]));
        row.append(el("span", {
          style: { fontSize: "12px", color: "#8896A6", minWidth: "60px" }
        }, [ph.hint.slice(0, 12) + "…"]));
      }

      row.append(el("button", {
        class: "btn", style: { minWidth: "48px", minHeight: "36px", fontSize: "13px", padding: "4px 10px" },
        onclick: async () => {
          const blob = await getRecordingForUser(username, "phoneme-chart", item.phonemeId);
          if (blob) playBlob(blob);
          else toast("找不到录音文件");
        }
      }, ["▶️ 听录音"]));

      if (ph && ph.examples && ph.examples[0]) {
        row.append(el("button", {
          class: "btn btn-ghost", style: { minWidth: "48px", minHeight: "36px", fontSize: "13px", padding: "4px 10px" },
          onclick: () => playWord(ph.examples[0], 0.8)
        }, ["🔊 参考"]));
      }

      const starBox = el("div", { style: { display: "flex", gap: "2px", marginLeft: "auto" } });
      for (let star = 1; star <= 3; star++) {
        const labelName = isPractice ? "自由练习" : `/${ph.ipa}/`;
        const btn = el("button", {
          style: {
            background: "transparent", border: "none", fontSize: "22px", cursor: "pointer",
            color: star <= score ? "#F7B801" : "#D5DBE3",
            transition: "color .2s, transform .15s"
          },
          onclick: () => {
            scoreRecordingForUser(username, "phoneme-chart", item.phonemeId, star);
            toast(`已给 ${username} 的${labelName}打 ${star} 星`);
            [...starBox.children].forEach((b, i) => {
              b.style.color = (i < star) ? "#F7B801" : "#D5DBE3";
            });
          }
        }, [star <= score ? "⭐" : "☆"]);
        starBox.append(btn);
      }
      row.append(starBox);
      chartBody.append(row);
    }

    chartCard.append(chartHeader, chartBody);
    content.append(chartCard);
  }

  // 若无任何录音且无解锁章节
  if (content.children.length === 1 && chartMeta.length === 0) {
    content.append(el("div", { style: { color: "#8896A6", fontSize: "14px", marginTop: "12px" } },
      [`${username} 还没有解锁任何章节，让 ta 先去地图学习吧~`]));
  }
}

function makeSettingRow(label, control) {
  return el("div", { class: "field" }, [
    el("label", {}, [label]),
    control
  ]);
}
