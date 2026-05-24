# 日子 · Days

一个温暖的日期天数计算器。

## 现在能做什么

- 输入一个日期，告诉你距今多少天
- 支持过去 / 未来 / 今天三种情况
- 附带换算成周、月、年的近似值
- 快捷按钮：一周前、一个月前、一年前
- 自动记住上次输入（用浏览器 localStorage）

## 怎么运行

### 方式一：直接双击（最快）
双击 `index.html`，会在默认浏览器里打开。

> ⚠️ 由于用了 ES Module (`type="module"`)，Chrome / Edge 直接 `file://` 打开会被 CORS 拦截。
> 推荐用下面方式二。

### 方式二：起一个本地服务器（推荐）

如果你机器上有 Python（macOS 自带）：

```bash
cd /Users/qujunsheng/Projects/days-counter
python3 -m http.server 8000
```

然后浏览器打开 `http://localhost:8000`。

或者用 Node.js：

```bash
npx serve
```

## 项目结构

```
days-counter/
├── index.html              ← 入口 HTML
├── package.json            ← 项目清单 + 脚本（含 Tauri 打包命令）
├── src/
│   ├── main.js             ← 应用启动器
│   ├── core/               ← 核心层（纯逻辑、不碰 UI）
│   │   ├── dateMath.js     ← 日期计算函数
│   │   └── registry.js     ← 功能注册中心 ★ 加新功能改这里
│   ├── features/           ← 功能模块 ★ 加新功能放这里
│   │   └── daysFromToday.js
│   └── ui/
│       └── styles.css      ← 样式
├── dist/                   ← 打包临时产物（build:web 自动生成，可删）
├── src-tauri/              ← Tauri 原生外壳（Rust）
│   ├── tauri.conf.json     ← Tauri 配置（窗口、图标、打包目标）
│   ├── Cargo.toml          ← Rust 依赖清单
│   ├── icons/              ← 应用图标（各尺寸）
│   └── src/                ← Rust 入口（main.rs / lib.rs）
└── README.md
```

## 设计原则

1. **核心和 UI 解耦**：`core/` 里都是纯函数，没碰 DOM、没碰 localStorage。
   将来想搬到后端（Java / Node）或者写单元测试都很方便。

2. **功能即插件**：每个功能都是 `src/features/` 下一个独立文件，
   实现统一接口 `{ id, mount(el) }`，在 `registry.js` 里注册即可。

3. **温暖友好的视觉**：奶油色背景 + 陶土橘强调色 + Fraunces 衬线字体，
   避免那种 SaaS 仪表盘的冷感。

## 如何加新功能

举个例子，假设要加「N 天后是哪天」：

1. 在 `src/features/` 下新建 `dateOffset.js`，照抄 `daysFromToday.js` 的结构
2. 实现自己的 `mount(host)` 方法
3. 打开 `src/core/registry.js`，加两行：
   ```js
   import dateOffset from "../features/dateOffset.js";
   export const features = [daysFromToday, dateOffset];
   ```

完事。不用动 `index.html`、不用动 `main.js`、不用动 CSS（除非要写新样式）。

## 打包成 macOS App（Tauri）

前提：已装 Rust（`curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`）和 Node。

```bash
# 开发模式：起一个原生窗口，改完前端刷新即可
npm run tauri:dev

# 正式打包：产出 .app 和 .dmg
npm run tauri:build
```

打包产物在：

```
src-tauri/target/release/bundle/
├── macos/日子.app      ← 可直接拖进「应用程序」/ Dock
└── dmg/日子_0.1.0_*.dmg ← 分发用的安装镜像
```

说明：

- 打包前会自动跑 `build:web`，把 `index.html` + `src/` 组装进 `dist/`，
  Tauri 只打包 `dist/`，不会把 `node_modules`、`target` 这些塞进 App。
- 应用标识符 `com.qujunsheng.dayscounter`，可在 `src-tauri/tauri.conf.json` 改。
- 未签名，首次打开需在「系统设置 → 隐私与安全性」点「仍要打开」，
  或右键图标选「打开」。要去掉这步需要 Apple 开发者签名（后续可做）。

## 路线图

- [x] **第一步** 浏览器单页应用
- [x] **第二步** 用 Tauri 打包成 macOS 原生 .app（当前阶段）
- [ ] **第三步** 扩展功能：倒数日、两日期相差、纪念日列表
- [ ] **第四步** 部署 Web 版到云上，加 Java + Spring Boot 后端做用户系统
