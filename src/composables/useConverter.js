import { marked } from 'marked'
import hljs from 'highlight.js/lib/core'
import katex from 'katex'
import mermaid from 'mermaid'
import { prepareMermaidSvgHtml } from '../utils/mermaidRender.js'
import { prepareKatexForWechat } from '../utils/katexRender.js'

// Register common highlight.js languages
import javascript from 'highlight.js/lib/languages/javascript'
import python from 'highlight.js/lib/languages/python'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import java from 'highlight.js/lib/languages/java'
import typescript from 'highlight.js/lib/languages/typescript'
import cpp from 'highlight.js/lib/languages/cpp'
import csharp from 'highlight.js/lib/languages/csharp'
import go from 'highlight.js/lib/languages/go'
import rust from 'highlight.js/lib/languages/rust'
import sql from 'highlight.js/lib/languages/sql'
import php from 'highlight.js/lib/languages/php'
import ruby from 'highlight.js/lib/languages/ruby'
import swift from 'highlight.js/lib/languages/swift'
import kotlin from 'highlight.js/lib/languages/kotlin'
import scala from 'highlight.js/lib/languages/scala'
import shell from 'highlight.js/lib/languages/shell'
import yaml from 'highlight.js/lib/languages/yaml'
import markdown from 'highlight.js/lib/languages/markdown'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import diff from 'highlight.js/lib/languages/diff'
import plaintext from 'highlight.js/lib/languages/plaintext'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('js', javascript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('py', python)
hljs.registerLanguage('css', css)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('json', json)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sh', bash)
hljs.registerLanguage('java', java)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('ts', typescript)
hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('c++', cpp)
hljs.registerLanguage('c', cpp)
hljs.registerLanguage('csharp', csharp)
hljs.registerLanguage('cs', csharp)
hljs.registerLanguage('go', go)
hljs.registerLanguage('rust', rust)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('php', php)
hljs.registerLanguage('ruby', ruby)
hljs.registerLanguage('swift', swift)
hljs.registerLanguage('kotlin', kotlin)
hljs.registerLanguage('scala', scala)
hljs.registerLanguage('shell', shell)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('yml', yaml)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('md', markdown)
hljs.registerLanguage('dockerfile', dockerfile)
hljs.registerLanguage('diff', diff)
hljs.registerLanguage('plaintext', plaintext)
hljs.registerLanguage('text', plaintext)

const MERMAID_FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: MERMAID_FONT,
  themeVariables: {
    fontFamily: MERMAID_FONT,
    fontSize: '14px'
  }
})

const CODE_THEMES = {
  dark: {
    bg: '#272822',
    titleBarBg: '#1e1f1a',
    color: '#f8f8f2',
    keyword: '#f92672',
    string: '#e6db74',
    comment: '#75715e',
    function: '#a6e22e',
    number: '#ae81ff',
    className: '#a6e22e',
    params: '#fd971f',
    builtIn: '#66d9ef'
  },
  light: {
    bg: '#ffffff',
    titleBarBg: '#f6f8fa',
    color: '#24292e',
    keyword: '#d73a49',
    string: '#032f62',
    comment: '#6a737d',
    function: '#6f42c1',
    number: '#005cc5',
    className: '#6f42c1',
    params: '#e36209',
    builtIn: '#005cc5'
  },
  gray: {
    bg: '#f5f5f5',
    titleBarBg: '#e8e8e8',
    color: '#333333',
    keyword: '#0000ff',
    string: '#a31515',
    comment: '#008000',
    function: '#795e26',
    number: '#098658',
    className: '#267f99',
    params: '#e36209',
    builtIn: '#267f99'
  }
}

