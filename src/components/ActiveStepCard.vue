<template lang="pug">
.active-step
  .active-step__grid
    .active-step__main
      .step-card
        .step-card__hero(v-if="imageUrl")
          img.step-card__image(:src="imageUrl" :alt="title")
          .step-card__hero-overlay
        .step-card__body
          p.step-card__index Шаг {{ stepIndex + 1 }} из {{ totalSteps }}
          h2.step-card__title {{ title }}
          p.step-card__description(v-if="description") {{ description }}

          .step-card__metrics(v-if="showMetrics")
            .metric-tile
              p.metric-tile__label Порог сдачи
              p.metric-tile__value ≥ {{ passThreshold }}%
            .metric-tile
              p.metric-tile__label Лучший результат
              p.metric-tile__value(:class="bestPercentClass") {{ bestPercentText }}
            .metric-tile
              p.metric-tile__label Попыток
              p.metric-tile__value {{ attempts }}

          slot(name="content")

          .step-card__cta.step-card__cta--desktop(v-if="showCta")
            button.step-btn(
              :class="ctaClass"
              :disabled="ctaDisabled"
              @click="$emit('action')"
            ) {{ ctaLabel }}

    .active-step__sidebar(v-if="showSidebar")
      .sidebar-card
        p.sidebar-card__label Прогресс курса
        .sidebar-card__progress-row
          span.sidebar-card__pct {{ Math.round(progressPercent) }}%
          span.sidebar-card__count {{ completed }}/{{ totalSteps }}
        .sidebar-card__bar
          .sidebar-card__bar-fill(:style="{ width: progressPercent + '%' }")

      .sidebar-card(v-if="requirementText")
        p.sidebar-card__label Требование
        p.sidebar-card__req {{ requirementText }}

  .step-card__cta.step-card__cta--mobile(v-if="showCta")
    button.step-btn(
      :class="ctaClass"
      :disabled="ctaDisabled"
      @click="$emit('action')"
    ) {{ ctaLabel }}
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  stepIndex: { type: Number, required: true },
  totalSteps: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  kind: { type: String, default: 'test' },
  locked: { type: Boolean, default: false },
  done: { type: Boolean, default: false },
  passThreshold: { type: Number, default: null },
  bestPercent: { type: Number, default: null },
  attempts: { type: Number, default: 0 },
  completed: { type: Number, default: 0 },
  progressPercent: { type: Number, default: 0 },
  ctaLabel: { type: String, default: 'Начать' },
  ctaDisabled: { type: Boolean, default: false },
  requirementText: { type: String, default: '' },
  showSidebar: { type: Boolean, default: true },
  showCta: { type: Boolean, default: true },
})

defineEmits(['action'])

const kindLabel = computed(() => (props.kind === 'material' ? '📖 Материал' : '🧪 Тест'))
const kindBadgeClass = computed(() => (props.kind === 'material' ? 'kind-badge--material' : 'kind-badge--test'))

const statusLabel = computed(() => {
  if (props.locked) return 'Заблокирован'
  if (props.done) return 'Пройден'
  if (props.attempts > 0) return 'Не пройден'
  return 'Доступен'
})

const statusBadgeClass = computed(() => {
  if (props.locked) return 'status-badge--locked'
  if (props.done) return 'status-badge--done'
  if (props.attempts > 0) return 'status-badge--failed'
  return 'status-badge--active'
})

const showMetrics = computed(() => props.kind === 'test' && props.passThreshold != null)

const bestPercentText = computed(() => {
  if (props.bestPercent == null) return '—'
  return `${Math.round(props.bestPercent)}%`
})

const bestPercentClass = computed(() => {
  if (props.bestPercent == null) return ''
  const passed = props.bestPercent >= (props.passThreshold || 0)
  return passed ? 'metric-tile__value--success' : 'metric-tile__value--danger'
})

const ctaClass = computed(() => {
  if (props.ctaDisabled) return 'step-btn--disabled'
  return 'step-btn--primary'
})
</script>

<style scoped lang="scss">
.active-step {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  padding-bottom: 100px;
  animation: fadeIn var(--motion-normal) ease;
}

.active-step__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;

  @media (min-width: 1024px) {
    grid-template-columns: 1fr 288px;
  }
}

