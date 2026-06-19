<template lang="pug">
.material-viewer
  .material-viewer__header(v-if="material.title && !hideTitle")
    .material-viewer__kind-badge
      svg(width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
        path(d="M4 19.5A2.5 2.5 0 016.5 17H20")
        path(d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z")
      | Учебный материал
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
    .material-text(v-else v-html="material.text_body")

  .material-viewer__footer
    .material-viewer__done-indicator(v-if="done")
      svg(width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round")
        polyline(points="20 6 9 17 4 12")
      | Материал просмотрен
    button.material-btn(
      :class="done ? 'material-btn--done' : 'material-btn--primary'"
      :disabled="done"
      @click="$emit('viewed', material.local_id || material.id)"
    )
      svg.material-btn__icon(v-if="!done" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round")
        polyline(points="9 18 15 12 9 6")
      | {{ done ? 'Просмотрено' : 'Далее' }}
</template>

<script setup>
import { computed } from 'vue'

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
  background: linear-gradient(135deg, var(--color-primary-50) 0%, #F0F9FF 100%);
}

.material-viewer__kind-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: rgba(5, 150, 105, 0.1);
  border: 1px solid rgba(5, 150, 105, 0.2);
  border-radius: var(--radius-full);
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--success);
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
  font-family: var(--font-ui);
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
  font-family: var(--font-ui);
  font-size: 13px;
  font-weight: 500;
  color: var(--success);
}

.material-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: background var(--motion-fast), transform 0.1s, box-shadow var(--motion-fast);

  &--primary {
    background: var(--primary);
    color: #fff;
    box-shadow: 0 4px 12px rgba(14, 116, 144, 0.28);

    &:hover:not(:disabled) {
      background: var(--primary-hover);
      box-shadow: 0 6px 16px rgba(14, 116, 144, 0.36);
      transform: translateY(-1px);
    }
  }

  &--done {
    background: rgba(5, 150, 105, 0.1);
    color: var(--success);
    cursor: default;
    border: 1px solid rgba(5, 150, 105, 0.2);
  }
}

.material-btn__icon {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .material-viewer__header { padding: 18px 18px 16px; }
  .material-viewer__body { padding: 16px 18px; }
  .material-viewer__footer { padding: 14px 18px 16px; flex-direction: column; gap: 10px; }
  .material-btn { width: 100%; justify-content: center; }
  .material-frame { height: 65vh; }
  .material-viewer__title { font-size: 1.1rem; }
}

@media (max-width: 420px) {
  .material-viewer { border-radius: 14px; }
  .material-viewer__header { padding: 14px 14px 12px; }
  .material-viewer__body { padding: 12px 14px; }
  .material-viewer__footer { padding: 10px 14px 12px; }
}
</style>
