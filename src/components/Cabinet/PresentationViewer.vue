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

      <template v-else-if="slides.length">
        <div class="pv-counter num">Слайд {{ index + 1 }} из {{ slides.length }}</div>
        <div class="pv-slide">
          <div v-if="current.title" class="pv-slide-title">{{ current.title }}</div>
          <ul v-if="bodyParagraphs.length" class="pv-slide-list">
            <li v-for="(p, i) in bodyParagraphs" :key="i">{{ p }}</li>
          </ul>
          <div v-if="current.images.length" class="pv-slide-images">
            <img v-for="(img, i) in current.images" :key="i" :src="img.url" :alt="`Изображение слайда ${index + 1}`" />
          </div>
          <div v-if="!current.title && !bodyParagraphs.length && !current.images.length" class="pv-slide-empty">
            Слайд без текста и изображений
          </div>
        </div>
        <div class="pv-actions">
          <button class="btn" :disabled="index === 0" @click="index -= 1">← Назад</button>
          <button class="btn primary" :disabled="index === slides.length - 1" @click="index += 1">Далее →</button>
          <div class="pv-dots">
            <button
              v-for="(s, i) in slides"
              :key="i"
              class="pv-dot"
              :class="{ active: i === index }"
              :title="s.title || `Слайд ${i + 1}`"
              @click="index = i"
            ></button>
          </div>
        </div>
      </template>

      <div v-else class="pv-status">В файле не нашлось слайдов.</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'

const props = defineProps({
  fileName: { type: String, default: 'Презентация' },
  // Promise<{slideCount, slides}> — из presentationStore.getParsedSlides(id)
  slidesPromise: { type: Object, required: true },
})
defineEmits(['close'])

const loading = ref(true)
const error = ref('')
const slides = ref([])
const index = ref(0)

const current = computed(() => slides.value[index.value] || { title: '', paragraphs: [], images: [] })
// первый абзац уже показан как заголовок слайда — не дублируем его в списке
const bodyParagraphs = computed(() => current.value.paragraphs.slice(current.value.title ? 1 : 0))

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
.pv-counter { font-family: var(--mono); font-size: 12px; color: var(--ink-faint); }
.pv-slide {
  min-height: 220px; padding: 22px 24px; border-radius: var(--r-md); background: var(--surface-2);
  border: 1px solid var(--line); display: flex; flex-direction: column; gap: 12px;
}
.pv-slide-title { font-family: var(--display); font-weight: 650; font-size: 17px; color: var(--ink); }
.pv-slide-list { margin: 0; padding-left: 20px; color: var(--ink-soft); font-size: 14px; line-height: 1.6; }
.pv-slide-list li { margin-bottom: 4px; }
.pv-slide-images { display: flex; flex-wrap: wrap; gap: 10px; }
.pv-slide-images img { max-width: 260px; max-height: 220px; border-radius: 8px; border: 1px solid var(--line); object-fit: contain; background: #fff; }
.pv-slide-empty { color: var(--ink-faint); font-size: 13px; font-style: italic; }
.pv-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pv-dots { display: flex; flex-wrap: wrap; gap: 5px; margin-left: auto; max-width: 100%; }
.pv-dot {
  width: 9px; height: 9px; border-radius: 50%; border: none; background: var(--line-strong);
  cursor: pointer; padding: 0;
}
.pv-dot.active { background: var(--accent); }
</style>
