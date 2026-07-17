// main.js —— 应用入口：登录、解锁音频、加载数据、注册路由、开始使用

import { $, onLongPress, bindNavClicks, toast } from "./util.js";
import { loadAll } from "./data.js";
import { unlock } from "./audio.js";
import * as router from "./router.js";
import * as mapView    from "./views/map.js";
import * as lessonView from "./views/lesson.js";
import * as quizView   from "./views/quiz.js";
import * as resultView from "./views/result.js";
import * as stickersView from "./views/stickers.js";
import * as dinoView   from "./views/dino.js";
import * as phonemeChartView from "./views/phonemeChart.js";
import { openPhonemePopup } from "./views/phonemePopup.js";
import { openParentPanel } from "./views/parent.js";
import { getState, tickUsage, getUserList, getCurrentUser, login, createUser, hasPassword, logout, getLastUser, ensureAdmin, adminLogin } from "./store.js";

/** 注册所有路由 */
router.register("/map",                  mapView);
router.register("/lesson/:chapterId",    lessonView);
router.register("/quiz/:chapterId",      quizView);
router.register("/result/:chapterId",    resultView);
router.register("/stickers",             stickersView);
router.register("/dino",                 dinoView);
router.register("/phoneme-chart",        phonemeChartView);

/** 随机头像图标 */
const AVATARS = ["🦊","🐼","🐨","🐯","🦁","🐸","🐵","🐰","🐻","🐶","🦄","🐲"];
function avatarFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATARS[Math.abs(h) % AVATARS.length];
}

/** ======== 登录界面逻辑 ======== */

function renderUserList() {
  const list = getUserList();
  const last = getLastUser();
  const container = $("#user-list");
  container.innerHTML = "";
  list.forEach(name => {
    const locked = hasPassword(name);
    const isLast = name === last;
    const node = document.createElement("div");
    node.className = "user-avatar" + (isLast ? " is-last" : "");
    node.innerHTML = `
      <span class="avatar-icon">${avatarFor(name)}</span>
      <span class="avatar-name">${name}</span>
      ${locked ? '<span class="avatar-lock">🔒</span>' : ""}
    `;
    node.addEventListener("click", () => handleSelectUser(name));
    container.appendChild(node);
  });
}

/** 选中某用户：有密码则弹窗，无则直接进入 */
function handleSelectUser(name) {
  if (hasPassword(name)) {
    showPwdModal(name);
  } else {
    doLogin(name, "");
  }
}

/** 显示密码弹窗 */
function showPwdModal(name) {
  const modal = $("#pwd-modal");
  $("#pwd-modal-name").textContent = name;
  $("#pwd-input").value = "";
  $("#pwd-error").hidden = true;
  modal.hidden = false;
  setTimeout(() => $("#pwd-input").focus(), 100);

  const confirm = () => {
    const pwd = $("#pwd-input").value;
    doLogin(name, pwd);
  };
  const cancel = () => { modal.hidden = true; cleanup(); };

  const onKey = (e) => { if (e.key === "Enter") confirm(); };

  function cleanup() {
    $("#pwd-confirm").removeEventListener("click", confirm);
    $("#pwd-cancel").removeEventListener("click", cancel);
    $("#pwd-input").removeEventListener("keydown", onKey);
  }

  $("#pwd-confirm").addEventListener("click", confirm);
  $("#pwd-cancel").addEventListener("click", cancel);
  $("#pwd-input").addEventListener("keydown", onKey);
}

/** 执行登录 */
function doLogin(name, pwd) {
  const result = login(name, pwd);
  if (!result.ok) {
    $("#pwd-error").hidden = false;
    $("#pwd-input").value = "";
    $("#pwd-input").focus();
    return;
  }
  // 登录成功，隐藏登录屏，显示 splash
  $("#login-screen").style.display = "none";
  $("#pwd-modal").hidden = true;
  // 更新顶栏用户名
  const chip = $("#user-chip b");
  if (chip) chip.textContent = getCurrentUser();
}

/** 绑定新建用户 */
function bindNewUserForm() {
  const form    = $("#new-user-form");
  const addBtn  = $("#add-user-btn");
  const cancel  = $("#cancel-new");
  const confirm = $("#confirm-new");
  const nameIn  = $("#new-username");
  const pwdIn   = $("#new-password");

  addBtn.addEventListener("click", () => {
    form.hidden = false;
    addBtn.hidden = true;
    nameIn.value = "";
    pwdIn.value = "";
    setTimeout(() => nameIn.focus(), 100);
  });

  cancel.addEventListener("click", () => {
    form.hidden = true;
    addBtn.hidden = false;
  });

  const doCreate = () => {
    const name = nameIn.value.trim();
    if (!name) { toast("请输入名字"); return; }
    const pwd = pwdIn.value;
    const res = createUser(name, pwd);
    if (!res.ok) { toast(res.reason); return; }
    form.hidden = true;
    addBtn.hidden = false;
    // 创建完直接登录
    $("#login-screen").style.display = "none";
    const chip = $("#user-chip b");
    if (chip) chip.textContent = getCurrentUser();
  };

  confirm.addEventListener("click", doCreate);
  pwdIn.addEventListener("keydown", (e) => { if (e.key === "Enter") doCreate(); });
  nameIn.addEventListener("keydown", (e) => { if (e.key === "Enter") pwdIn.focus(); });
}

