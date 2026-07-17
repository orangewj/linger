// quiz.js —— 闯关视图：展示题目、即时反馈、跳转结算

import { el, toast, vibrate, sleep } from "../util.js";
import { getChapter, loadAll, getAllSync } from "../data.js";
import { playWord, sfxCorrect, sfxWrong, sfxBoss, isPlaying } from "../audio.js";
import { buildQuiz, checkAnswer, recordWrong, recordPassed } from "../engine.js";
import { go } from "../router.js";

let quiz = [];
let cursor = 0;
let correct = 0;
let chapterId = null;
let bodyEl = null;
let numEl = null;
let progressBar = null;

export async function mount(container, params) {
  await loadAll();
  const { phonemes, words } = getAllSync();
  const chapter = getChapter(params.chapterId);
  if (!chapter) { container.innerHTML = `<p>章节不存在。</p>`; return; }

  chapterId = chapter.id;
  quiz = buildQuiz(chapter, phonemes, words, { count: 10 });
  cursor = 0;
  correct = 0;

  numEl = el("span", { class: "hint" }, ["1/10"]);
  container.append(el("div", { class: "map-title" }, [
    el("button", { class: "icon-btn", onclick: () => {
      if (confirm("退出闯关？当前进度不保存")) go("#/map");
    } }, ["⬅️"]),
    el("h2", {}, [`${chapter.emoji} 闯关：${chapter.title}`]),
    numEl
  ]));

  const progressWrap = el("div", { class: "quiz-progress" }, [
    progressBar = el("div", { style: { width: "0%" } })
  ]);
  container.append(progressWrap);

  bodyEl = el("div", { id: "quiz-body" });
  container.append(bodyEl);

  renderQuestion(container);
}

async function renderQuestion(container) {
  if (!bodyEl) return;
  bodyEl.innerHTML = "";

  if (cursor >= quiz.length) {
    sfxBoss();
    go(`#/result/${chapterId}?c=${correct}&t=${quiz.length}`);
    return;
  }

  if (numEl) numEl.textContent = `${cursor + 1}/${quiz.length}`;
  if (progressBar) progressBar.style.width = `${(cursor / quiz.length) * 100}%`;

  const q = quiz[cursor];
  if (!q) { cursor++; renderQuestion(container); return; }

  switch (q.type) {
    case "listen-choose-phoneme":  return renderListenChoosePhoneme(bodyEl, q, container);
    case "look-choose-word":       return renderLookChooseWord(bodyEl, q, container);
    case "compare-pair":           return renderComparePair(bodyEl, q, container);
    case "spell-phonemes":         return renderSpellPhonemes(bodyEl, q, container);
    case "mystery-word":           return renderMysteryWord(bodyEl, q, container);
    default:
      bodyEl.append(el("p", {}, ["未知题型"]));
  }
}

/** 提交答案，反馈 */
function submitAnswer(q, input) {
  const res = checkAnswer(q, input);
  if (res.correct) {
    correct++;
    sfxCorrect();
    recordPassed(q);
  } else {
    sfxWrong();
    vibrate([60, 40, 60]);
    recordWrong(q);
  }
  return res;
}

/** 题型 1：听音选标 */
async function renderListenChoosePhoneme(body, q, container) {
  const card = el("div", { class: "quiz-card fade-in" }, [
    el("div", { class: "quiz-question" }, [q.prompt]),
    el("div", { class: "quiz-focus" }, [q.word]),
    el("button", {
      class: "btn btn-primary", style: { margin: "0 auto", display: "block" },
      onclick: async function() {
        if (isPlaying()) return;
        this.classList.add("is-playing");
        await playWord(q.word, 0.8);
        this.classList.remove("is-playing");
      }
    }, ["🔊 再听一次"])
  ]);
  const choices = el("div", { class: "quiz-choices" });
  const btns = q.choices.map(ch => {
    const btn = el("button", { class: "choice" }, [
      el("span", { class: "ipa", style: { fontSize: "28px" } }, [ch.ipa])
    ]);
    btn.onclick = async () => {
      btns.forEach(b => b.classList.add("disabled"));
      const res = submitAnswer(q, ch.id);
      btn.classList.add(res.correct ? "correct" : "wrong");
      if (!res.correct) {
        const correctIdx = q.choices.findIndex(x => x.correct);
        btns[correctIdx]?.classList.add("correct");
        await playWord(q.word, 0.75);
      }
      await sleep(1200);
      cursor++;
      renderQuestion(container);
    };
    return btn;
  });
  choices.append(...btns);
  card.append(choices);
  body.append(card);
  await playWord(q.word, 0.8);
}

