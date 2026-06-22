import { reactive } from 'vue'

const STORAGE_KEY = 'wechat-converter-config'

export const DEFAULT_CONFIG = {
  theme: '#333333',
  h1Style: 'underline',
  h2Style: 'border-left',
  h3Style: 'plain',
  fontSize: 15,
  lineHeight: 1.8,
  blockquote: 'border-left',
  codeTheme: 'dark',
  macStyle: true,
  codeFontSize: 13,
  caption: 'none',
  autoRef: true,
  imageRadius: 8,
  imageWidth: 100,
  readingTime: false
}

function loadConfig() {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return { ...DEFAULT_CONFIG, ...JSON.parse(s) }
  } catch (e) {}
  return { ...DEFAULT_CONFIG }
}

function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch (e) {}
}

export function useConfig() {
  const config = reactive(loadConfig())

  function updateConfig(key, value) {
    config[key] = value
    saveConfig(config)
  }

  function resetConfig() {
    Object.assign(config, { ...DEFAULT_CONFIG })
    localStorage.removeItem(STORAGE_KEY)
  }

  return { config, updateConfig, resetConfig, DEFAULT_CONFIG }
}
