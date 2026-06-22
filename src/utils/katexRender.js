import { drawSvgToPngDataUrl, getRasterScale } from './svgRasterize.js'

const KATEX_STYLE_PROPS = [
  'align-content', 'align-items', 'align-self', 'border', 'border-bottom', 'border-left',
  'border-right', 'border-top', 'bottom', 'box-sizing', 'color', 'display', 'flex',
  'flex-direction', 'font-family', 'font-size', 'font-stretch', 'font-style', 'font-weight',
  'height', 'left', 'letter-spacing', 'line-height', 'margin', 'margin-bottom', 'margin-left',
  'margin-right', 'margin-top', 'max-height', 'max-width', 'min-height', 'min-width', 'opacity',
  'overflow', 'padding', 'padding-bottom', 'padding-left', 'padding-right', 'padding-top',
  'position', 'right', 'text-align', 'text-decoration', 'top', 'transform', 'vertical-align',
  'white-space', 'width'
]

function inlineComputedStyles(source, target) {
  if (!source || !target || source.nodeType !== 1 || target.nodeType !== 1) return

  const computed = window.getComputedStyle(source)
  for (const prop of KATEX_STYLE_PROPS) {
    const value = computed.getPropertyValue(prop)
    if (value) target.style.setProperty(prop, value)
  }

  const sourceChildren = [...source.children]
  const targetChildren = [...target.children]
  sourceChildren.forEach((srcChild, index) => {
    if (targetChildren[index]) inlineComputedStyles(srcChild, targetChildren[index])
  })
}

function buildKatexSvgPayload(sourceEl) {
  const rect = sourceEl.getBoundingClientRect()
  const width = Math.max(Math.ceil(rect.width), sourceEl.offsetWidth, 1)
  const height = Math.max(Math.ceil(rect.height), sourceEl.offsetHeight, 1)

  const clone = sourceEl.cloneNode(true)
  clone.querySelectorAll('.katex-mathml').forEach((node) => node.remove())
  inlineComputedStyles(sourceEl, clone)

  const wrapper = document.createElement('div')
  wrapper.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml')
  wrapper.style.cssText = `width:${width}px;height:${height}px;display:inline-block;background:#fff;overflow:visible;`
  wrapper.appendChild(clone)

  const xhtml = new XMLSerializer().serializeToString(wrapper)
  const svg =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<foreignObject width="100%" height="100%">${xhtml}</foreignObject>` +
    `</svg>`

  return { svg, width, height, background: '#ffffff' }
}

async function katexDisplayToImg(sourceEl) {
  const payload = buildKatexSvgPayload(sourceEl)
  return drawSvgToPngDataUrl(payload, getRasterScale())
}

function replaceWithImg(wrapper, dataUrl) {
  const img = document.createElement('img')
  img.src = dataUrl
  img.alt = 'formula'
  img.setAttribute('style', 'max-width:100%;height:auto;display:inline-block;vertical-align:middle;')
  const newWrap = document.createElement('div')
  newWrap.setAttribute('style', 'text-align:center;margin:16px 0;')
  newWrap.appendChild(img)
  wrapper.replaceWith(newWrap)
}

/** 将块级 KaTeX 公式转为 PNG 图片，适配微信公众号复制/导出 */
export async function prepareKatexForWechat(container, sourceContainer) {
  const displays = [...container.querySelectorAll('.katex-display')]
  const sourceDisplays = sourceContainer
    ? [...sourceContainer.querySelectorAll('.katex-display')]
    : displays

  for (let i = 0; i < displays.length; i++) {
    const display = displays[i]
    const sourceDisplay = sourceDisplays[i] || display
    const wrapper =
      display.closest('div[style*="text-align:center"]') ||
      display.closest('div[style*="text-align: center"]') ||
      display.parentElement
    if (!wrapper) continue

    try {
      const dataUrl = await katexDisplayToImg(sourceDisplay)
      replaceWithImg(wrapper, dataUrl)
    } catch {
      inlineComputedStyles(sourceDisplay, display)
    }
  }
}
