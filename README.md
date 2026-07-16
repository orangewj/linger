# 音标星球 · 英标学习乐园

为上海即将升入四年级的小朋友量身打造的英语英标学习网页，目标：
- 正确发音 **48 个 DJ 音标**
- 能基于单词结构**正确标注音标和重音**
- 能**正确读出**所标注的单词
- 对**陌生单词**也能尝试拼读发音
- 通过**闯关 + 奖励**保持学习兴趣

## 设备与使用
- 推荐 **iPad / 平板** 横屏使用（竖屏也能用）
- 需要**打开声音**
- 无需安装任何软件，用浏览器打开 `index.html` 即可
- 也可用本地服务器：终端进入项目目录，运行：
  ```bash
  python3 -m http.server 8080
  ```
  然后在 iPad 浏览器访问 `http://<电脑局域网IP>:8080/`

## 功能概览
| 模块 | 说明 |
|---|---|
| 🗺️ 主地图 | 12 章星球卡片，已解锁的才能进入，显示星星数 |
| 📖 教学页 | 音标介绍 + 中文发音提示 + 例词朗读 + 慢速播放 |
| 🚀 闯关页 | 10 道混合题（听音选标/看标选词/辨音对比/音标拼词/陌生词） |
| 🏆 结算页 | 3 星评级、贴纸奖励、自动解锁下一章 |
| 🏆 贴纸册 | 每章通关解锁一张贴纸，集齐 12 张触发彩蛋 |
| 🦕 小恐龙 | 收集音符喂恐龙升级（共 7 级皮肤） |
| 👨‍👩‍👧 家长后台 | 长按标题 5 秒进入：查报告、改词表、导入导出备份 |

## 目录结构（扁平清晰）

```
linger/
├── index.html              单页入口
├── manifest.webmanifest    添加到主屏用
├── css/
│   ├── base.css            变量与重置
│   └── ui.css              组件样式
├── js/
│   ├── main.js             应用入口
│   ├── router.js           简易路由
│   ├── util.js             通用工具
│   ├── store.js            进度存储
│   ├── audio.js            三级音频层
│   ├── engine.js           题目引擎
│   ├── data.js             数据加载
│   └── views/              视图
├── data/
│   ├── phonemes.json       48 音标定义 ← 家长最常改
│   ├── chapters.json       章节结构
│   ├── words.json          词库 ← 家长最常改
│   └── phonics.json        字母组合映射
└── assets/
    ├── audio/phonemes/     音标 mp3（可选，缺失时用 TTS 兜底）
    ├── audio/words/        单词 mp3（可选，缺失时用有道/TTS 兜底）
    └── img/                口型图/贴纸/恐龙（可选）
```

## 音频三级降级
按顺序尝试：
1. 本地 mp3 文件（`assets/audio/phonemes/<id>.mp3` 或 `assets/audio/words/<word>.mp3`）
2. 有道词典在线发音（单词）
3. 浏览器自带语音合成（兜底）

家长**不需要**整理 mp3，只要网络在就能用有道；离线学习时建议把关键 mp3 放到 `assets/audio/`。

## 如何添加新单词（3 步）

打开 `data/words.json`，在末尾逗号后添加一行：

```json
  "pencil": {
    "ipa":       "ˈpensl",
    "phonemes":  ["p","e","n","schwa_weak","s","l"],
    "syllables": ["pen","cil"],
    "stress":    [0],
    "cn":        "铅笔",
    "emoji":     "✏️"
  }
```

字段含义：
- `ipa`：单词音标（含重音标记 `ˈ`）
- `phonemes`：音标 ID 数组（来自 `phonemes.json` 的 key）
- `syllables`：音节划分
- `stress`：重音音节下标（0 起）
- `cn` / `emoji`：中文和配图

保存后刷新页面即可在"陌生词拼读挑战"中出现。

## 如何新增章节

打开 `data/chapters.json`，在 `chapters` 对象内添加：

```json
  "chY": {
    "title":    "自定义章节名",
    "emoji":    "🌟",
    "color":    "#E91E63",
    "phonemes": ["i_short", "ae"],
    "intro":    "自定义章节简介",
    "steps":    ["look","listen","discriminate","match","boss"],
    "passStars": 1,
    "reward":    "sticker_star"
  }
```

然后把 `chY` 加入 `order` 数组即可。

## 如何备份与恢复进度
- **家长后台 → 导出备份**：下载 `linger-backup-YYYY-MM-DD.json`
- **家长后台 → 导入备份**：选择上述 JSON 文件即可恢复
- 换 iPad 时，只需把这个文件夹拷过去，再导入 JSON

## 家长 PIN
- 进入家长后台默认无需密码
- 可在家长后台 → 设置 → 家长密码 设置 4 位数字 PIN，孩子就不能乱进后台了

## 每日限时
- 默认 15 分钟软限制（超过会有提醒但不停止）
- 可在家长后台调整时长

## 已实现 vs 未实现

✅ 已实现（MVP）：
- 48 音标完整数据 + 12 章教学体系
- 5 种闯关题型（含陌生词自评）
- 3 星评级、贴纸册、小恐龙养成
- 家长后台（报告、错题本、设置、备份）
- iPad 横竖屏适配
- 每日时长提醒

⏳ 后续可补充：
- 48 个音标本地 mp3（目前依赖在线）
- 口型 SVG 图（目前用 emoji）
- 录音回放自评（MediaRecorder）
- PWA 离线缓存
- 更多小游戏题型

## 故障排查
| 问题 | 解决 |
|---|---|
| 首屏点了"开始探险"没声音 | iPad 请**调大音量**；首屏按钮会解锁音频 |
| 有道词典发音不出来 | 检查网络；若无网会自动切到浏览器语音合成 |
| 音标显示乱码 | 升级浏览器；已在 CSS 指定 Noto Sans 字体 |
| 切后台回来没声音 | 刷新页面或切到其他 App 再回来 |
| 进度丢了 | 从备份 JSON 恢复；建议每周导出一次 |

## 技术栈
- 纯原生 HTML/CSS/JavaScript（零构建、零依赖）
- 无框架、无打包工具
- 浏览器原生 API：`speechSynthesis`、`AudioContext`、`MediaRecorder`（V1）
- 数据存储：`localStorage`
