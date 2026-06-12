<template lang="pug">
.history-wrapper
  .history-summary(v-if="sequence.length")
    .summary-card
      p.summary-card__label Завершено
      p.summary-card__value {{ completedCount }}/{{ testSteps.length }}
    .summary-card
      p.summary-card__label Успешность
      p.summary-card__value(:class="{ 'summary-card__value--accent': successRate >= 70 }") {{ successRate }}%
    .summary-card
      p.summary-card__label Средний балл
      p.summary-card__value {{ avgScoreText }}

  .history-empty(v-if="!sequence.length || !testSteps.length")
    .history-empty__icon 📚
    h3.history-empty__title Курс не настроен
    p.history-empty__text Адаптивная последовательность не задана

  .history-empty(v-else-if="!attemptedItems.length")
    .history-empty__icon ⏱
    h3.history-empty__title Ещё нет попыток
    p.history-empty__text Пройдите первый тест — история появится здесь

  .history-timeline(v-else)
    .timeline-line
    .history-item(
      v-for="(item, idx) in attemptedItems"
      :key="item.index + '-' + (item.remedial ? 'r' : 'm')"
      :class="itemClass(item)"
    )
      .history-item__dot
        span {{ markerIcon(item) }}

      .history-item__card
        .history-item__header
          .history-item__meta
            p.history-item__step {{ item.remedial ? 'Доработка' : 'Тест ' + (idx + 1) }}
            h3.history-item__title {{ itemTitle(item) }}
          .history-item__status(:class="statusClass(item)") {{ statusText(item) }}

        p.history-item__desc(v-if="item.bestPercent != null") {{ itemDescription(item) }}

        .history-item__score(v-if="item.bestPercent != null")
          .score-bar
            .score-bar__fill(:style="{ width: item.bestPercent + '%', backgroundColor: scoreColor(item) }")
          .score-row
            span {{ Math.round(item.bestPercent) }}%
            span(v-if="item.pass_threshold") порог: {{ item.pass_threshold }}%

        .history-item__actions
          button.retake-btn(@click="$emit('retake', item.test_id)") Пройти заново
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  sequence: { type: Array, required: true },
  materialsById: { type: Object, default: () => ({}) },
  testsById: { type: Object, default: () => ({}) },
})

defineEmits(['retake'])

const testSteps = computed(() => props.sequence.filter((s) => s.kind === 'test'))

const attemptedItems = computed(() => {
  const items = []
  for (const step of testSteps.value) {
    if (step.bestPercent != null) {
      items.push({ ...step, remedial: false })
    }
    for (const r of step.remedialItems || []) {
      if (r.bestPercent != null) {
        items.push({ ...r, index: step.index, pass_threshold: step.pass_threshold, remedial: true })
      }
    }
  }
  return items
})

const completedCount = computed(() => testSteps.value.filter((s) => s.done).length)

const successRate = computed(() => {
  const done = testSteps.value.filter((s) => s.done)
  if (!done.length) return 0
  const passed = done.filter((s) => s.pass_threshold == null || (s.bestPercent != null && s.bestPercent >= s.pass_threshold))
  return Math.round((passed.length / done.length) * 100)
})

const avgScore = computed(() => {
  const withScore = testSteps.value.filter((s) => s.bestPercent != null)
  if (!withScore.length) return null
  const sum = withScore.reduce((acc, s) => acc + s.bestPercent, 0)
  return Math.round(sum / withScore.length)
})

const avgScoreText = computed(() => (avgScore.value != null ? `${avgScore.value}%` : '—'))

function isCurrentStep(item) {
  return item.unlocked && !item.done
}

function itemTitle(item) {
  return props.testsById[item.test_id]?.name || `Тест #${item.test_id}`
}

function itemClass(item) {
  if (item.done) return 'history-item--done'
  if (isCurrentStep(item)) return 'history-item--current'
  if (!item.unlocked) return 'history-item--locked'
  return ''
}

function markerIcon(item) {
  if (item.done) return '✓'
  if (isCurrentStep(item)) return '▶'
  return '◯'
}

function statusClass(item) {
  if (item.done) return 'status--done'
  if (isCurrentStep(item)) return 'status--current'
  return 'status--locked'
}

function statusText(item) {
  if (item.done) return 'Пройден'
  if (isCurrentStep(item)) return 'Текущий'
  return 'Ожидает'
}

function scoreColor(item) {
  if (item.pass_threshold == null) return 'var(--success)'
  return item.bestPercent >= item.pass_threshold ? 'var(--success)' : 'var(--destructive)'
}

