<template lang="pug">
.material-viewer
  .material-title(v-if="material.title") {{ material.title }}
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
    el-button(type="primary" :disabled="done" @click="$emit('viewed', material.id)") {{ done ? 'Просмотрено' : 'Прочитано / Далее' }}
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  material: { type: Object, required: true },
  done: { type: Boolean, default: false },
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
  border: 1px solid #ebeef5;
  background: #fff;
  padding: 16px;
  box-sizing: border-box;
}
.material-title {
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
  font-size: 18px;
  margin-bottom: 8px;
}
.material-desc {
  color: #606266;
  margin-bottom: 12px;
}
.material-frame {
  width: 100%;
  height: 60vh;
  border: none;
}
.material-video {
  width: 100%;
  max-height: 60vh;
}
.material-text {
  font-family: 'Open Sans', sans-serif;
  font-size: 15px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.material-actions {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}
</style>
