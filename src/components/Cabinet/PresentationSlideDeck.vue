<template>
  <div class="psd">
    <div class="psd-counter num">Слайд {{ index + 1 }} из {{ slides.length }}</div>
    <div class="psd-slide">
      <div v-if="current.title" class="psd-slide-title">{{ current.title }}</div>
      <ul v-if="bodyParagraphs.length" class="psd-slide-list">
        <li v-for="(p, i) in bodyParagraphs" :key="i">{{ p }}</li>
      </ul>
      <div v-if="current.images.length" class="psd-slide-images">
        <img v-for="(img, i) in current.images" :key="i" :src="img.url" :alt="`Изображение слайда ${index + 1}`" />
      </div>
      <div v-if="!current.title && !bodyParagraphs.length && !current.images.length" class="psd-slide-empty">
        Слайд без текста и изображений
      </div>
    </div>
    <div class="psd-actions">
      <button class="btn" :disabled="index === 0" @click="index -= 1">← Назад</button>
      <button class="btn primary" :disabled="index === slides.length - 1" @click="index += 1">Далее →</button>
      <div class="psd-dots">
        <button
          v-for="(s, i) in slides"
          :key="i"
          class="psd-dot"
          :class="{ active: i === index }"
          :title="s.title || `Слайд ${i + 1}`"
          @click="index = i"
        ></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  // [{index, title, paragraphs, images}] — уже разобранные слайды, не промис
  slides: { type: Array, required: true },
})

const index = ref(0)
const current = computed(() => props.slides[index.value] || { title: '', paragraphs: [], images: [] })
// первый абзац уже показан как заголовок слайда — не дублируем его в списке
const bodyParagraphs = computed(() => current.value.paragraphs.slice(current.value.title ? 1 : 0))
</script>

<style scoped>
.psd { display: flex; flex-direction: column; gap: 14px; }
.psd-counter { font-family: var(--mono); font-size: 12px; color: var(--ink-faint); }
.psd-slide {
  min-height: 220px; padding: 22px 24px; border-radius: var(--r-md); background: var(--surface-2);
  border: 1px solid var(--line); display: flex; flex-direction: column; gap: 12px;
}
.psd-slide-title { font-family: var(--display); font-weight: 650; font-size: 17px; color: var(--ink); }
.psd-slide-list { margin: 0; padding-left: 20px; color: var(--ink-soft); font-size: 14px; line-height: 1.6; }
.psd-slide-list li { margin-bottom: 4px; }
.psd-slide-images { display: flex; flex-wrap: wrap; gap: 10px; }
.psd-slide-images img { max-width: 260px; max-height: 220px; border-radius: 8px; border: 1px solid var(--line); object-fit: contain; background: #fff; }
.psd-slide-empty { color: var(--ink-faint); font-size: 13px; font-style: italic; }
.psd-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.psd-dots { display: flex; flex-wrap: wrap; gap: 5px; margin-left: auto; max-width: 100%; }
.psd-dot {
  width: 9px; height: 9px; border-radius: 50%; border: none; background: var(--line-strong);
  cursor: pointer; padding: 0;
}
.psd-dot.active { background: var(--accent); }
</style>