/** 题型 2：看标选词 */
async function renderLookChooseWord(body, q, container) {
  const card = el("div", { class: "quiz-card fade-in" }, [
    el("div", { class: "quiz-question" }, [q.prompt]),
    el("div", { class: "quiz-focus ipa" }, [q.focus]),
    el("button", {
      class: "btn btn-primary", style: { margin: "0 auto", display: "block" },
      onclick: async function() {
        if (isPlaying()) return;
        this.classList.add("is-playing");
        await playWord(q.answer, 0.8);
        this.classList.remove("is-playing");
      }
    }, ["🔊 听一下提示音"])
  ]);
  const choices = el("div", { class: "quiz-choices" });
  const btns = q.choices.map(ch => {
    const btn = el("button", { class: "choice" }, [
      el("span", { style: { fontSize: "40px" } }, [ch.emoji]),
      el("span", { class: "sub" }, [ch.word])
    ]);
    btn.onclick = async () => {
      btns.forEach(b => b.classList.add("disabled"));
      const res = submitAnswer(q, ch.word);
      btn.classList.add(res.correct ? "correct" : "wrong");
      if (!res.correct) {
        const correctIdx = q.choices.findIndex(x => x.correct);
        btns[correctIdx]?.classList.add("correct");
      }
      await sleep(1200);
      cursor++;
      renderQuestion(container);
    };
    return btn;
  });
  choices.append(...btns);
  card.append(choices);
  body.append(card);
}

/** 题型 3：辨音对比 */
async function renderComparePair(body, q, container) {
  const card = el("div", { class: "quiz-card fade-in" }, [
    el("div", { class: "quiz-question" }, [q.prompt]),
    el("div", { class: "quiz-focus" }, [`${q.wordA} ↔ ${q.wordB}`]),
    el("button", {
      class: "btn btn-accent", style: { margin: "0 auto", display: "block" },
      onclick: async function() {
        if (isPlaying()) return;
        this.classList.add("is-playing");
        await playWord(q.wordA, 0.8); await sleep(400); await playWord(q.wordB, 0.8);
        this.classList.remove("is-playing");
      }
    }, ["🔊 连播两次"])
  ]);
  const choices = el("div", { class: "quiz-choices" });
  const sameBtn = el("button", { class: "choice" }, ["✅ 相同"]);
  const diffBtn = el("button", { class: "choice" }, ["❌ 不同"]);
  const pick = async (value) => {
    sameBtn.classList.add("disabled");
    diffBtn.classList.add("disabled");
    const res = submitAnswer(q, value);
    (value === "same" ? sameBtn : diffBtn).classList.add(res.correct ? "correct" : "wrong");
    const correctBtn = q.answer === "same" ? sameBtn : diffBtn;
    if (!res.correct) correctBtn.classList.add("correct");
    await sleep(1200);
    cursor++;
    renderQuestion(container);
  };
  sameBtn.onclick = () => pick("same");
  diffBtn.onclick = () => pick("different");
  choices.append(sameBtn, diffBtn);
  card.append(choices);
  body.append(card);
  await playWord(q.wordA, 0.8);
  await sleep(400);
  await playWord(q.wordB, 0.8);
}

