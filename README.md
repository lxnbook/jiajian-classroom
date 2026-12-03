# ± 加减课堂 · AI 赋能教学，从课堂数据开始

> **为老师工作做减法 · 为教研驱动做加法**  
> 软硬一体常态课实证教研产品展示套件（零依赖纯静态 HTML/CSS/JS，支持直接在线访问或本地离线双击打开）。

## 在线访问（GitHub Pages）

- **官方网站（产品故事与价值主张）**：https://lxnbook.github.io/jiajian-classroom/site/home.html
- **四级教研闭环在线演示系统（8 步实景交互）**：https://lxnbook.github.io/jiajian-classroom/site/index.html
- **全国教育装备展 · 现场定制 4 页彩色 A4 方案画册生成器**：https://lxnbook.github.io/jiajian-classroom/site/brochure.html
- **品牌与 UI 设计规范（Birchline 色值、字体、组件与印刷标准）**：https://lxnbook.github.io/jiajian-classroom/site/brand.html

*(访问根地址 https://lxnbook.github.io/jiajian-classroom/ 将自动跳转至官方网站。)*

## 项目结构

```text
.
├── index.html            # 根目录自动跳转入口（指向 site/home.html）
├── .nojekyll             # 禁用 Jekyll，保证 GitHub Pages 纯静态快速直出
└── site/
    ├── home.html         # 官方网站（home.css / home.js）
    ├── index.html        # 四级教研 8 步演示系统（style.css / data.js / app.js / app2.js / pro.js / ai.js）
    ├── brochure.html     # 现场定制 4 页 A4 方案画册（brochure.css / brochure.js，支持 DeepSeek 深度定制）
    ├── brand.html        # 整体品牌与 UI 设计规范（含官方 Logo 资产库、色值对比度与 Token 源码）
    ├── collateral.html   # 品牌物料模板（展位背板、KeyPad 丝印、名片、信纸，可单项打印）
    ├── assets/keypad/    # 答题器外壳独立 SVG（单色丝印线稿 + 彩色效果参考，可直接发工厂）
    └── assets/logo/      # 官方「对话气泡 × 加减」矢量 Logo 库（8 款配色 + 深底反白版 SVG）
```

## 核心特性

1. **零改造、无屏护眼的课堂真数据底座**：采用讲台轻量基站（AirHub）+ 学生无屏实体答题器（KeyPad），40 分钟常态课仅嵌入 6–7 分钟微测，替代低效齐答。
2. **完整四级教研演示闭环**：覆盖单课双视角隐私隔离上课、AI 3 秒话术推送、拍题变式、10 秒 A/B 分层作业、校本平行班复测增值磨课、区级防押题三维归因与跨校结对追踪。
3. **展会 15 秒千人千面彩色 A4 方案画册**：按来宾地区、单位、学段学科、角色、规模、痛点与预算实时生成 4 页标准 A4 彩打方案，支持接入 DeepSeek 深度定制并内置产品红线双层校验，屏幕预览与打印机 1:1 对齐。

## 本地使用说明

- **离线直接打开**：克隆或下载本仓库后，直接双击 `site/home.html`、`site/index.html` 或 `site/brochure.html` 即可运行，无需构建或安装任何依赖。
- **接入 DeepSeek（可选）**：在演示系统设置抽屉或画册页「⚙ DeepSeek 与红线」弹窗中填入 API Key（默认仅存在当前浏览器本地，不会随代码提交）。
