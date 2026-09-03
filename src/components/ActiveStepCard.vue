<template lang="pug">
.active-step
  .step-card
    .step-card__inner
      .step-card__hero(v-if="imageUrl")
        img.step-card__image(:src="imageUrl" :alt="title")
        .step-card__hero-overlay
        span.step-card__hero-badge
          i.pi.pi-bolt
          | Шаг {{ stepIndex + 1 }}

      .step-card__body
        .step-card__meta-row
          span.step-card__index(v-if="!imageUrl") Шаг {{ stepIndex + 1 }} из {{ totalSteps }}
          span.step-card__index(v-else) из {{ totalSteps }}
          Tag(:value="kindLabel" :severity="kindSeverity" rounded)
          Tag(:value="statusLabel" :severity="statusSeverity" rounded)

        h2.step-card__title {{ title }}
        p.step-card__description(v-if="description") {{ description }}

        .step-card__metrics(v-if="showMetrics")
          .metric-tile
            .metric-tile__icon
              i.pi.pi-flag-fill
            .metric-tile__text
              p.metric-tile__label Порог сдачи
              p.metric-tile__value ≥ {{ passThreshold }}%

        slot(name="content")

        .step-card__cta.step-card__cta--desktop(v-if="showCta")
          Button(
            :label="ctaLabel"
            :icon="ctaDisabled ? 'pi pi-lock' : 'pi pi-play'"
            :disabled="ctaDisabled"
            :severity="ctaDisabled ? 'secondary' : undefined"
            size="large"
            @click="$emit('action')"
          )

  .step-card__cta--mobile(v-if="showCta")
    Button(
      :label="ctaLabel"
      :icon="ctaDisabled ? 'pi pi-lock' : 'pi pi-play'"
      :disabled="ctaDisabled"
      :severity="ctaDisabled ? 'secondary' : undefined"
      class="w-full"
      size="large"
      @click="$emit('action')"
    )
</template>

<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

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
const kindSeverity = computed(() => (props.kind === 'material' ? 'success' : 'info'))

const statusLabel = computed(() => {
  if (props.locked) return 'Заблокирован'
  if (props.done) return 'Пройден'
  return 'Доступен'
})

const statusSeverity = computed(() => {
  if (props.locked) return 'secondary'
  if (props.done) return 'success'
  return 'info'
})

const showMetrics = computed(() => props.kind === 'test' && props.passThreshold != null)
</script>

<style scoped lang="scss">
.active-step {
  width: 100%;
  max-width: var(--content-w);
  margin-inline: auto;
  padding: var(--section-y) var(--gutter) clamp(32px, 4vw, 56px);
  animation: fadeIn var(--motion-normal) ease;

  @media (max-width: 640px) {
    padding-bottom: 100px;
  }
}

.step-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--card-radius);
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06), 0 2px 6px rgba(15, 23, 42, 0.04);
}

.step-card__inner {
  display: flex;
  flex-direction: row;
  min-height: clamp(300px, 26vw, 380px);

  @media (max-width: 760px) {
    flex-direction: column;
    min-height: unset;
  }
}

.step-card__hero {
  flex-shrink: 0;
  width: clamp(280px, 32%, 440px);
  position: relative;
  overflow: hidden;
  background: var(--muted);

  @media (max-width: 760px) {
    width: 100%;
    aspect-ratio: 16 / 8;
    min-height: 160px;
    max-height: 240px;
  }
}

.step-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 18%;
}

.step-card__hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, transparent 55%, rgba(0, 0, 0, 0.10));

  @media (max-width: 760px) {
    background: linear-gradient(to top, rgba(0, 0, 0, 0.28) 0%, transparent 55%);
  }
}

.step-card__hero-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  background: rgba(14, 116, 144, 0.92);
  color: #fff;
  font-size: var(--fluid-xs);
  font-weight: 700;
  letter-spacing: 0.02em;
  backdrop-filter: blur(4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  .pi { font-size: 11px; }
}

.step-card__body {
  flex: 1;
  min-width: 0;
  padding: clamp(22px, 2.6vw, 40px) clamp(24px, 3vw, 48px);
  display: flex;
  flex-direction: column;
}

.step-card__meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: clamp(12px, 1.4vw, 18px);
}

.step-card__index {
  font-size: var(--fluid-xs);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--mute);
  font-weight: 600;
  margin-right: 4px;
}

.step-card__title {
  margin: 0 0 clamp(10px, 1.2vw, 16px);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fluid-xl);
  line-height: 1.25;
  color: var(--text);
  letter-spacing: -0.015em;
}

.step-card__description {
  margin: 0 0 clamp(18px, 2vw, 28px);
  font-size: var(--fluid-md);
  line-height: 1.6;
  color: var(--mute);
  flex: 1;
}

.step-card__metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: clamp(20px, 2.4vw, 30px);
}

.metric-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(135deg, var(--color-primary-50), var(--color-primary-100));
  border: 1px solid var(--color-primary-100);
  border-radius: 14px;
  padding: 12px 18px 12px 14px;
}

.metric-tile__icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--card);
  color: var(--primary);
  font-size: 15px;
  box-shadow: 0 2px 6px rgba(14, 116, 144, 0.15);
}

.metric-tile__label {
  margin: 0 0 2px;
  font-size: var(--fluid-xs);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--primary);
  font-weight: 600;
  opacity: 0.85;
}

.metric-tile__value {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: var(--fluid-lg);
  color: var(--primary);
  line-height: 1.1;
}

.step-card__cta--desktop {
  display: none;
  margin-top: auto;
  @media (min-width: 640px) {
    display: flex;
    gap: 12px;
    :deep(.p-button) {
      border-radius: 12px;
      font-weight: 600;
      padding-inline: clamp(20px, 2vw, 32px);
    }
  }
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

  .w-full { width: 100%; }
  :deep(.p-button) { min-height: 50px; border-radius: 12px; }

  @media (min-width: 640px) { display: none; }
}

.w-full { width: 100%; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 640px) {
  .step-card { border-radius: 16px; }
}
</style>
