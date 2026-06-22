<template>
  <div class="preview-panel">
    <div class="panel-header">
      <div class="panel-header-left">
        <span class="panel-label">预览</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:11px;">{{ wordCount }} 字</span>
        <button class="btn btn-secondary btn-sm" @click="$emit('reset')">重置</button>
        <button class="btn btn-secondary btn-sm" :disabled="isRendering" @click="exportHtml">导出 HTML</button>
        <button class="btn btn-primary btn-sm" :disabled="isRendering || isCopying" @click="copyRichText">{{ isCopying ? '复制中...' : '复制' }}</button>
      </div>
    </div>
    <div class="preview-wrapper" ref="previewWrapper" tabindex="0" @mousedown="focusPreview" @keydown="handlePreviewKeydown">
      <div class="wechat-preview" ref="previewEl" v-html="html"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useConverter } from '../composables/useConverter.js'
import { copyHtmlToClipboard, waitForImages, waitForLayout } from '../utils/clipboard.js'

const props = defineProps({
  markdown: { type: String, default: '' },
  config: { type: Object, required: true }
})

const emit = defineEmits(['toast', 'reset'])

const previewEl = ref(null)
const previewWrapper = ref(null)
const html = ref('')
const wordCount = ref(0)
const isRendering = ref(false)
const isCopying = ref(false)

const converter = useConverter(props.config)

async function updatePreview(md) {
  let processedMd = md
  if (props.config.autoRef) {
    processedMd = converter.preprocessAutoRef(md)
  }
  let result = converter.convert(processedMd)
  result = converter.processPreviewHtml(result)
  // 从渲染后的 HTML 提取纯文本，统计字数
  const tmp = document.createElement('div')
  tmp.innerHTML = result
  wordCount.value = (tmp.textContent || '').replace(/\s/g, '').length

  // 在正文顶部插入阅读时间条
  const readingTimeBar = props.config.readingTime && wordCount.value > 0
    ? `<section style="padding:12px 16px;margin:0 0 20px;border-left:3px solid #ccc;background:#f6f6f6;font-size:13px;color:#666;border-radius:0 4px 4px 0;font-style:italic;word-break:break-all;"><span style="font-style:normal;">⏳</span> 字数 ${wordCount.value}，阅读大约需 ${Math.max(1, Math.ceil(wordCount.value / 500))} 分钟</section>`
    : ''
  html.value = readingTimeBar + result

  await nextTick()
  if (!previewEl.value) return

  isRendering.value = true
  try {
    await converter.renderMermaid(previewEl.value)
    converter.processExternalRefs(previewEl.value)
  } finally {
    isRendering.value = false
  }
}

watch(() => props.markdown, (newMd) => {
  updatePreview(newMd)
}, { immediate: true })

watch(() => props.config.theme, () => {
  updatePreview(props.markdown)
})

watch(() => props.config.h1Style, () => updatePreview(props.markdown))
watch(() => props.config.h2Style, () => updatePreview(props.markdown))
watch(() => props.config.h3Style, () => updatePreview(props.markdown))
watch(() => props.config.fontSize, () => updatePreview(props.markdown))
watch(() => props.config.lineHeight, () => updatePreview(props.markdown))
watch(() => props.config.blockquote, () => updatePreview(props.markdown))
watch(() => props.config.codeTheme, () => updatePreview(props.markdown))
watch(() => props.config.macStyle, () => updatePreview(props.markdown))
watch(() => props.config.codeFontSize, () => updatePreview(props.markdown))
watch(() => props.config.caption, () => updatePreview(props.markdown))
watch(() => props.config.autoRef, () => updatePreview(props.markdown))
watch(() => props.config.imageRadius, () => updatePreview(props.markdown))
watch(() => props.config.imageWidth, () => updatePreview(props.markdown))
watch(() => props.config.readingTime, () => updatePreview(props.markdown))

function focusPreview() {
  previewWrapper.value?.focus({ preventScroll: true })
}

function handlePreviewKeydown(e) {
  if (e.key !== 'a' || !(e.ctrlKey || e.metaKey)) return
  const preview = previewEl.value
  if (!preview) return
  e.preventDefault()
  const range = document.createRange()
  range.selectNodeContents(preview)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

async function copyRichText() {
  const preview = previewEl.value
  if (!preview || isRendering.value || isCopying.value) return

  isCopying.value = true

  const staging = preview.cloneNode(true)
  staging.style.cssText = `position:fixed;left:0;top:0;width:${preview.offsetWidth}px;opacity:0;pointer-events:none;z-index:-1;`
  document.body.appendChild(staging)

  try {
    await converter.prepareContentForWechat(staging, preview)
    await waitForImages(staging)
    await waitForLayout()

    const ok = await copyHtmlToClipboard(staging.innerHTML)
    emit('toast', ok ? '已复制，粘贴到公众号编辑器即可' : '复制失败，请重试')
  } catch {
    emit('toast', '复制失败，请重试')
  } finally {
    document.body.removeChild(staging)
    isCopying.value = false
  }
}

async function exportHtml() {
  if (isRendering.value) return
  isRendering.value = true
  try {
    await converter.downloadWechatHTML(props.markdown, {
      title: '微信公众号文章',
      filename: `wechat-${Date.now()}.html`
    })
    emit('toast', 'HTML 已导出')
  } catch (err) {
    emit('toast', '导出失败')
  } finally {
    isRendering.value = false
  }
}

function refresh() {
  updatePreview(props.markdown)
}

defineExpose({ refresh })
</script>