function itemDescription(item) {
  if (item.done) {
    const pct = item.bestPercent != null ? Math.round(item.bestPercent) : '—'
    const thr = item.pass_threshold ?? '—'
    return `Результат: ${pct}% (требовалось ${thr}%)`
  }
  if (item.unlocked && item.bestPercent != null) {
    return `Последняя попытка: ${Math.round(item.bestPercent)}% (требуется ${item.pass_threshold ?? '—'}%)`
  }
  return null
}
</script>

<style scoped lang="scss">
.history-wrapper {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
  font-family: var(--font-ui);
}

/* Summary */
.history-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 32px;

  @media (max-width: 640px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
}

.summary-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  text-align: center;
}

.summary-card__label {
  margin: 0 0 6px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--mute);
  font-weight: 500;
}

.summary-card__value {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.6rem;
  line-height: 1.1;
  color: var(--text);

  &--accent { color: var(--primary); }
}

/* Empty */
.history-empty {
  text-align: center;
  padding: 48px 24px;
}

.history-empty__icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.history-empty__title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.1rem;
  color: var(--text);
}

.history-empty__text {
  margin: 0;
  color: var(--mute);
  font-size: 0.9rem;
}

/* Timeline */
.history-timeline {
  position: relative;
  padding-left: 8px;
}

.timeline-line {
  position: absolute;
  left: 27px;
  top: 20px;
  bottom: 20px;
  width: 2px;
  background: var(--border);
}

.history-item {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  position: relative;

  &--current .history-item__dot {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
    animation: pulse 1.8s ease-in-out infinite;
  }

  &--done .history-item__dot {
    background: var(--success);
    border-color: var(--success);
    color: #fff;
  }

  &--locked {
    opacity: 0.6;
  }
}

.history-item__dot {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  margin-top: 12px;
  border-radius: 50%;
  border: 2px solid var(--border);
  background: var(--card);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--mute);
  z-index: 1;
}

.history-item__card {
  flex: 1;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 18px;
  transition: box-shadow var(--motion-fast);

  .history-item--current & {
    border-color: rgba(14, 116, 144, 0.3);
    background: rgba(14, 116, 144, 0.03);
  }

  .history-item--done & {
    border-color: rgba(16, 185, 129, 0.2);
  }
}

.history-item__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.history-item__step {
  margin: 0 0 3px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--mute);
  font-weight: 500;
}

.history-item__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 0.95rem;
  line-height: 1.4;
  color: var(--text);
}

.history-item__status {
  padding: 4px 10px;
  border-radius: 99px;
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;

  &.status--done {
    background: rgba(16, 185, 129, 0.1);
    color: var(--success);
  }

  &.status--current {
    background: rgba(14, 116, 144, 0.1);
    color: var(--primary);
  }

  &.status--locked {
    background: var(--surface);
    color: var(--mute);
  }
}

.history-item__desc {
  margin: 0 0 10px;
  font-size: 0.82rem;
  color: var(--mute);
  line-height: 1.5;
}

.history-item__score { margin-top: 8px; }

.score-bar {
  height: 5px;
  background: var(--surface);
  border-radius: 99px;
  overflow: hidden;
  margin-bottom: 5px;
}

.score-bar__fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.4s ease-out;
}

.score-row {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 500;
  color: var(--mute);
}

.history-item__actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.retake-btn {
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  background: var(--card);
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 500;
  color: var(--primary);
  cursor: pointer;
  transition: background var(--motion-fast), border-color var(--motion-fast);

  &:hover {
    background: var(--color-primary-50);
    border-color: var(--primary);
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(14,116,144,0.3); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 5px rgba(14,116,144,0); }
}

@media (max-width: 768px) {
  .history-wrapper { padding: 16px; }
  .history-item__header { flex-direction: column; gap: 6px; }
  .timeline-line { left: 19px; }
  .history-item__dot { width: 28px; height: 28px; font-size: 11px; margin-top: 10px; }
  .history-item { gap: 12px; }
  .summary-card__value { font-size: 1.3rem; }
}

@media (max-width: 420px) {
  .history-wrapper { padding: 8px; }
  .history-summary { gap: 6px; }
  .summary-card { padding: 10px 8px; }
  .summary-card__value { font-size: 1.1rem; }
  .summary-card__label { font-size: 9px; }
  .history-item__card { padding: 12px; }
  .history-item__title { font-size: 0.88rem; }
  .timeline-line { left: 14px; }
  .history-item__dot { width: 22px; height: 22px; font-size: 10px; margin-top: 8px; }
  .history-item { gap: 8px; }
}
</style>
