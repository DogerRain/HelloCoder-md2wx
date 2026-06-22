export function drawSvgToCanvas(payload, scale) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const svgBlob = new Blob([payload.svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(payload.width * scale)
        canvas.height = Math.ceil(payload.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('无法创建画布'))
          return
        }

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.fillStyle = payload.background || '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas)
      } catch (err) {
        reject(err)
      } finally {
        URL.revokeObjectURL(url)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('SVG 解析失败'))
    }

    img.src = url
  })
}

export function drawSvgToPngDataUrl(payload, scale) {
  return drawSvgToCanvas(payload, scale).then((canvas) => canvas.toDataURL('image/png'))
}

export function getRasterScale() {
  return Math.max(2, window.devicePixelRatio || 1)
}
