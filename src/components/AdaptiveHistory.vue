<template lang="pug">
.history-wrapper
  .history-summary(v-if="sequence.length")
    .summary-card
      p.summary-card__label Завершено
      p.summary-card__value {{ completedCount }}/{{ testSteps.length }}
    .summary-card
      p.summary-card__label Средний балл
      p.summary-card__value {{ avgScoreText }}

  .history-empty(v-if="!sequence.length || !testSteps.length")
    i.pi.pi-book.history-empty__icon
    h3.history-empty__title Курс не настроен
    p.history-empty__text Адаптивная последовательность не задана

  .history-empty(v-else-if="!attemptedItems.length")
    i.pi.pi-clock.history-empty__icon
    h3.history-empty__title Ещё нет попыток
    p.history-empty__text Пройдите первый тест — история появится здесь

  .history-timeline(v-else)
    .history-item(
      v-for="(item, idx) in attemptedItems"
      :key="item.index + '-' + (item.remedial ? 'r' : 'm')"
      :class="itemClass(item)"
    )
      .history-item__dot
        i.pi(:class="dotIcon(item)")

      .history-item__card
        .history-item__header
          .history-item__meta
            p.history-item__step {{ item.remedial ? 'Доработка ' + remedialNumber(idx) : 'Тест ' + testNumber(idx) }}
            h3.history-item__title {{ itemTitle(item) }}
          Tag(:value="statusText(item)" :severity="tagSeverity(item)" rounded size="small")

        p.history-item__desc(v-if="item.bestPercent != null") {{ itemDescription(item) }}

        .history-item__score(v-if="item.bestPercent != null")
          ProgressBar.score-pbar(
            :value="Math.round(item.bestPercent)"
            :show-value="false"
            :pt="{ value: { style: { background: scoreColor(item) } } }"
          )
          .score-row
            span {{ Math.round(item.bestPercent) }}%
            span(v-if="item.pass_threshold") порог: {{ item.pass_threshold }}%

        .history-item__actions
          Button(
            label="Пройти заново"
            icon="pi pi-refresh"
            size="small"
            outlined
            @click="$emit('retake', item.test_id)"
          )
</template>

<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'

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

function mainPassed(step) {
  if (step.pass_threshold == null) return step.done
  return step.bestPercent != null && step.bestPercent >= step.pass_threshold
}

const completedCount = computed(() => testSteps.value.filter(mainPassed).length)

const avgScore = computed(() => {
  const withScore = testSteps.value.filter((s) => s.bestPercent != null)
  if (!withScore.length) return null
  const sum = withScore.reduce((acc, s) => acc + s.bestPercent, 0)
  return Math.round(sum / withScore.length)
})

const avgScoreText = computed(() => (avgScore.value != null ? `${avgScore.value}%` : '—'))

function testNumber(idx) {
  let n = 0
  for (let i = 0; i <= idx; i++) {
    if (!attemptedItems.value[i].remedial) n++
  }
  return n
}

function remedialNumber(idx) {
  let n = 0
  for (let i = 0; i <= idx; i++) {
    if (attemptedItems.value[i].remedial) n++
  }
  return n
}

function isCurrentStep(item) {
  return item.unlocked && !item.done
}

function itemTitle(item) {
  return props.testsById[item.test_id]?.name || `Тест #${item.test_id}`
}

function itemClass(item) {
  if (item.done && mainPassed(item)) return 'history-item--done'
  if (item.done || item.bestPercent != null) return 'history-item--attempted'
  if (isCurrentStep(item)) return 'history-item--current'
  if (!item.unlocked) return 'history-item--locked'
  return ''
}

function dotIcon(item) {
  if (item.done && mainPassed(item)) return 'pi-check'
  if (item.bestPercent != null) return 'pi-times'
  if (isCurrentStep(item)) return 'pi-play'
  return 'pi-circle'
}

function tagSeverity(item) {
  if (item.done && mainPassed(item)) return 'success'
  if (item.bestPercent != null) return 'warn'
  if (isCurrentStep(item)) return 'info'
  return 'secondary'
}

function statusText(item) {
  if (item.done && mainPassed(item)) return 'Пройден'
  if (item.bestPercent != null) return 'Не сдан'
  if (isCurrentStep(item)) return 'Текущий'
  return 'Ожидает'
}

function scoreColor(item) {
  if (item.pass_threshold == null) return 'var(--success)'
  return item.bestPercent >= item.pass_threshold ? 'var(--success)' : '#DC2626'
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
  max-width: 860px;
  margin: 0 auto;
  padding: var(--section-y) var(--gutter);
  font-family: var(--font-ui);
}

.history-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 32px;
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
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--mute);
  font-weight: 500;
}

.summary-card__value {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: var(--fluid-2xl);
  line-height: 1.1;
  color: var(--text);
}

.history-empty {
  text-align: center;
  padding: 48px 24px;
}

.history-empty__icon {
  font-size: 40px;
  color: var(--mute);
  opacity: 0.5;
  margin-bottom: 12px;
  display: block;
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

.history-timeline {
  position: relative;
  padding-left: 8px;
}

.history-item {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  position: relative;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 19px;
    top: 44px;
    bottom: -12px;
    width: 2px;
    background: var(--border);
    z-index: 0;
  }

  &--done:not(:last-child)::after { background: var(--success); }
  &--attempted:not(:last-child)::after { background: #F59E0B; }
  &--current:not(:last-child)::after { background: var(--primary); }

  &--current .history-item__dot {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--color-on-primary);
    animation: pulse 1.8s ease-in-out infinite;
  }

  &--done .history-item__dot {
    background: var(--success);
    border-color: var(--success);
    color: var(--color-on-success);
  }

  &--attempted .history-item__dot {
    background: #F59E0B;
    border-color: #F59E0B;
    color: #3B2E08;
  }

  &--locked { opacity: 0.6; }
}

.history-item__dot {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  margin-top: 10px;
  border-radius: 50%;
  border: 2px solid var(--border);
  background: var(--card);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: var(--mute);
  z-index: 1;
}

.history-item__card {
  flex: 1;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 18px;

  .history-item--current & {
    border-color: rgba(14,116,144,0.3);
    background: rgba(14,116,144,0.03);
  }

  .history-item--done & { border-color: rgba(16,185,129,0.2); }

  .history-item--attempted & {
    border-color: rgba(245,158,11,0.3);
    background: rgba(245,158,11,0.02);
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

.history-item__desc {
  margin: 6px 0 10px;
  font-size: 0.82rem;
  color: var(--mute);
  line-height: 1.5;
}

.history-item__score { margin-top: 8px; }

.score-pbar {
  margin-bottom: 5px;
  :deep(.p-progressbar) { height: 5px; border-radius: 99px; }
}

:deep(.p-progressbar) {
  height: 5px;
  border-radius: 99px;
  background: var(--color-muted-200);
}

:deep(.p-progressbar-value) {
  border-radius: 99px;
  transition: width 0.4s ease-out;
}

.score-row {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 500;
  color: var(--mute);
}

.history-item__actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(14,116,144,0.3); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 5px rgba(14,116,144,0); }
}

@media (max-width: 768px) {
  .history-wrapper { padding: 16px; }
  .history-item__header { flex-direction: column; gap: 6px; }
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
  .history-item__dot { width: 22px; height: 22px; font-size: 10px; margin-top: 8px; }
  .history-item { gap: 8px; }
}
</style>