export function useConverter(config) {
  function renderMath(text) {
    text = text.replace(/\$([^\$]+?)\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { throwOnError: false, displayMode: false, output: 'html' })
      } catch (e) {
        return match
      }
    })
    // Block math $$...$$ - already preprocessed, but handle any remaining inline $$
    // Block-level $$...$$ is preprocessed in convert() before marked.parse
    return text
  }

  function getMacHeader(bg) {
    if (!config.macStyle) return ''
    return `<div style="background:${bg};padding:8px 12px;border-radius:8px 8px 0 0;display:flex;align-items:center;gap:6px;">
        <span style="width:12px;height:12px;border-radius:50%;background:#ff5f56;"></span>
        <span style="width:12px;height:12px;border-radius:50%;background:#ffbd2e;"></span>
        <span style="width:12px;height:12px;border-radius:50%;background:#27c93f;"></span>
    </div>`
  }

  function highlightCode(code, lang) {
    const t = CODE_THEMES[config.codeTheme] || CODE_THEMES.dark
    let h = lang && hljs.getLanguage(lang)
      ? hljs.highlight(code, { language: lang })
      : hljs.highlightAuto(code)
    let html = h.value
    html = html.replace(/<span class="hljs-keyword">/g, `<span style="color:${t.keyword};">`)
    html = html.replace(/<span class="hljs-string">/g, `<span style="color:${t.string};">`)
    html = html.replace(/<span class="hljs-comment">/g, `<span style="color:${t.comment};font-style:italic;">`)
    html = html.replace(/<span class="hljs-function">/g, `<span style="color:${t.function};">`)
    html = html.replace(/<span class="hljs-number">/g, `<span style="color:${t.number};">`)
    html = html.replace(/<span class="hljs-built_in">/g, `<span style="color:${t.builtIn};">`)
    html = html.replace(/<span class="hljs-title">/g, `<span style="color:${t.function};">`)
    html = html.replace(/<span class="hljs-params">/g, `<span style="color:${t.params};">`)
    html = html.replace(/<span class="hljs-class">/g, `<span style="color:${t.className};">`)
    html = html.replace(/<span class="hljs-type">/g, `<span style="color:${t.className};">`)
    html = html.replace(/<span class="hljs-attr">/g, `<span style="color:${t.params};">`)
    html = html.replace(/<span class="hljs-literal">/g, `<span style="color:${t.builtIn};">`)
    html = html.replace(/<span class="hljs-[a-z_]+">/g, '<span>')
    return html
  }

  async function renderMermaid(container) {
    const elements = [...container.querySelectorAll('.mermaid:not([data-rendered])')]
    for (let i = 0; i < elements.length; i++) {
      const div = elements[i]
      const source = div.textContent.trim().replace(/\r\n?/g, '\n')
      if (!source) continue
      try {
        const id = `m-${Date.now()}-${i}`
        const { svg } = await mermaid.render(id, source)
        div.innerHTML = svg
        const liveSvg = div.querySelector('svg')
        if (liveSvg) {
          div.innerHTML = prepareMermaidSvgHtml(liveSvg)
        }
        div.classList.remove('mermaid')
        div.setAttribute('data-rendered', 'true')
      } catch (e) {
        div.innerHTML = `<pre style="color:red;">Mermaid 错误: ${e.message}</pre>`
        div.setAttribute('data-rendered', 'error')
      }
    }
  }

  async function prepareContentForWechat(container, sourceContainer) {
    await renderMermaid(container)
    await prepareKatexForWechat(container, sourceContainer)
    processExternalRefs(container)
  }

  async function getRenderedHtml(markdown) {
    let processedMd = markdown
    if (config.autoRef) {
      processedMd = preprocessAutoRef(markdown)
    }
    let result = convert(processedMd)
    result = processPreviewHtml(result)

    const container = document.createElement('div')
    container.innerHTML = result
    container.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;'
    document.body.appendChild(container)
    try {
      await prepareContentForWechat(container)
      return container.innerHTML
    } finally {
      document.body.removeChild(container)
    }
  }

  async function downloadWechatHTML(markdown, opts = {}) {
    const bodyHtml = await getRenderedHtml(markdown)
    const full = `<!DOCTYPE html>\n<html><head><meta charset="UTF-8"><title>${opts.title || '微信公众号文章'}</title></head><body>\n${bodyHtml}\n</body></html>`
    const blob = new Blob([full], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = opts.filename || `wechat-${Date.now()}.html`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    return { success: true, html: bodyHtml }
  }

  function buildRefSectionHtml(links) {
    const refFontSize = Math.round(config.fontSize * 0.8)
    const refStyle = `font-size:${refFontSize}px;color:#999;line-height:${config.lineHeight};`
    let html = '<section style="margin-top:24px;padding-top:16px;border-top:1px solid #eee;">'
    html += `<p style="${refStyle}font-weight:bold;color:#333;margin:0 0 8px 0;text-align:left !important;"><i>引用链接</i></p>`
    links.forEach((l, i) => {
      html += `<p style="${refStyle}margin:4px 0;text-align:left !important;word-break:break-all;"><i>[${i + 1}] ${l.text}: ${l.url}</i></p>`
    })
    html += '</section>'
    return html
  }

  function preprocessAutoRef(md) {
    const re = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g
    const links = []
    let m
    while ((m = re.exec(md)) !== null) {
      if (!/\[\d+\]$/.test(m[1])) links.push({ text: m[1], url: m[2] })
    }
    if (!links.length) return md

    const seen = new Set()
    const uniq = links.filter(l => {
      if (seen.has(l.url)) return false
      seen.add(l.url)
      return true
    })

    let idx = 0
    md = md.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (full, text, url) => {
      if (/\[\d+\]$/.test(text)) return full
      idx++
      return `[${text}[${idx}]](${url})`
    })

    return md + '\n\n' + buildRefSectionHtml(uniq)
  }

  function convert(markdown) {
    const color = config.theme
    let headingCounter = 0
    let listOrderedStack = []
    let listCounters = []

    const renderer = {
      heading(text, level, raw) {
        const hid = 'heading-' + (headingCounter++)
        const base = `font-weight:bold;color:${color};`
        if (level === 1) {
          const s = {
            underline: `${base}font-size:22px;margin:24px 0 16px;padding-bottom:8px;border-bottom:2px solid ${color};`,
            'border-left': `${base}font-size:22px;margin:24px 0 16px;padding-left:12px;border-left:4px solid ${color};`,
            background: `${base}font-size:22px;color:#fff;margin:24px 0 16px;padding:12px 16px;background:${color};border-radius:4px;`,
            plain: `${base}font-size:22px;margin:24px 0 16px;`
          }
          return `<h1 id="${hid}" style="${s[config.h1Style]}">${text}</h1>\n`
        } else if (level === 2) {
          const s = {
            'border-left': `${base}font-size:18px;margin:20px 0 12px;padding-left:10px;border-left:4px solid ${color};`,
            underline: `${base}font-size:18px;margin:20px 0 12px;padding-bottom:6px;border-bottom:1px solid ${color};`,
            background: `${base}font-size:18px;color:#fff;margin:20px 0 12px;padding:8px 12px;background:${color};border-radius:4px;`,
            plain: `${base}font-size:18px;margin:20px 0 12px;`
          }
          return `<h2 id="${hid}" style="${s[config.h2Style]}">${text}</h2>\n`
        }
        const s = {
          plain: `${base}font-size:16px;margin:16px 0 8px;`,
          underline: `${base}font-size:16px;margin:16px 0 8px;padding-bottom:4px;border-bottom:1px solid ${color};`,
          'border-left': `${base}font-size:16px;margin:16px 0 8px;padding-left:8px;border-left:3px solid ${color};`,
          background: `${base}font-size:16px;color:#fff;margin:16px 0 8px;padding:6px 10px;background:${color};border-radius:4px;`
        }
        return `<h3 id="${hid}" style="${s[config.h3Style]}">${text}</h3>\n`
      },

      paragraph(text) {
        // Skip pure image paragraphs (wrapped in figure)
        if (text.includes('<figure') && text.includes('<img')) return text
        return `<p style="margin:12px 0;line-height:${config.lineHeight};font-size:${config.fontSize}px;">${renderMath(text)}</p>\n`
      },

      blockquote(quote) {
        const s = {
          'border-left': `margin:16px 0;padding:12px 16px;background:#f9f9f9;border-left:4px solid ${color};color:#666;font-size:14px;`,
          background: `margin:16px 0;padding:12px 16px;background:${color}10;border-radius:4px;color:#666;font-size:14px;`,
          icon: `margin:16px 0;padding:12px 16px;background:#f9f9f9;border-left:4px solid ${color};color:#666;font-size:14px;position:relative;`
        }
        const icon = config.blockquote === 'icon'
          ? '<span style="position:absolute;top:-8px;left:8px;font-size:24px;">💬</span>'
          : ''
        return `<blockquote style="${s[config.blockquote]}">${icon}${quote}</blockquote>\n`
      },

      code(code, infostring, escaped) {
        const lang = (infostring || '').match(/^\S*/)?.[0] || ''
        if (lang === 'mermaid') return `<div class="mermaid">${code}</div>\n`
        const hc = highlightCode(code, lang).replace(/\n/g, '<br>')
        const codeTheme = CODE_THEMES[config.codeTheme] || CODE_THEMES.dark
        const mh = getMacHeader(codeTheme.titleBarBg)
        const br = config.macStyle ? '0 0 8px 8px' : '8px'
        const bd = codeTheme.bg === '#ffffff' ? 'border:1px solid #e8e8e8;' : ''
        return `<div style="margin:16px 0;">${mh}<pre style="background:${codeTheme.bg};${bd}color:${codeTheme.color};padding:16px;border-radius:${br};overflow-x:auto;font-size:${config.codeFontSize}px;line-height:1.5;margin:0;font-family:Monaco,Menlo,monospace;"><code>${hc}</code></pre></div>\n`
      },

      codespan(text) {
        return `<code style="background:#f5f5f5;padding:2px 6px;border-radius:3px;font-family:Monaco,Menlo,monospace;font-size:13px;color:${color};">${text}</code>`
      },

      list(body, ordered, start) {
        listOrderedStack.push(ordered)
        listCounters.push(Number(start))
        const html = body
        listOrderedStack.pop()
        listCounters.pop()
        return `<section style="margin:12px 0;padding-left:8px;">${html}</section>\n`
      },

      listitem(text, task, checked) {
        const ordered = listOrderedStack[listOrderedStack.length - 1]
        const idx = listCounters[listCounters.length - 1]
        listCounters[listCounters.length - 1] = idx + 1
        // 微信不支持 <span display:inline>，序号直接作为文本前缀
        let cleanText = text.replace(/^<p>([\s\S]*?)<\/p>$/, '$1').replace(/<p>([\s\S]*?)<\/p>/g, '$1')

        if (ordered) {
          return `<section style="margin:6px 0;line-height:1.6;padding-left:16px;"><strong style="color:${color};">${idx}.</strong> ${cleanText}</section>\n`
        }
        return `<section style="margin:6px 0;line-height:1.6;padding-left:16px;">• ${cleanText}</section>\n`
      },

      image(href, title, text) {
        const alt = text || ''
        const titleAttr = title ? ` title="${title}"` : ''
        let caption = ''
        if (config.caption !== 'none') {
          let ct = ''
          if (config.caption === 'title' && title) ct = title
          else if (config.caption === 'alt' && alt) ct = alt
          else if (config.caption === 'title-only' && title) ct = title
          else if (config.caption === 'alt-only' && alt) ct = alt
          else if (config.caption === 'filename') ct = href.split('/').pop()
          if (ct) caption = `<div style="text-align:center;font-size:12px;color:#999;margin-top:8px;">${ct}</div>`
        }
        const w = config.imageWidth < 100
          ? `width:${config.imageWidth}%;`
          : 'max-width:100%;'
        return `<div style="text-align:center;margin:16px 0;"><img src="${href}"${titleAttr} style="${w}height:auto;border-radius:${config.imageRadius}px;"></div>${caption}`
      },

      link(href, title, text) {
        if (href === text) return text
        return `<a href="${href}" style="color:${color};text-decoration:none;border-bottom:1px solid ${color};">${text}</a>`
      },

      strong(text) {
        return `<strong style="color:${color};font-weight:bold;">${text}</strong>`
      },

      em(text) {
        return `<em style="font-style:italic;color:#666;">${text}</em>`
      },

      del(text) {
        return `<del style="text-decoration:line-through;color:#999;">${text}</del>`
      },

      table(header, body) {
        return `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;border:1px solid #e0e0e0;border-radius:6px;overflow:hidden;"><thead>${header}</thead><tbody>${body}</tbody></table>\n`
      },

      tablerow(content) {
        return `<tr>${content}</tr>\n`
      },

      tablecell(content, flags) {
        const tag = flags.header ? 'th' : 'td'
        const style = flags.header
          ? `background:${color};color:white;padding:10px 12px;text-align:${flags.align || 'left'};font-weight:bold;`
          : `padding:10px 12px;border-bottom:1px solid #eee;text-align:${flags.align || 'left'};`
        return `<${tag} style="${style}">${content}</${tag}>\n`
      },

      hr() {
        return `<hr style="border:none;border-top:1px solid #eee;margin:24px -28px;width:calc(100% + 56px);">\n`
      },

      text(text) {
        return text
      },

      br() {
        return '<br>'
      },
      html(html) {
        return html
      }
    }

    marked.setOptions({ breaks: true, gfm: true, renderer })

    // Block math pre-processing: $$...$$ before marked splits lines
    markdown = markdown.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
      try {
        return '<div style="text-align:center;margin:16px 0;">' +
          katex.renderToString(formula.trim(), { throwOnError: false, displayMode: true, output: 'html' }) +
          '</div>'
      } catch (e) {
        return match
      }
    })

    // marked v12 bug: CJK characters cause inline bold/italic in list items to be dropped
    // Workaround: replace **...** with placeholders before parse, restore after
    const boldPlaceholders = []
    markdown = markdown.replace(/\*\*(.+?)\*\*/g, (m, p1) => {
      boldPlaceholders.push('<strong>' + p1 + '</strong>')
      return 'XBOLD' + (boldPlaceholders.length - 1) + 'BOLDX'
    })

    let html = marked.parse(markdown)

    // Restore bold placeholders
    html = html.replace(/XBOLD(\d+)BOLDX/g, (m, p1) => boldPlaceholders[parseInt(p1)])
    html = `<section style="max-width:100%;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;line-height:${config.lineHeight};color:#333;font-size:${config.fontSize}px;">\n${html}\n</section>`
    return html
  }

  function processPreviewHtml(html) {
    // Clean up mermaid divs
    html = html.replace(/<div class="mermaid">([\s\S]*?)<\/div>/g, (m, c) => `<div class="mermaid">${c}</div>`)
    return html
  }

  function processExternalRefs(container) {
    container.querySelectorAll('a').forEach(a => {
      a.innerHTML = a.innerHTML.replace(
        /(\[(\d+)\])$/,
        '<sup style="font-size:0.7em;vertical-align:super;color:inherit;opacity:0.7;">$1</sup>'
      )
    })
  }

  return {
    convert,
    preprocessAutoRef,
    renderMermaid,
    prepareContentForWechat,
    getRenderedHtml,
    downloadWechatHTML,
    processPreviewHtml,
    processExternalRefs,
    CODE_THEMES
  }
}
