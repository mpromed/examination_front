<template lang="pug">
.active-step
  .active-step__grid
    .active-step__main
      .step-card
        .step-card__hero(v-if="imageUrl")
          img.step-card__image(:src="imageUrl" :alt="title")
          .step-card__hero-overlay
        .step-card__body
          .step-card__meta-row
            span.step-card__index Шаг {{ stepIndex + 1 }} из {{ totalSteps }}
            span.kind-badge(:class="kindBadgeClass") {{ kindLabel }}
            span.status-badge(:class="statusBadgeClass") {{ statusLabel }}
          h2.step-card__title {{ title }}
          p.step-card__description(v-if="description") {{ description }}

          .step-card__metrics(v-if="showMetrics")
            .metric-tile
              p.metric-tile__label Порог сдачи
              p.metric-tile__value ≥ {{ passThreshold }}%

          slot(name="content")

          .step-card__cta.step-card__cta--desktop(v-if="showCta")
            button.step-btn(
              :class="ctaClass"
              :disabled="ctaDisabled"
              @click="$emit('action')"
            )
              svg.step-btn__icon(v-if="!ctaDisabled" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round")
                polygon(points="5 3 19 12 5 21 5 3")
              | {{ ctaLabel }}

  .step-card__cta.step-card__cta--mobile(v-if="showCta")
    button.step-btn(
      :class="ctaClass"
      :disabled="ctaDisabled"
      @click="$emit('action')"
    )
      svg.step-btn__icon(v-if="!ctaDisabled" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round")
        polygon(points="5 3 19 12 5 21 5 3")
      | {{ ctaLabel }}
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
  ctaLabel: { type: String, default: 'Начать' },
  ctaDisabled: { type: Boolean, default: false },
  showCta: { type: Boolean, default: true },
})

defineEmits(['action'])

const kindLabel = computed(() => (props.kind === 'material' ? 'Материал' : 'Тест'))
const kindBadgeClass = computed(() => (props.kind === 'material' ? 'kind-badge--material' : 'kind-badge--test'))

const statusLabel = computed(() => {
  if (props.locked) return 'Заблокирован'
  if (props.done) return 'Пройден'
  return 'Доступен'
})

const statusBadgeClass = computed(() => {
  if (props.locked) return 'status-badge--locked'
  if (props.done) return 'status-badge--done'
  if (props.attempts > 0) return 'status-badge--failed'
  return 'status-badge--active'
})

const showMetrics = computed(() => props.kind === 'test' && props.passThreshold != null)

const ctaClass = computed(() => {
  if (props.ctaDisabled) return 'step-btn--disabled'
  return 'step-btn--primary'
})
</script>

<style scoped lang="scss">
.active-step {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px;
  padding-bottom: 100px;
  animation: fadeIn var(--motion-normal) ease;
}

.active-step__grid {
  display: grid;
  grid-template-columns: 1fr;
}

.step-card {
  display: flex;
  flex-direction: row;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  min-height: 280px;
  transition: box-shadow var(--motion-normal);

  &:hover { box-shadow: var(--shadow-lg); }

  @media (max-width: 640px) {
    flex-direction: column;
    min-height: unset;
    border-radius: 16px;
  }
}

.step-card__hero {
  flex-shrink: 0;
  width: 280px;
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
  background: linear-gradient(to right, transparent 60%, rgba(0, 0, 0, 0.08));

  @media (max-width: 640px) {
    background: linear-gradient(to top, rgba(0, 0, 0, 0.25) 0%, transparent 60%);
  }
}

.step-card__body {
  flex: 1;
  min-width: 0;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
}

.step-card__meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.step-card__index {
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--mute);
  font-weight: 500;
  margin-right: 4px;
}

.kind-badge, .status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.kind-badge--test {
  background: rgba(14, 116, 144, 0.1);
  color: var(--primary);
  border: 1px solid rgba(14, 116, 144, 0.2);
}

.kind-badge--material {
  background: rgba(5, 150, 105, 0.1);
  color: var(--success);
  border: 1px solid rgba(5, 150, 105, 0.2);
}

.status-badge--done {
  background: rgba(5, 150, 105, 0.1);
  color: var(--success);
  border: 1px solid rgba(5, 150, 105, 0.2);
}

.status-badge--active {
  background: rgba(14, 116, 144, 0.08);
  color: var(--primary);
  border: 1px solid rgba(14, 116, 144, 0.15);
}

.status-badge--failed {
  background: rgba(220, 38, 38, 0.08);
  color: var(--destructive);
  border: 1px solid rgba(220, 38, 38, 0.15);
}

.status-badge--locked {
  background: rgba(100, 116, 139, 0.08);
  color: var(--mute);
  border: 1px solid rgba(100, 116, 139, 0.15);
}

.step-card__title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.35rem;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.01em;
}

.step-card__description {
  margin: 0 0 22px;
  font-size: var(--fs-md);
  line-height: 1.65;
  color: var(--mute);
  flex: 1;
}

.step-card__metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 24px;

  @media (max-width: 640px) { grid-template-columns: repeat(2, 1fr); }
}

.metric-tile {
  background: linear-gradient(135deg, var(--color-primary-50), #F0F9FF);
  border: 1px solid var(--color-primary-100);
  border-radius: 12px;
  padding: 14px 16px;
}

.metric-tile__label {
  margin: 0 0 5px;
  font-family: var(--font-ui);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--primary);
  font-weight: 500;
  opacity: 0.8;
}

.metric-tile__value {
  margin: 0;
  font-family: var(--font-ui);
  font-weight: 800;
  font-size: 18px;
  color: var(--primary);

  &--success { color: var(--success); }
  &--danger { color: var(--destructive); }
}

.step-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  padding: 11px 24px;
  border: none;
  border-radius: 12px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  cursor: pointer;
  transition: background var(--motion-fast), transform 0.1s, box-shadow var(--motion-fast);

  &--primary {
    background: var(--primary);
    color: #fff;
    box-shadow: 0 4px 14px rgba(14, 116, 144, 0.3);

    &:hover:not(:disabled) {
      background: var(--primary-hover);
      box-shadow: 0 6px 18px rgba(14, 116, 144, 0.38);
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
    }
  }

  &--disabled {
    background: var(--muted);
    color: var(--mute);
    cursor: not-allowed;
    box-shadow: none;
  }
}

.step-btn__icon {
  flex-shrink: 0;
}

.step-card__cta--desktop {
  display: none;
  @media (min-width: 640px) { display: flex; gap: 12px; margin-top: auto; }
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
  backdrop-filter: blur(12px);
  z-index: 30;

  .step-btn { width: 100%; min-height: 50px; }

  @media (min-width: 640px) { display: none; }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .active-step { padding: 16px; padding-bottom: 90px; }
  .step-card__body { padding: 16px 18px; }
  .step-card__title { font-size: 1.1rem; }
}

@media (max-width: 420px) {
  .active-step { padding: 8px; padding-bottom: 84px; }
  .step-card__body { padding: 12px 14px; }
  .step-card__title { font-size: 1rem; }
  .step-card__metrics { grid-template-columns: 1fr 1fr; gap: 6px; }
  .metric-tile { padding: 10px 12px; }
  .step-card__cta--mobile { padding: 10px 12px; }
}
</style>
