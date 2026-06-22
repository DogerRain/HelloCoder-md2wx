const SAFE_FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"

const SVG_SHAPE_TAGS = new Set([
  'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line', 'text', 'tspan'
])

export function getSvgDimensions(svgElement) {
  const viewBox = svgElement.viewBox?.baseVal
  if (viewBox && viewBox.width > 0 && viewBox.height > 0) {
    return { width: viewBox.width, height: viewBox.height, minX: viewBox.x, minY: viewBox.y }
  }

  const widthAttr = Number.parseFloat(svgElement.getAttribute('width') || '')
  const heightAttr = Number.parseFloat(svgElement.getAttribute('height') || '')
  if (Number.isFinite(widthAttr) && Number.isFinite(heightAttr) && widthAttr > 0 && heightAttr > 0) {
    return { width: widthAttr, height: heightAttr, minX: 0, minY: 0 }
  }

  const box = svgElement.getBoundingClientRect()
  return {
    width: Math.max(box.width, 1),
    height: Math.max(box.height, 1),
    minX: 0,
    minY: 0
  }
}

function embedComputedStyles(targetRoot, sourceRoot) {
  function walk(source, target) {
    if (!source || !target || source.nodeType !== 1 || target.nodeType !== 1) return

    const tag = target.tagName.toLowerCase()
    const computed = window.getComputedStyle(source)

    if (tag === 'rect') {
      const parent = target.parentNode
      const classes = (target.className?.baseVal || target.className?.toString?.() || '').toLowerCase()
      const parentClasses = (parent?.className?.baseVal || parent?.className?.toString?.() || '').toLowerCase()
      const width = parseFloat(target.getAttribute('width') || '0')
      const height = parseFloat(target.getAttribute('height') || '0')
      const fill = computed.fill || ''

      const isBackground =
        classes.includes('background') ||
        parentClasses.includes('background') ||
        (parent?.tagName?.toLowerCase() === 'g' && parentClasses.includes('background')) ||
        (width > 0 && height > 0 && (fill === '#ffffff' || fill === 'white' || fill === 'rgb(255, 255, 255)'))

      if (isBackground) return
    }

    if (SVG_SHAPE_TAGS.has(tag)) {
      const fill = computed.fill
      const stroke = computed.stroke
      const strokeWidth = computed.strokeWidth

      if (fill) {
        target.style.fill = fill
        if (fill !== 'none') target.setAttribute('fill', fill)
      }
      if (stroke && stroke !== 'none') {
        target.style.stroke = stroke
        target.setAttribute('stroke', stroke)
      } else if (stroke === 'none') {
        target.style.stroke = 'none'
        target.setAttribute('stroke', 'none')
      }
      if (strokeWidth) {
        target.style.strokeWidth = strokeWidth
        target.setAttribute('stroke-width', strokeWidth)
      }

      const dash = computed.strokeDasharray
      if (dash && dash !== 'none') {
        target.style.strokeDasharray = dash
        target.setAttribute('stroke-dasharray', dash)
      }

      const opacity = computed.opacity
      if (opacity && opacity !== '1') target.style.opacity = opacity
    }

    if (tag === 'text' || tag === 'tspan') {
      target.style.fill = computed.fill || computed.color
      target.setAttribute('fill', computed.fill || computed.color)
      target.style.fontFamily = SAFE_FONT_FAMILY
      target.style.fontSize = computed.fontSize
      target.style.fontWeight = computed.fontWeight
      target.setAttribute('font-family', SAFE_FONT_FAMILY)
      if (computed.fontSize) target.setAttribute('font-size', computed.fontSize)
    }

    const sourceChildren = [...source.children]
    const targetChildren = [...target.children]
    sourceChildren.forEach((srcChild, index) => {
      if (targetChildren[index]) walk(srcChild, targetChildren[index])
    })
  }

  walk(sourceRoot, targetRoot)
}

