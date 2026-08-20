/**
 * Тема кабинета — светлая/тёмная, один переключатель на всё приложение
 * (экран выбора роли и все кабинеты читают одни и те же токены в
 * cabinet.css). Без явного выбора пользователя тема следует системной
 * (prefers-color-scheme); explicit-выбор сохраняется в localStorage и
 * ставится атрибутом html[data-theme], который переопределяет системную
 * тему в CSS (см. cabinet.css).
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const THEME_KEY = 'cabTheme:v1'

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
}

function readStored() {
  try { return localStorage.getItem(THEME_KEY) } catch { return null } // null = авто, следует системе
}

function applyToDocument(explicit) {
  if (typeof document === 'undefined') return
  if (explicit) document.documentElement.dataset.theme = explicit
  else delete document.documentElement.dataset.theme
}

// Модульный singleton — общее состояние на все компоненты без отдельного стора.
const explicitTheme = ref(readStored()) // null | 'light' | 'dark'
const systemDark = ref(systemPrefersDark())
applyToDocument(explicitTheme.value)

export function useTheme() {
  let media
  onMounted(() => {
    media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const onChange = (e) => { systemDark.value = e.matches }
    media?.addEventListener?.('change', onChange)
    onBeforeUnmount(() => media?.removeEventListener?.('change', onChange))
  })

  const effective = () => explicitTheme.value || (systemDark.value ? 'dark' : 'light')

  function setTheme(t) {
    explicitTheme.value = t
    applyToDocument(t)
    try {
      if (t) localStorage.setItem(THEME_KEY, t)
      else localStorage.removeItem(THEME_KEY)
    } catch { /* приватный режим */ }
  }

  function toggle() {
    setTheme(effective() === 'dark' ? 'light' : 'dark')
  }

  return { explicitTheme, systemDark, effective, setTheme, toggle }
}
