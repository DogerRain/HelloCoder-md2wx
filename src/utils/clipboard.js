export function waitForImages(container) {
  const images = [...container.querySelectorAll('img')]
  if (!images.length) return Promise.resolve()

  return Promise.all(
    images.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve()
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true })
        img.addEventListener('error', resolve, { once: true })
      })
    })
  )
}

export function waitForLayout() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  })
}

export async function copyHtmlToClipboard(htmlContent) {
  const plain = new DOMParser().parseFromString(htmlContent, 'text/html').body.textContent || ''

  if (window.isSecureContext && navigator.clipboard?.write && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([htmlContent], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' })
        })
      ])
      return true
    } catch {
      // fall through to execCommand
    }
  }

  const holder = document.createElement('div')
  holder.contentEditable = 'true'
  holder.innerHTML = htmlContent
  holder.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;'
  document.body.appendChild(holder)

  const range = document.createRange()
  range.selectNodeContents(holder)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)

  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    sel.removeAllRanges()
    document.body.removeChild(holder)
  }

  return ok
}