function convertForeignObjectsToText(svgRoot, sourceSvg) {
  const svgNs = 'http://www.w3.org/2000/svg'
  const sourceFos = [...sourceSvg.querySelectorAll('foreignObject')]
  const cloneFos = [...svgRoot.querySelectorAll('foreignObject')]

  cloneFos.forEach((fo, index) => {
    const sourceFo = sourceFos[index]
    const x = Number.parseFloat(fo.getAttribute('x') || '0')
    const y = Number.parseFloat(fo.getAttribute('y') || '0')
    const width = Number.parseFloat(fo.getAttribute('width') || '0')
    const height = Number.parseFloat(fo.getAttribute('height') || '0')
    const contentRoot = sourceFo?.querySelector('div, span, p') || sourceFo
    const computed = contentRoot ? window.getComputedStyle(contentRoot) : null
    const lines = (fo.textContent || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!lines.length) {
      fo.remove()
      return
    }

    const fontSize = Number.parseFloat(computed?.fontSize || '14') || 14
    let fill = computed?.color || '#333333'
    const rgbMatch = fill?.match?.(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number)
      if (r > 200 && g > 200 && b > 200) fill = '#333333'
    }

    const text = document.createElementNS(svgNs, 'text')
    const centerX = x + width / 2
    const baselineOffset = fontSize * 0.35

    text.setAttribute('font-family', SAFE_FONT_FAMILY)
    text.setAttribute('font-size', String(fontSize))
    text.setAttribute('fill', fill)
    text.setAttribute('text-anchor', 'middle')

    if (lines.length === 1) {
      text.setAttribute('x', String(centerX))
      text.setAttribute('y', String(y + height / 2))
      text.setAttribute('dy', String(baselineOffset))
      text.textContent = lines[0]
    } else {
      const lineHeight = fontSize * 1.2
      const totalTextHeight = (lines.length - 1) * lineHeight
      const startY = y + (height - totalTextHeight) / 2
      lines.forEach((line, lineIndex) => {
        const tspan = document.createElementNS(svgNs, 'tspan')
        tspan.setAttribute('x', String(centerX))
        tspan.setAttribute('y', String(startY + lineIndex * lineHeight))
        tspan.setAttribute('dy', String(baselineOffset))
        tspan.setAttribute('fill', fill)
        tspan.textContent = line
        text.appendChild(tspan)
      })
    }

    fo.parentNode?.insertBefore(text, fo)
    fo.remove()
  })
}

/** 将当前主题的计算样式写入克隆 SVG，避免导出/复制时丢失主题色 */
export function prepareSvgForExport(svgRoot, sourceSvg) {
  embedComputedStyles(svgRoot, sourceSvg)
  convertForeignObjectsToText(svgRoot, sourceSvg)

  svgRoot.querySelectorAll('marker path, marker polygon').forEach((path) => {
    const computed = window.getComputedStyle(path)
    const fill = computed.fill
    if (fill) {
      path.setAttribute('fill', fill)
      path.style.fill = fill
    }
  })

  svgRoot.querySelectorAll('style').forEach((node) => node.remove())
  svgRoot.querySelectorAll('script').forEach((node) => node.remove())
  svgRoot.style.removeProperty('background')
  svgRoot.style.removeProperty('background-color')
  svgRoot.style.removeProperty('background-image')
  svgRoot.removeAttribute('style')
}

/** 将 live SVG 处理为适合微信公众号的 HTML 字符串 */
export function prepareMermaidSvgHtml(liveSvg) {
  const { width, height, minX, minY } = getSvgDimensions(liveSvg)
  const clone = liveSvg.cloneNode(true)
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  clone.setAttribute('viewBox', `${minX} ${minY} ${width} ${height}`)
  clone.setAttribute('width', `${width}`)
  clone.setAttribute('height', `${height}`)

  prepareSvgForExport(clone, liveSvg)

  clone.querySelectorAll('rect').forEach((rect) => {
    const fill = (rect.getAttribute('fill') || '').trim().toLowerCase()
    const classes = (rect.className?.baseVal || rect.className?.toString?.() || '').toLowerCase()
    const parentClasses = (rect.parentNode?.className?.baseVal || rect.parentNode?.className?.toString?.() || '').toLowerCase()
    const isBackground =
      classes.includes('background') ||
      parentClasses.includes('background') ||
      fill === '#ffffff' || fill === 'white' || fill === '#fff' ||
      fill === 'rgb(255, 255, 255)' || fill === 'rgba(255, 255, 255, 1)'
    if (isBackground) rect.remove()
  })

  const svgNs = 'http://www.w3.org/2000/svg'
  const bgRect = document.createElementNS(svgNs, 'rect')
  bgRect.setAttribute('x', String(minX))
  bgRect.setAttribute('y', String(minY))
  bgRect.setAttribute('width', String(width))
  bgRect.setAttribute('height', String(height))
  bgRect.setAttribute('fill', '#ffffff')
  clone.insertBefore(bgRect, clone.firstChild)

  clone.setAttribute('style', 'max-width:100%;height:auto;display:block;margin:16px auto;background:#fff;border-radius:8px;')

  return new XMLSerializer().serializeToString(clone)
}
