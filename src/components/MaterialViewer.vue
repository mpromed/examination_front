<template lang="pug">
.material-viewer
  .material-title(v-if="material.title && !hideTitle") {{ material.title }}
  .material-desc(v-if="material.description") {{ material.description }}
  .material-body
    iframe(
      v-if="material.kind === 'pdf'"
      :src="material.url"
      class="material-frame"
    )
    template(v-else-if="material.kind === 'video'")
      video(v-if="isDirectVideo" :src="material.url" controls class="material-video")
      iframe(v-else :src="embedUrl" class="material-frame" allowfullscreen)
    .material-text(v-else v-html="material.text_body")
  .material-actions
    el-button(type="primary" :disabled="done" @click="$emit('viewed', material.local_id || material.id)") {{ done ? 'Просмотрено' : 'Прочитано / Далее' }}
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

<style scoped>
.material-viewer {
  width: 100%;
  border: 1px solid #E2E8F0;
  background: #fff;
  padding: 16px;
  box-sizing: border-box;
}
.material-title {
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-weight: 700;
  font-size: 18px;
  margin-bottom: 8px;
}
.material-desc {
  color: #475569;
  margin-bottom: 12px;
}
.material-frame {
  width: 100%;
  height: 60vh;
  border: none;
  display: block;
}
.material-video {
  width: 100%;
  max-height: 60vh;
}
.material-text {
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 15px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.material-actions {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .material-viewer { padding: 12px; }
  .material-title { font-size: 16px; }
  .material-frame { height: 70vh; }
  .material-video { max-height: 50vh; }
  .material-actions { justify-content: stretch; }
  .material-actions .el-button { flex: 1; }
}
</style>

<style>
/* Внутри модалки библиотеки материалов dialog растягивается на всю высоту,
   а PDF/iframe заполняет всё доступное место внутри body. */
/* Overlay без прокрутки — диалог сам центрируется */
.el-overlay-dialog:has(.material-dialog) {
  overflow: hidden !important;
}

/* Абсолютное центрирование — не зависит от margin-top El Plus */
.material-dialog.el-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  margin: 0 !important;
  height: 90vh;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}
.material-dialog .el-dialog__header {
  flex-shrink: 0;
}
.material-dialog .el-dialog__body {
  flex: 1;
  min-height: 0;
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
}
.material-dialog .material-viewer {
  border: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.material-dialog .material-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
.material-dialog .material-frame {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}
.material-dialog .material-video {
  flex: 1;
  width: 100%;
  max-height: 100%;
  min-height: 0;
  object-fit: contain;
}
.material-dialog .material-actions {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .material-dialog.el-dialog {
    height: 94vh;
    max-height: 94vh;
  }
}
</style>