/** 题型 4：音标拼词 */
function renderSpellPhonemes(body, q, container) {
  const picked = [];
  const slotsBox = el("div", { class: "slots" });
  const piecesBox = el("div", { class: "pieces" });

  q.pieces.forEach((p) => {
    const piece = el("button", { class: "piece ipa", dataset: { id: p.id } }, [p.ipa]);
    const slot = el("button", { class: "slot ipa", style: { visibility: "hidden" } }, [p.ipa]);
    slot.onclick = () => {
      // 回退
      const idx = picked.indexOf(p.id);
      if (idx >= 0) picked.splice(idx, 1);
      piece.classList.remove("used");
      slot.style.visibility = "hidden";
    };
    piece.onclick = () => {
      if (piece.classList.contains("used")) return;
      piece.classList.add("used");
      picked.push(p.id);
      slot.style.visibility = "visible";
    };
    piecesBox.append(piece);
    slotsBox.append(slot);
  });

  const submitBtn = el("button", { class: "btn btn-primary", style: { marginTop: "18px" } }, ["✅ 提交"]);
  submitBtn.onclick = async () => {
    const res = submitAnswer(q, picked);
    submitBtn.textContent = res.correct
      ? "🎉 正确！"
      : `❌ 正确拼法：${q.pieces.map(p => p.ipa).join(" ")}`;
    submitBtn.disabled = true;
    await playWord(q.word, 0.75);
    await sleep(1600);
    cursor++;
    renderQuestion(container);
  };

  body.append(el("div", { class: "quiz-card fade-in" }, [
    el("div", { class: "quiz-question" }, [q.prompt]),
    el("div", { class: "quiz-focus" }, [`${q.emoji} ${q.word}`]),
    el("div", { class: "ipa", style: { color: "#5D6D7E" } }, [`读音：/${q.ipa}/`]),
    slotsBox,
    piecesBox,
    submitBtn
  ]));
}

/** 题型 5：陌生词挑战（自评） */
async function renderMysteryWord(body, q, container) {
  let stars = 1;
  const starRow = el("div", { style: { fontSize: "32px", margin: "12px 0" } },
    [1, 2, 3].map(n => {
      const s = el("span", {
        style: { cursor: "pointer", opacity: n <= 1 ? 1 : 0.3, transition: "opacity .2s" }
      }, ["⭐"]);
      s.onclick = () => {
        stars = n;
        [...starRow.children].forEach((x, i) => x.style.opacity = i < n ? 1 : 0.3);
      };
      return s;
    })
  );

  const doneBtn = el("button", { class: "btn btn-primary", style: { marginTop: "10px" } }, ["提交"]);
  doneBtn.onclick = () => {
    submitAnswer(q, stars);
    toast(`获得 ${"⭐".repeat(stars)}`);
    setTimeout(async () => { cursor++; renderQuestion(container); }, 1000);
  };

  body.append(el("div", { class: "quiz-card fade-in" }, [
    el("div", { class: "quiz-question" }, [q.prompt]),
    el("div", { class: "quiz-focus" }, [`${q.emoji} ${q.word}`]),
    el("div", { class: "ipa", style: { color: "#5D6D7E" } }, [`读音：/${q.ipa}/   中文：${q.cn}`]),
    el("button", {
      class: "btn btn-primary", style: { margin: "12px auto", display: "block" },
      onclick: async function() {
        if (isPlaying()) return;
        this.classList.add("is-playing");
        await playWord(q.word, 0.75);
        this.classList.remove("is-playing");
      }
    }, ["🔊 参考答案"]),
    el("div", { style: { color: "#8896A6", fontSize: "13px" } }, ["请家长为孩子打星（1~3 星）："]),
    starRow,
    doneBtn
  ]));
}

export function unmount() {
  quiz = [];
  cursor = 0;
  correct = 0;
  chapterId = null;
  bodyEl = null;
  numEl = null;
  progressBar = null;
}