.step-card {
  display: flex;
  flex-direction: row;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  min-height: 260px;

  @media (max-width: 640px) {
    flex-direction: column;
    min-height: unset;
  }
}

.step-card__hero {
  flex-shrink: 0;
  width: 260px;
  position: relative;
  overflow: hidden;
  background: var(--muted);

  @media (max-width: 640px) {
    width: 100%;
    aspect-ratio: 16 / 7;
    min-height: 140px;
    max-height: 200px;
  }
}

.step-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
}

.step-card__hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, transparent 70%, rgba(0, 0, 0, 0.06));

  @media (max-width: 640px) {
    background: linear-gradient(to top, rgba(0, 0, 0, 0.2) 0%, transparent 60%);
  }
}

.step-card__badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  justify-content: space-between;
}

.kind-badge, .status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

.kind-badge--test {
  background: rgba(37, 99, 235, 0.12);
  color: var(--primary);
}

.kind-badge--material {
  background: rgba(16, 185, 129, 0.12);
  color: var(--success);
}

.status-badge--done {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success);
}

.status-badge--active {
  background: rgba(37, 99, 235, 0.1);
  color: var(--primary);
}

.status-badge--failed {
  background: rgba(239, 68, 68, 0.1);
  color: var(--destructive);
}

.status-badge--locked {
  background: rgba(107, 114, 128, 0.1);
  color: var(--mute);
}

.step-card__body {
  flex: 1;
  min-width: 0;
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
}

.step-card__index {
  margin: 0 0 6px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--mute);
}

.step-card__title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.2rem;
  line-height: 1.35;
  color: var(--text);
}

.step-card__description {
  margin: 0 0 20px;
  font-size: var(--fs-md);
  line-height: 1.6;
  color: var(--mute);
}

.step-card__metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 20px;

  @media (min-width: 640px) { grid-template-columns: repeat(3, 1fr); }
}

.metric-tile {
  background: var(--muted);
  border-radius: 12px;
  padding: 12px;
}

.metric-tile__label {
  margin: 0 0 4px;
  font-family: var(--font-ui);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
}

.metric-tile__value {
  margin: 0;
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 15px;
  color: var(--text);

  &--success { color: var(--success); }
  &--danger { color: var(--destructive); }
}

.step-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 20px;
  border: none;
  border-radius: 12px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-md);
  cursor: pointer;
  transition: background var(--motion-fast);

  &--primary {
    background: var(--primary);
    color: var(--primary-foreground);

    &:hover:not(:disabled) { background: var(--color-primary-700); }
  }

  &--disabled {
    background: var(--muted);
    color: var(--mute);
    cursor: not-allowed;
  }
}

.step-card__cta--desktop {
  display: none;
  @media (min-width: 640px) { display: flex; gap: 12px; }
}

.step-card__cta--mobile {
  display: flex;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: var(--card);
  border-top: 1px solid var(--border);
  z-index: 30;

  .step-btn { width: 100%; min-height: 48px; }

  @media (min-width: 640px) { display: none; }
}

.active-step__sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sidebar-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}

.sidebar-card__label {
  margin: 0 0 12px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--mute);
}

.sidebar-card__progress-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 8px;
}

.sidebar-card__pct {
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 1.4rem;
  color: var(--text);
}

.sidebar-card__count {
  font-family: var(--font-ui);
  font-size: 12px;
  color: var(--mute);
}

.sidebar-card__bar {
  height: 6px;
  background: var(--muted);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.sidebar-card__bar-fill {
  height: 100%;
  background: var(--primary);
  border-radius: var(--radius-full);
  transition: width 0.5s;
}

.sidebar-card__req {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--text);
  line-height: 1.5;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .active-step { padding: 16px; padding-bottom: 90px; }
  .step-card__body { padding: 16px; }
}

@media (max-width: 420px) {
  .active-step { padding: 8px; padding-bottom: 84px; }
  .step-card__body { padding: 12px; }
  .step-card__title { font-size: 1rem; }
  .step-card__metrics { grid-template-columns: 1fr 1fr; gap: 6px; }
  .metric-tile { padding: 8px; }
  .metric-tile__label { font-size: 9px; }
  .metric-tile__value { font-size: 13px; }
  .step-card__cta--mobile { padding: 10px 12px; }
}
</style>
