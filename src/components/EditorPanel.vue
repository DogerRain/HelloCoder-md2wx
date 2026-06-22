<template>
  <div class="editor-panel">
    <div class="panel-header">
      <div class="panel-header-left">
        <span class="panel-label">Markdown</span>
      </div>
      <span style="font-size: 11px;">{{ wordCount }} 字</span>
    </div>
    <div class="editor-wrapper" ref="editorWrapper">
      <textarea ref="textarea"></textarea>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const textarea = ref(null)
const editorWrapper = ref(null)
const wordCount = ref(0)
let editor = null
let isInternalChange = false

function updateWordCount(text) {
  const count = text.replace(/\s/g, '').length
  wordCount.value = count
}

onMounted(() => {
  // CodeMirror 5 is loaded via CDN, available as window.CodeMirror
  editor = window.CodeMirror.fromTextArea(textarea.value, {
    mode: 'markdown',
    lineNumbers: true,
    lineWrapping: true,
    extraKeys: {
      'Ctrl-A': (cm) => cm.execCommand('selectAll'),
      'Cmd-A': (cm) => cm.execCommand('selectAll')
    }
  })

  // Set initial content
  if (props.modelValue) {
    editor.setValue(props.modelValue)
  }

  editor.on('change', () => {
    if (isInternalChange) return
    const val = editor.getValue()
    emit('update:modelValue', val)
    emit('change', val)
    updateWordCount(val)
  })

  // Initial word count
  updateWordCount(editor.getValue())

  // Ensure proper sizing
  setTimeout(() => {
    editor.refresh()
  }, 0)
})

// Sync parent modelValue changes back to CodeMirror (e.g. after reset)
watch(() => props.modelValue, (newVal) => {
  if (editor && editor.getValue() !== newVal) {
    isInternalChange = true
    editor.setValue(newVal)
    updateWordCount(newVal)
    isInternalChange = false
  }
})

// Expose methods for parent to access
function setValue(text) {
  if (editor) {
    isInternalChange = true
    editor.setValue(text)
    updateWordCount(text)
    isInternalChange = false
  }
}

function getValue() {
  return editor ? editor.getValue() : ''
}

defineExpose({ setValue, getValue })
</script>
