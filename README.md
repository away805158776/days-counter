# DaysCounter · 日子

> 把一个日期，变成一段可以握住的时间。

一个温暖、专注的日期天数计算器。输入一个日期，告诉你它距今多少天——并顺手换算成周、月、年。
没有广告、没有追踪，**数据只存在你自己的设备上**。

当前版本：**v1.0.0** · 完整变更见 [CHANGELOG.md](./CHANGELOG.md)

---

## ✨ 功能

- 输入任意日期，算出距今 **过去 / 未来 / 今天** 多少天
- 自定义日历选择器：可**直接键盘输入**（`2026-05-24`、`2026/5/24`、`20260524` 都认，自动补横杠），也可**点日历点选**
- 快捷按钮：一周前 / 一个月前 / 100 天前 / 一年前
- 满 7 天后，额外显示约合多少 **周 / 月 / 年**
- 自动记住上次输入的日期（浏览器 localStorage）
- 一套代码，三种用法：**网页 / macOS App / iPhone 主屏幕（PWA）**

---

## 🚀 三种使用方式

### 1. 浏览器（开发 / 随便看看）

```bash
npm run dev          # 起一个本地服务器
# 浏览器打开 http://localhost:8000
```

> 注意：因为用了 ES Module，直接双击 `index.html` 用 `file://` 打开会被 CORS 拦截，请用上面的本地服务器方式。

### 2. macOS 原生 App

前提：装了 [Rust](https://rustup.rs) 和 Node。

```bash
npm run tauri:dev    # 开发：弹出原生窗口，改前端自动热重载
npm run tauri:build  # 打包：产出 .app 和 .dmg
```

打包产物在：

```
src-tauri/target/release/bundle/
├── macos/DaysCounter.app          ← 可直接拖进「应用程序」
└── dmg/DaysCounter_1.0.0_*.dmg    ← 分发用的安装镜像
```

> 未签名，首次打开需在「系统设置 → 隐私与安全性」点「仍要打开」，或右键图标选「打开」。

### 3. iPhone 主屏幕（PWA）

1. 把项目部署到任意 HTTPS 空间（如 GitHub Pages）。
2. 用 **iPhone 上的 Safari** 打开网址。
3. 点底部分享按钮 → **「添加到主屏幕」**。

主屏幕会出现 DaysCounter 图标，点开全屏运行、可离线、永不过期。

---

## 🧩 技术栈

| 部分 | 用什么 | 说明 |
|---|---|---|
| 前端 | **原生 JavaScript（无框架）** | 没用 Vue / React，纯 HTML + CSS + ES Module，零构建步骤 |
| 桌面 / 移动外壳 | **Tauri 2**（Rust）| 把网页打包成原生 App，产物小、省内存 |
| 离线安装 | **PWA**（manifest + service worker）| 让网页能加到 iPhone 主屏幕并离线运行 |

> 想加交互只需会写 JavaScript 即可，不需要学 Vue/React。等功能复杂了再考虑引入框架也不迟。

---

## 📁 项目结构

```
days-counter/
├── index.html              ← 入口 HTML
├── manifest.json           ← PWA 清单（应用名、图标、全屏模式）
├── service-worker.js       ← PWA 离线缓存
├── icons/                  ← PWA 图标（192 / 512 / apple-touch）
├── src/
│   ├── main.js             ← 应用启动器（把所有功能挂到页面上）
│   ├── core/               ← 核心层（纯逻辑，不碰 UI）
│   │   ├── dateMath.js     ← 日期计算函数
│   │   └── registry.js     ← 功能注册中心 ★ 加新功能改这里
│   ├── features/           ← 功能模块 ★ 加新功能放这里
│   │   └── daysFromToday.js
│   └── ui/
│       ├── datePicker.js   ← 可复用的日历选择器组件
│       └── styles.css      ← 样式
├── src-tauri/              ← Tauri 原生外壳（Rust，基本不用动）
├── CHANGELOG.md            ← 版本更新日志
└── README.md
```

---

## ➕ 如何加一个新功能

架构是「插件化」的：每个功能是 `src/features/` 下一个独立文件，注册一下就会自动出现在界面上。
以加「N 天后是哪天」为例：

1. **新建** `src/features/dateOffset.js`，照抄 `daysFromToday.js` 的结构，导出一个对象：
   ```js
   export default {
     id: "date-offset",      // 唯一标识
     title: "N 天后是哪天",
     mount(host) { /* 把你的 HTML 渲染进 host，并绑定事件 */ },
   };
   ```
2. **注册**：打开 `src/core/registry.js`，import 进来并加进数组：
   ```js
   import dateOffset from "../features/dateOffset.js";
   export const features = [daysFromToday, dateOffset];
   ```

完事——不用动 `index.html`、`main.js`，也不用动 CSS（除非要写新样式）。

> 设计原则：`core/` 里都是纯函数，不碰 DOM、不碰 localStorage，方便测试和将来搬到后端。

---

## 🗺 路线图

- [x] 浏览器单页应用
- [x] Tauri 打包成 macOS 原生 App
- [x] PWA：加到 iPhone 主屏幕
- [ ] 倒数日、两日期相差、N 天后是哪天、纪念日列表
- [ ] Web 版部署到云上 + 后端用户系统
