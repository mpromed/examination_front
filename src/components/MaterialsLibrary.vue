<template lang="pug">
.materials-library(v-if="materials.length")
  .materials-library__title Материалы курса
  .materials-library__list
    button.material-card(
      v-for="m in materials"
      :key="m.local_id"
      :class="{ 'material-card--locked': !isUnlocked(m) }"
      :disabled="!isUnlocked(m)"
      @click="$emit('open', m)"
    )
      .material-card__icon(:class="`material-card__icon--${m.kind}`")
        span(v-if="m.kind === 'video'") ▶
        span(v-else-if="m.kind === 'pdf'") 📄
        span(v-else) 📘
      .material-card__body
        .material-card__title {{ m.title || 'Без названия' }}
        .material-card__meta
          span.material-card__kind {{ kindLabel(m.kind) }}
          span.material-card__status(v-if="!isUnlocked(m)") · Откроется позже
          span.material-card__status.material-card__status--done(v-else-if="viewedSet.has(m.local_id)") · Просмотрено
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  materials: { type: Array, required: true },
  viewedIds: { type: Array, default: () => [] },
  // Дополнительный список разблокированных материалов (например, текущий шаг
  // в последовательности). Если не передан — открыты только просмотренные.
  unlockedIds: { type: Array, default: null },
})
defineEmits(['open'])

const viewedSet = computed(() => new Set((props.viewedIds || []).map(String)))
const unlockedSet = computed(() => {
  if (Array.isArray(props.unlockedIds)) return new Set(props.unlockedIds.map(String))
  return null
})

function isUnlocked(m) {
  const id = String(m.local_id)
  if (viewedSet.value.has(id)) return true
  if (unlockedSet.value && unlockedSet.value.has(id)) return true
  // Последовательная разблокировка по порядку materials:
  // материал доступен, если все предыдущие просмотрены.
  const idx = props.materials.findIndex((x) => String(x.local_id) === id)
  if (idx <= 0) return idx === 0
  for (let i = 0; i < idx; i += 1) {
    if (!viewedSet.value.has(String(props.materials[i].local_id))) return false
  }
  return true
}

function kindLabel(kind) {
  if (kind === 'video') return 'Видео'
  if (kind === 'pdf') return 'PDF'
  return 'Текст'
}
</script>

<style scoped lang="scss">
.materials-library {
  max-width: 1200px;
  margin: 16px auto 24px;
  padding: 16px 24px;
  background: var(--card);
  border-top: 1px solid var(--border);
}

.materials-library__title {
  margin: 0 0 12px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--mute);
}

.materials-library__list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.material-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 240px;
  max-width: 320px;
  padding: 12px 14px;
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  text-align: left;
  font-family: var(--font-ui);
  transition: border-color var(--motion-fast), transform var(--motion-fast);

  &:hover:not(:disabled) {
    border-color: var(--primary);
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.12);
  }

  &--locked {
    opacity: 0.55;
    cursor: not-allowed;
  }
}

.material-card__icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  background: rgba(37, 99, 235, 0.08);
  color: var(--primary);

  &--pdf {
    background: rgba(239, 68, 68, 0.08);
    color: #ef4444;
  }
}

.material-card__body {
  min-width: 0;
  flex: 1;
}

.material-card__title {
  font-weight: 600;
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.material-card__meta {
  margin-top: 2px;
  font-size: 11px;
  color: var(--mute);
}

.material-card__status--done {
  color: var(--success);
}

@media (max-width: 768px) {
  .materials-library {
    margin: 12px auto 16px;
    padding: 12px 12px 8px;
  }
  .materials-library__title { margin-bottom: 8px; font-size: 10px; }
  .materials-library__list {
    gap: 8px;
    -webkit-overflow-scrolling: touch;
    scroll-snap-type: x mandatory;
  }
  .material-card {
    min-width: 220px;
    max-width: 75vw;
    padding: 10px 12px;
    scroll-snap-align: start;
  }
  .material-card__icon {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }
  .material-card__title { font-size: 12px; }
  .material-card__meta { font-size: 10px; }
}
</style>
