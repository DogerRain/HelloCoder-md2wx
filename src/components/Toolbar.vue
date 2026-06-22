<template>
  <div class="toolbar">
    <div class="toolbar-left">
      <a href="/" class="logo">
        <span class="logo-icon" aria-hidden="true">
          <img src="/favicon.svg" alt="" width="32" height="32" />
        </span>
        <span class="logo-text">HelloCoder - Markdown转公众号</span>
      </a>
    </div>
    <div class="toolbar-right">
      <button class="btn btn-ghost" @click="$emit('reset')">重置</button>
      <button class="btn btn-ghost" @click="$emit('toggle-settings')">设置</button>
    </div>
  </div>
</template>

<script setup>
defineEmits(['reset', 'toggle-settings'])
</script>
