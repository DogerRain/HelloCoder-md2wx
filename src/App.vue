<template>
  <div class="app">
    <Toolbar @reset="resetContent" @toggle-settings="settingsVisible = !settingsVisible" />

    <div class="main-container">
      <EditorPanel
        ref="editorPanel"
        v-model="markdown"
        @change="onEditorChange"
      />

      <PreviewPanel
        ref="previewPanel"
        :markdown="markdown"
        :config="config"
        @toast="showToast"
      />

      <SettingsSidebar
        :visible="settingsVisible"
        :config="config"
        @update-config="onUpdateConfig"
      />
    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="toastMessage" class="toast">{{ toastMessage }}</div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Toolbar from './components/Toolbar.vue'
import EditorPanel from './components/EditorPanel.vue'
import PreviewPanel from './components/PreviewPanel.vue'
import SettingsSidebar from './components/SettingsSidebar.vue'
import { useConfig } from './composables/useConfig.js'
import { useConverter } from './composables/useConverter.js'
import { defaultContent } from './defaultContent.js'

const { config, updateConfig, resetConfig, DEFAULT_CONFIG } = useConfig()
const converter = useConverter(config)

const markdown = ref(defaultContent)
const settingsVisible = ref(true)
const toastMessage = ref('')

const editorPanel = ref(null)
const previewPanel = ref(null)

let toastTimer = null

function showToast(msg) {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2000)
}

function onEditorChange(val) {
  // PreviewPanel watches markdown reactively
}

function onUpdateConfig(key, value) {
  updateConfig(key, value)
}

function resetContent() {
  if (!confirm('重置为默认内容和样式？')) return
  markdown.value = defaultContent
  resetConfig()
  showToast('已重置')
}

// ===== 对外 API（window 全局） =====
// 用法：
//   const html = await window.getWechatHTML('# 标题\n\n内容')
//   await window.downloadWechatHTML('# 标题\n\n内容', { title: '文章标题' })
//   const html = window.convertToWechatHTML('# 标题\n\n内容')  // 纯文本转换，不含 mermaid
onMounted(() => {
  // 同步转换（不含 mermaid 渲染，适合纯文本/代码高亮场景）
  window.convertToWechatHTML = (md) => {
    let processedMd = config.autoRef ? converter.preprocessAutoRef(md) : md
    let result = converter.convert(processedMd)
    return converter.processPreviewHtml(result)
  }

  // 异步转换（含 mermaid 渲染，最终发布用）
  window.getWechatHTML = async (md) => {
    return await converter.getRenderedHtml(md)
  }

  // 异步转换 + 下载 HTML 文件
  window.downloadWechatHTML = async (md, opts = {}) => {
    return await converter.downloadWechatHTML(md, opts)
  }

  console.log('✅ HelloCoder API 已加载：window.getWechatHTML / window.downloadWechatHTML / window.convertToWechatHTML')
})
</script>