/** 切换用户（退出当前 → 回登录屏） */
function switchUser() {
  logout();
  // 重置路由，回到地图
  location.hash = "#/map";
  // 隐藏主应用，显示登录屏
  $("#app").hidden = true;
  $("#splash").style.display = "none";
  $("#login-screen").style.display = "flex";
  renderUserList();
  $("#new-user-form").hidden = true;
  $("#add-user-btn").hidden = false;
}

/** ======== 管理员登录弹窗 ======== */

function showAdminModal() {
  const modal = $("#admin-modal");
  $("#admin-name-input").value = "admin";
  $("#admin-pwd-input").value = "";
  $("#admin-pwd-error").hidden = true;
  modal.hidden = false;
  setTimeout(() => $("#admin-pwd-input").focus(), 100);

  const doAdminLogin = () => {
    const name = $("#admin-name-input").value.trim();
    const pwd  = $("#admin-pwd-input").value;
    const res  = adminLogin(name, pwd);
    if (!res.ok) {
      $("#admin-pwd-error").hidden = false;
      $("#admin-pwd-input").value = "";
      $("#admin-pwd-input").focus();
      return;
    }
    modal.hidden = true;
    cleanup();
    // 管理员登录成功，直接打开家长后台
    openParentPanel();
  };

  const cancel = () => { modal.hidden = true; cleanup(); };
  const onKey  = (e) => { if (e.key === "Enter") doAdminLogin(); };

  function cleanup() {
    $("#admin-confirm").removeEventListener("click", doAdminLogin);
    $("#admin-cancel").removeEventListener("click", cancel);
    $("#admin-pwd-input").removeEventListener("keydown", onKey);
  }

  $("#admin-confirm").addEventListener("click", doAdminLogin);
  $("#admin-cancel").addEventListener("click", cancel);
  $("#admin-pwd-input").addEventListener("keydown", onKey);
}

/** ======== 启动应用 ======== */

async function startApp() {
  // 解锁 iOS 音频 + speechSynthesis
  await unlock();
  // 预加载数据
  try { await loadAll(); }
  catch (e) { toast("数据加载失败：" + e.message); return; }
  // 隐藏首屏，显示主应用
  const splash = $("#splash");
  const app    = $("#app");
  if (splash) splash.style.display = "none";
  if (app)    app.hidden = false;
  // 更新顶栏数据
  refreshTopbar();
  // 绑定全局导航点击
  bindNavClicks();
  // 启动路由
  router.start($("#view"));
  // 启动每日时长计时（每分钟计 60 秒）
  setInterval(() => {
    const s = getState();
    tickUsage(60);
    if (s.todayUsedSec >= (s.settings.dailyLimitMin || 15) * 60) {
      toast("⏰ 今天学习时长到啦，休息一下吧~", 3000);
    }
    refreshTopbar();
  }, 60_000);
}

function refreshTopbar() {
  const s = getState();
  const stars = Object.values(s.stars).reduce((a, b) => a + b, 0);
  const food  = s.dino?.food || 0;
  const sc = $("#star-count b");
  const dc = $("#dino-food b");
  if (sc) sc.textContent = stars;
  if (dc) dc.textContent = food;
  // 用户名
  const uc = $("#user-chip b");
  if (uc) uc.textContent = getCurrentUser() || "";
}

/** 首屏初始化 */
document.addEventListener("DOMContentLoaded", () => {
  // 初始化管理员账号
  ensureAdmin();

  // 渲染用户列表
  renderUserList();
  bindNewUserForm();

  // 绑定切换用户按钮
  const switchBtn = $("#switch-user-btn");
  if (switchBtn) switchBtn.addEventListener("click", switchUser);

  // 绑定音标浮窗按钮
  const fab = $("#phoneme-fab");
  if (fab) fab.addEventListener("click", () => openPhonemePopup());

  // 绑定家长入口按钮
  const parentBtn = $("#parent-entry-btn");
  if (parentBtn) parentBtn.addEventListener("click", showAdminModal);

  // 首屏开始按钮（登录后才生效）
  const btn = $("#start-btn");
  if (btn) {
    btn.addEventListener("click", startApp, { once: true });
  }
  // 顶栏标题长按进入家长后台（需管理员认证）
  const title = $("#app-title");
  if (title) {
    onLongPress(title, 5000, () => showAdminModal());
  }
  // 绑定 data-nav 代理
  bindNavClicks();
});
