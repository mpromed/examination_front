<template lang="pug">
.material-viewer
  .material-viewer__header(v-if="material.title && !hideTitle")
    Tag.material-kind-tag(value="Учебный материал" severity="success" icon="pi pi-book")
    h2.material-viewer__title {{ material.title }}
    p.material-viewer__desc(v-if="material.description") {{ material.description }}

  .material-viewer__body
    iframe.material-frame(
      v-if="material.kind === 'pdf'"
      :src="material.url"
    )
    template(v-else-if="material.kind === 'video'")
      video.material-video(v-if="isDirectVideo" :src="material.url" controls)
      iframe.material-frame(v-else :src="embedUrl" allowfullscreen)
    PresentationSlideDeck(v-else-if="material.kind === 'presentation'" :slides="material.slides || []")
    .material-text(v-else ref="textRef" v-html="material.text_body")

  .material-viewer__footer
    .material-viewer__done-indicator(v-if="done")
      i.pi.pi-check-circle.done-icon
      span Материал просмотрен
    Button(
      :label="done ? 'Просмотрено' : 'Далее'"
      :icon="done ? 'pi pi-check' : 'pi pi-chevron-right'"
      iconPos="right"
      :severity="done ? 'success' : undefined"
      :outlined="done"
      :disabled="done"
      @click="$emit('viewed', material.local_id || material.id)"
    )
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import PresentationSlideDeck from './Cabinet/PresentationSlideDeck.vue'

const props = defineProps({
  material: { type: Object, required: true },
  done: { type: Boolean, default: false },
  hideTitle: { type: Boolean, default: false },
})
defineEmits(['viewed'])

const isDirectVideo = computed(() => /\.(mp4|webm|ogg)(\?.*)?$/i.test(String(props.material?.url || '')))

const embedUrl = computed(() => {
  const url = String(props.material?.url || '')
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/)
  if (m) return `https://www.youtube.com/embed/${m[1]}`
  return url
})

const textRef = ref(null)

function wrapImagesWithCaptions() {
  const root = textRef.value
  if (!root) return
  const images = root.querySelectorAll('img:not(.material-figure__img)')
  images.forEach((img) => {
    if (img.closest('.material-figure')) return
    const alt = (img.getAttribute('alt') || '').trim()
    const neighborText = (img.parentElement?.textContent || '').replace(img.alt || '', '').trim()
    const figure = document.createElement('figure')
    figure.className = 'material-figure'
    img.classList.add('material-figure__img')
    img.parentNode.insertBefore(figure, img)
    figure.appendChild(img)
    if (alt && !neighborText.includes(alt)) {
      const caption = document.createElement('figcaption')
      caption.className = 'material-figure__caption'
      caption.textContent = alt
      figure.appendChild(caption)
    }
  })
}

watch(
  () => props.material?.text_body,
  () => nextTick(wrapImagesWithCaptions),
  { immediate: true }
)
</script>

<style scoped lang="scss">
.material-viewer {
  width: 100%;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.material-viewer__header {
  padding: 24px 28px 20px;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 100%);
}

.material-kind-tag {
  margin-bottom: 12px;
}

.material-viewer__title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.3rem;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.01em;
}

.material-viewer__desc {
  margin: 0;
  font-size: var(--fs-md);
  color: var(--mute);
  line-height: 1.6;
}

.material-viewer__body {
  padding: 24px 28px;
  min-height: 200px;
}

.material-frame {
  width: 100%;
  height: 60vh;
  border: none;
  display: block;
  border-radius: 12px;
}

.material-video {
  width: 100%;
  max-height: 60vh;
  border-radius: 12px;
  display: block;
  background: #000;
}

.material-text {
  font-size: 15px;
  line-height: 1.7;
  color: var(--text);
  white-space: pre-wrap;
  max-width: 72ch;

  :deep(h1), :deep(h2), :deep(h3) {
    font-family: var(--font-display);
    color: var(--text);
    margin-top: 1.5em;
    margin-bottom: 0.6em;
  }

  :deep(p) { margin-bottom: 0.9em; }

  :deep(ul), :deep(ol) {
    padding-left: 1.4em;
    margin-bottom: 1em;
  }

  :deep(.material-figure) {
    margin: 1.4em 0;
    max-width: 100%;
  }

  :deep(.material-figure__img) {
    display: block;
    max-width: 100%;
    max-height: 60vh;
    width: auto;
    height: auto;
    margin: 0 auto;
    object-fit: contain;
    border-radius: 12px;
    box-shadow: var(--shadow-sm);
  }

  :deep(.material-figure__caption) {
    margin-top: 8px;
    text-align: center;
    font-size: 13px;
    line-height: 1.4;
    color: var(--mute);
    font-style: italic;
  }
}

.material-viewer__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  padding: 16px 28px 20px;
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.material-viewer__done-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--success);
}

.done-icon {
  color: var(--success);
  font-size: 16px;
}

@media (max-width: 768px) {
  .material-viewer__header { padding: 18px 18px 16px; }
  .material-viewer__body { padding: 16px 18px; }
  .material-viewer__footer {
    padding: 14px 18px 16px;
    flex-direction: column;
    gap: 10px;
    :deep(.p-button) { width: 100%; justify-content: center; }
  }
  /* Видео и PDF на телефоне — по пропорциям кадра, а не во весь экран */
  .material-frame { height: auto; aspect-ratio: 16 / 9; min-height: 200px; max-height: 46vh; }
  .material-viewer__title { font-size: 1.1rem; }
}

@media (max-width: 420px) {
  .material-viewer { border-radius: 14px; }
  .material-viewer__header { padding: 14px 14px 12px; }
  .material-viewer__body { padding: 12px 14px; }
  .material-viewer__footer { padding: 10px 14px 12px; }
}
</style>
