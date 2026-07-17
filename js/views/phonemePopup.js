// phonemePopup.js —— 音标浮窗弹窗：点击浮窗按钮弹出模态框展示音标（无录音）

import { el, $ } from "../util.js";
import { renderInPopup } from "./phonemeChart.js";

let popupMask = null;

/** 打开音标浮窗弹窗 */
export async function openPhonemePopup() {
  // 防止重复打开
  if (popupMask) return;

  const modalRoot = $("#modal-root");
  if (!modalRoot) return;

  popupMask = el("div", { class: "modal-mask phoneme-popup-mask" });

  const modal = el("div", { class: "modal phoneme-popup-modal" });

  // 弹窗标题栏
  const titleBar = el("div", {
    style: {
      display: "flex", justifyContent: "space-between", alignItems: "center",
      marginBottom: "12px", position: "sticky", top: "0",
      background: "var(--c-surface)", zIndex: "1", paddingBottom: "8px",
      borderBottom: "1px solid var(--c-border)"
    }
  }, [
    el("h3", { style: { margin: "0", fontSize: "20px" } }, ["🔤 音标大全"]),
    el("button", {
      class: "icon-btn", style: { fontSize: "22px" },
      onclick: closePopup
    }, ["✕"])
  ]);
  modal.append(titleBar);

  // 音标内容区
  const content = el("div", { class: "phoneme-popup-content" });
  modal.append(content);

  popupMask.append(modal);

  // 点击遮罩关闭
  popupMask.addEventListener("click", (e) => {
    if (e.target === popupMask) closePopup();
  });

  modalRoot.append(popupMask);

  // 渲染音标内容（无录音）
  await renderInPopup(content);
}

/** 关闭弹窗 */
function closePopup() {
  if (popupMask && popupMask.parentNode) {
    popupMask.parentNode.removeChild(popupMask);
  }
  popupMask = null;
}
