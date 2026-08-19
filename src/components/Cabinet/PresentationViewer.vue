<template>
  <div class="pv-overlay" @click.self="$emit('close')">
    <div class="pv-box">
      <div class="pv-head">
        <div>
          <div class="pv-eyebrow">Презентация</div>
          <h2 class="pv-title">{{ fileName }}</h2>
        </div>
        <button class="pv-close" title="Закрыть" @click="$emit('close')">✕</button>
      </div>

      <div v-if="loading" class="pv-status">
        <span class="spinner"></span>
        <span>Разбираю .pptx — для большого файла может занять пару секунд…</span>
      </div>
      <div v-else-if="error" class="pv-status crit">Не удалось разобрать файл: {{ error }}</div>

      <PresentationSlideDeck v-else-if="slides.length" :slides="slides" />

      <div v-else class="pv-status">В файле не нашлось слайдов.</div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import PresentationSlideDeck from './PresentationSlideDeck.vue'

const props = defineProps({
  fileName: { type: String, default: 'Презентация' },
  // Promise<{slideCount, slides}> — из presentationStore.getParsedSlides(id)
  slidesPromise: { type: Object, required: true },
})
defineEmits(['close'])

const loading = ref(true)
const error = ref('')
const slides = ref([])

onMounted(async () => {
  try {
    const result = await props.slidesPromise
    slides.value = result?.slides || []
  } catch (e) {
    error.value = e?.message || String(e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.pv-overlay {
  position: fixed; inset: 0; z-index: 1200; background: rgba(15, 20, 30, .6);
  display: flex; align-items: center; justify-content: center; padding: 24px;
}
.pv-box {
  width: min(880px, 100%); max-height: 90vh; overflow-y: auto;
  background: var(--surface); border-radius: var(--r-lg); box-shadow: var(--sh-2, 0 20px 60px rgba(0,0,0,.3));
  padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 16px;
}
.pv-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.pv-eyebrow { font-family: var(--mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--accent); }
.pv-title { margin: 2px 0 0; font-family: var(--display); font-size: 18px; font-weight: 650; color: var(--ink); word-break: break-word; }
.pv-close {
  flex: 0 0 auto; width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--line);
  background: var(--surface-2); color: var(--ink-faint); cursor: pointer; font-size: 14px;
}
.pv-close:hover { background: var(--crit-soft); color: var(--crit); }
.pv-status { display: flex; align-items: center; gap: 10px; padding: 20px 0; color: var(--ink-soft); font-size: 14px; }
.pv-status.crit { color: var(--crit-ink); }
</style>
