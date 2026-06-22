# md2wx - Markdown 转微信公众号

> HelloCoder md转公众号 - 让 Markdown 内容轻松适配微信公众号排版

## 🎯 项目简介

md2wx 是一个基于 Vue 3 + Vite 的前端工具，能够将 Markdown 文本转换为微信公众号兼容的 HTML 格式，提供了丰富的样式配置和实时预览功能。

在线使用：![https://md2wx.baimuxym.cn](https://md2wx.baimuxym.cn)

## 🏗️ 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                        md2wx                                 │
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │ EditorPanel  │───▶│ useConverter │───▶│ PreviewPanel │   │
│  │ (Markdown    │    │ (转换引擎)    │    │ (实时预览)    │   │
│  │  编辑器)     │    │              │    │              │   │
│  └──────────────┘    └──────────────┘    └──────────────┘   │
│                            │                                 │
│                            ▼                                 │
│                   ┌──────────────┐                           │
│                   │ marked.js    │                           │
│                   │ (Markdown    │                           │
│                   │  解析器)     │                           │
│                   └──────────────┘                           │
│                            │                                 │
│                            ▼                                 │
│                   ┌──────────────┐                           │
│                   │ highlight.js │                           │
│                   │ (代码高亮)    │                           │
│                   └──────────────┘                           │
│                            │                                 │
│                            ▼                                 │
│                   ┌──────────────┐                           │
│                   │ KaTeX        │                           │
│                   │ (数学公式)    │                           │
│                   └──────────────┘                           │
│                            │                                 │
│                            ▼                                 │
│                   ┌──────────────┐                           │
│                   │ Mermaid      │                           │
│                   │ (图表渲染)    │                           │
│                   └──────────────┘                           │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 核心功能

### 1. Markdown 实时转换

- **实时预览**：编辑器输入 Markdown，右侧立即显示公众号效果
- **语法高亮**：支持 30+ 编程语言的代码高亮
- **数学公式**：支持 KaTeX 渲染行内公式 `$...$` 和块级公式 `$$...$$`
- **图表渲染**：支持 Mermaid 流程图、时序图、甘特图等

### 2. 样式配置系统

#### 主题配置（6 种内置主题）
- 默认（暖棕）
- 科技蓝
- 自然绿
- 优雅紫
- 热情红
- 极简黑白

#### 代码块主题（3 种）
- 暗黑模式（Monokai 风格）
- 亮色模式（GitHub 风格）
- 灰色模式（VS Code 风格）

#### 排版配置
- 字号范围：12-20px
- 行高范围：1.4-2.2
- 代码字号：12-18px
- 图片宽度：30%-100%
- 图片圆角：0-20px

### 3. 微信公众号适配

- **内联样式**：所有样式使用内联 CSS，确保微信公众号兼容
- **列表渲染**：将 `<ul>/<ol>/<li>` 转换为带 `•` / 数字前缀的 `<section>` 格式
- **代码块换行**：将 `\n` 转换为 `<br>`，确保代码块在微信中正确显示
- **外部链接引用**：自动将外部链接转换为脚注格式（`[1]`、`[2]` 等）

### 4. 导出功能

- **下载 HTML**：一键下载转换后的 HTML 文件
- **复制到剪贴板**：直接复制 HTML 到剪贴板，粘贴到微信公众号编辑器

## 📁 项目结构

```
md2wx/
├── public/                    # 静态资源
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/            # Vue 组件
│   │   ├── EditorPanel.vue    # Markdown 编辑器
│   │   ├── PreviewPanel.vue   # 预览面板
│   │   ├── SettingsSidebar.vue # 设置侧边栏
│   │   └── Toolbar.vue        # 顶部工具栏
│   ├── composables/           # 组合式函数
│   │   ├── useConfig.js       # 配置管理
│   │   └── useConverter.js    # 转换引擎
│   ├── utils/                 # 工具函数
│   │   ├── clipboard.js       # 剪贴板操作
│   │   ├── katexRender.js     # KaTeX 渲染
│   │   ├── mermaidRender.js   # Mermaid 渲染
│   │   └── svgRasterize.js    # SVG 光栅化
│   ├── assets/                # 静态资源
│   ├── App.vue                # 根组件
│   ├── main.js                # 入口文件
│   ├── style.css              # 全局样式
│   └── defaultContent.js      # 默认 Markdown 内容
├── index.html                 # HTML 入口
├── vite.config.js             # Vite 配置
├── package.json               # 依赖配置
└── README.md                  # 项目文档
```

## 🔧 核心实现原理

### 1. Markdown 转换流程

```javascript
// 使用 marked.js 解析 Markdown
marked.setOptions({ breaks: true, gfm: true, renderer })

// 自定义渲染器处理各种元素
const renderer = {
  heading(text, level, raw) { ... },
  paragraph(text) { ... },
  code(code, infostring, escaped) { ... },
  // ... 其他元素
}

// 预处理块级数学公式
markdown = markdown.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
  return katex.renderToString(formula, { displayMode: true })
})

// 转换为带样式的 HTML
let html = marked.parse(markdown)
html = `<section style="...">${html}</section>`
```

### 2. 代码高亮实现

```javascript
// 注册 30+ 编程语言
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('python', python)
// ... 更多语言

// 根据配置的主题应用颜色
function highlightCode(code, lang) {
  const theme = CODE_THEMES[config.codeTheme]
  let html = hljs.highlight(code, { language: lang }).value
  
  // 替换 hljs 的 class 为内联样式
  html = html.replace(/<span class="hljs-keyword">/g, 
    `<span style="color:${theme.keyword};">`)
  
  return html
}
```

### 3. Mermaid 图表渲染

```javascript
// 异步渲染 Mermaid 图表
async function renderMermaid(container) {
  const elements = container.querySelectorAll('.mermaid')
  
  for (const div of elements) {
    const source = div.textContent.trim()
    const { svg } = await mermaid.render(`m-${Date.now()}`, source)
    
    // 注入样式确保导出时颜色正确
    div.innerHTML = prepareMermaidSvgHtml(svg)
  }
}
```

### 4. 微信公众号适配

```javascript
// 列表转换：HTML 标签 → 带前缀的 section
listitem(text, task, checked) {
  if (ordered) {
    return `<section><span>1.</span><span>${text}</span></section>`
  }
  return `<section><span>•</span><span>${text}</span></section>`
}

// 代码块换行：\n → <br>
code(code, infostring, escaped) {
  const hc = highlightCode(code, lang).replace(/\n/g, '<br>')
  return `<pre><code>${hc}</code></pre>`
}

// 外部链接脚注：[text](url) → [text[1]](url)
preprocessAutoRef(md) {
  return md.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, 
    (full, text, url) => `[${text}[${idx++}]](${url})`)
}
```

## 🔌 JavaScript API

项目在 `window` 对象上暴露了三个 API，供外部调用：

```javascript
// 1. 同步转换（不含 Mermaid 渲染）
const html = window.convertToWechatHTML('# 标题\n\n内容')

// 2. 异步转换（含 Mermaid 渲染，用于发布）
const html = await window.getWechatHTML('# 标题\n\n内容')

// 3. 异步转换 + 下载 HTML 文件
await window.downloadWechatHTML('# 标题\n\n内容', { 
  title: '文章标题',
  filename: 'article.html'
})
```

## 🚀 快速开始

### 安装依赖

```bash
cd md2wx
npm install
```

### 启动开发服务器

```bash
npm run dev
```

浏览器访问 `http://localhost:5177`

### 构建生产版本

```bash
npm run build
```

产物输出到 `md2wx/dist/`，可部署到任何静态托管平台。

## 📦 部署

支持以下静态托管平台：

- **Vercel**：自动检测 Vite 项目
- **Netlify**：拖拽 `dist/` 文件夹
- **GitHub Pages**：配置 `base` 路径
- **本地 Nginx**：将 `dist/` 配置为网站根目录

## 🎨 自定义配置

### 修改默认主题

编辑 `src/composables/useConfig.js`：

```javascript
const DEFAULT_CONFIG = {
  theme: '#C47A24',  // 修改默认主题颜色
  codeTheme: 'dark', // 修改默认代码主题
  h1Style: 'underline', // 修改 H1 样式
  // ... 其他配置
}
```

### 添加新主题

在 `src/composables/useConverter.js` 的 `CODE_THEMES` 对象中添加：

```javascript
const CODE_THEMES = {
  dark: { ... },
  light: { ... },
  gray: { ... },
  // 添加新主题
  monokai: {
    bg: '#272822',
    titleBarBg: '#1e1f1a',
    color: '#f8f8f2',
    keyword: '#f92672',
    // ... 其他颜色配置
  }
}
```
