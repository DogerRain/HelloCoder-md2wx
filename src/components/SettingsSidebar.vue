<template>
  <div class="settings-sidebar" :class="{ collapsed: !visible }">
    <div class="settings-body" v-show="visible">
      <div class="settings-tabs">
        <div
          class="settings-tab"
          :class="{ active: activeTab === 'style' }"
          @click="activeTab = 'style'"
        >样式</div>
        <div
          class="settings-tab"
          :class="{ active: activeTab === 'code' }"
          @click="activeTab = 'code'"
        >代码</div>
        <div
          class="settings-tab"
          :class="{ active: activeTab === 'image' }"
          @click="activeTab = 'image'"
        >图片</div>
      </div>

      <!-- 样式 Tab -->
      <div class="settings-content" v-show="activeTab === 'style'">
      <div class="settings-section">
        <div class="settings-title">主题色</div>
        <div class="color-btn-group">
          <div
            v-for="c in themeColors"
            :key="c.value"
            class="color-btn"
            :class="{ active: config.theme === c.value }"
            @click="setTheme(c.value)"
          >
            <span class="color-dot" :style="{ background: c.value }"></span> {{ c.label }}
          </div>
        </div>
        <div class="color-picker-row">
          <input type="color" class="color-picker-input" :value="config.theme" @input="onColorPickerInput">
          <input type="text" class="color-hex-input" :value="config.theme" @change="onHexInput" placeholder="#000000">
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-title">标题</div>
        <div class="settings-desc">H1</div>
        <select class="select-group" :value="config.h1Style" @change="updateConfig('h1Style', $event.target.value)">
          <option value="underline">下划线</option>
          <option value="border-left">左侧边框</option>
          <option value="background">背景色</option>
          <option value="plain">纯文字</option>
        </select>
        <div class="settings-desc" style="margin-top:8px;">H2</div>
        <select class="select-group" :value="config.h2Style" @change="updateConfig('h2Style', $event.target.value)">
          <option value="border-left">左侧边框</option>
          <option value="underline">下划线</option>
          <option value="background">背景色</option>
          <option value="plain">纯文字</option>
        </select>
        <div class="settings-desc" style="margin-top:8px;">H3</div>
        <select class="select-group" :value="config.h3Style" @change="updateConfig('h3Style', $event.target.value)">
          <option value="plain">纯文字</option>
          <option value="underline">下划线</option>
          <option value="border-left">左侧边框</option>
          <option value="background">背景色</option>
        </select>
      </div>

      <div class="settings-section">
        <div class="settings-title">正文</div>
        <div class="settings-desc">字号</div>
        <div class="toggle-group">
          <div
            v-for="v in [14, 15, 16]"
            :key="'fs-' + v"
            class="toggle-btn"
            :class="{ active: config.fontSize === v }"
            @click="updateConfig('fontSize', v)"
          >{{ v }}</div>
        </div>
        <div class="settings-desc" style="margin-top:8px;">行距</div>
        <div class="toggle-group">
          <div
            v-for="v in [1.6, 1.8, 2.0]"
            :key="'lh-' + v"
            class="toggle-btn"
            :class="{ active: config.lineHeight === v }"
            @click="updateConfig('lineHeight', v)"
          >{{ v }}</div>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-title">外链</div>
        <div class="toggle-group">
          <div
            class="toggle-btn"
            :class="{ active: config.autoRef === true }"
            @click="updateConfig('autoRef', true)"
          >转引用</div>
          <div
            class="toggle-btn"
            :class="{ active: config.autoRef === false }"
            @click="updateConfig('autoRef', false)"
          >保持原样</div>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-title">引用块</div>
        <div class="toggle-group">
          <div
            class="toggle-btn"
            :class="{ active: config.blockquote === 'border-left' }"
            @click="updateConfig('blockquote', 'border-left')"
          >边框</div>
          <div
            class="toggle-btn"
            :class="{ active: config.blockquote === 'background' }"
            @click="updateConfig('blockquote', 'background')"
          >背景</div>
          <div
            class="toggle-btn"
            :class="{ active: config.blockquote === 'icon' }"
            @click="updateConfig('blockquote', 'icon')"
          >图标</div>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-title">字数/阅读时间</div>
        <div class="toggle-group">
          <div
            class="toggle-btn"
            :class="{ active: config.readingTime === true }"
            @click="updateConfig('readingTime', true)"
          >开启</div>
          <div
            class="toggle-btn"
            :class="{ active: config.readingTime === false }"
            @click="updateConfig('readingTime', false)"
          >关闭</div>
        </div>
      </div>
    </div>

    <!-- 代码 Tab -->
    <div class="settings-content" v-show="activeTab === 'code'">
      <div class="settings-section">
        <div class="settings-title">主题</div>
        <select class="select-group" :value="config.codeTheme" @change="updateConfig('codeTheme', $event.target.value)">
          <option value="dark">黑色</option>
          <option value="light">浅色</option>
          <option value="gray">灰色</option>
        </select>
      </div>
      <div class="settings-section">
        <div class="settings-title">Mac 风格</div>
        <div class="toggle-group">
          <div
            class="toggle-btn"
            :class="{ active: config.macStyle === true }"
            @click="updateConfig('macStyle', true)"
          >开启</div>
          <div
            class="toggle-btn"
            :class="{ active: config.macStyle === false }"
            @click="updateConfig('macStyle', false)"
          >关闭</div>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-title">字号</div>
        <div class="toggle-group">
          <div
            v-for="v in [12, 13, 14]"
            :key="'cfs-' + v"
            class="toggle-btn"
            :class="{ active: config.codeFontSize === v }"
            @click="updateConfig('codeFontSize', v)"
          >{{ v }}</div>
        </div>
      </div>
    </div>

    <!-- 图片 Tab -->
    <div class="settings-content" v-show="activeTab === 'image'">
      <div class="settings-section">
        <div class="settings-title">图注</div>
        <div class="toggle-group" style="flex-wrap:wrap;">
          <div
            class="toggle-btn"
            :class="{ active: config.caption === 'title' }"
            @click="updateConfig('caption', 'title')"
          >title</div>
          <div
            class="toggle-btn"
            :class="{ active: config.caption === 'alt' }"
            @click="updateConfig('caption', 'alt')"
          >alt</div>
          <div
            class="toggle-btn"
            :class="{ active: config.caption === 'filename' }"
            @click="updateConfig('caption', 'filename')"
          >文件名</div>
          <div
            class="toggle-btn"
            :class="{ active: config.caption === 'none' }"
            @click="updateConfig('caption', 'none')"
          >无</div>
        </div>
        <div style="margin-top:8px;font-size:11px;color:#999;">当前：{{ captionLabel }}</div>
      </div>
      <div class="settings-section">
        <div class="settings-title">圆角</div>
        <div class="toggle-group">
          <div
            v-for="v in [0, 4, 8, 16]"
            :key="'ir-' + v"
            class="toggle-btn"
            :class="{ active: config.imageRadius === v }"
            @click="updateConfig('imageRadius', v)"
          >{{ v === 0 ? '无' : v === 4 ? '小' : v === 8 ? '中' : '大' }}</div>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-title">宽度</div>
        <div class="toggle-group">
          <div
            class="toggle-btn"
            :class="{ active: config.imageWidth === 80 }"
            @click="updateConfig('imageWidth', 80)"
          >80%</div>
          <div
            class="toggle-btn"
            :class="{ active: config.imageWidth === 100 }"
            @click="updateConfig('imageWidth', 100)"
          >100%</div>
        </div>
      </div>
      </div>
    </div>

    <button
      type="button"
      class="settings-toggle"
      :title="visible ? '收起' : '展开'"
      @click="toggleVisible"
    >
      <span class="settings-toggle-icon">{{ visible ? '›' : '‹' }}</span>
      <span class="settings-toggle-text">{{ visible ? '收起' : '展开' }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: true },
  config: { type: Object, required: true }
})

const emit = defineEmits(['update-config', 'update:visible'])

const activeTab = ref('style')

const themeColors = [
  { label: '黑', value: '#333333' },
  { label: '金', value: '#8B4513' },
  { label: '绿', value: '#7B8B6F' },
  { label: '灰', value: '#9E9E9E' },
  { label: '蓝', value: '#1890ff' }
]

const captionLabels = {
  title: 'title 优先',
  alt: 'alt 优先',
  filename: '文件名',
  none: '不显示'
}

const captionLabel = computed(() => {
  return captionLabels[props.config.caption] || props.config.caption
})

function updateConfig(key, value) {
  emit('update-config', key, value)
}

function toggleVisible() {
  emit('update:visible', !props.visible)
}

function setTheme(color) {
  updateConfig('theme', color)
}

function onColorPickerInput(e) {
  updateConfig('theme', e.target.value)
}

function onHexInput(e) {
  const c = e.target.value
  if (/^#[0-9A-Fa-f]{6}$/.test(c)) {
    updateConfig('theme', c)
  }
}
</script>
