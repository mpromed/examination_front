<template lang="pug">
header.clh
  .clh__inner
    .clh__row
      .clh__icon
        i.pi.pi-bookmark-fill
      .clh__titles
        p.clh__label(v-if="subtitle") {{ subtitle }}
        h1.clh__title {{ title }}
      .clh__progress
        .clh__progress-num
          span.clh__pct {{ Math.round(progressPercent) }}
          span.clh__pct-sign %
        span.clh__progress-cap пройдено
    .clh__bar-row
      ProgressBar.clh__pbar(:value="Math.round(progressPercent)" :show-value="false")
</template>

<script setup>
import ProgressBar from 'primevue/progressbar'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  progressPercent: { type: Number, required: true },
  compact: { type: Boolean, default: false },
})
</script>

<style scoped lang="scss">
.clh {
  background: var(--card);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 20;
}

.clh__inner {
  width: 100%;
  max-width: var(--content-w);
  margin-inline: auto;
  padding: clamp(16px, 2vw, 24px) var(--gutter) clamp(14px, 1.6vw, 20px);
}

.clh__row {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.4vw, 18px);
  margin-bottom: 14px;
}

.clh__icon {
  flex-shrink: 0;
  width: clamp(40px, 3.4vw, 52px);
  height: clamp(40px, 3.4vw, 52px);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
  color: #fff;
  font-size: clamp(18px, 1.6vw, 24px);
  box-shadow: 0 6px 16px rgba(14, 116, 144, 0.28);
}

.clh__titles {
  flex: 1;
  min-width: 0;
}

.clh__label {
  margin: 0 0 3px;
  font-size: var(--fluid-xs);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--mute);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.clh__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fluid-xl);
  line-height: 1.2;
  color: var(--text);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.clh__progress {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  line-height: 1;
}

.clh__progress-num {
  display: flex;
  align-items: baseline;
  font-family: var(--font-display);
  font-weight: 800;
  color: var(--primary);
  letter-spacing: -0.02em;
}

.clh__pct { font-size: var(--fluid-2xl); }
.clh__pct-sign { font-size: var(--fluid-md); margin-left: 1px; }

.clh__progress-cap {
  margin-top: 3px;
  font-size: var(--fluid-xs);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
  font-weight: 500;
}

.clh__bar-row {
  display: flex;
  align-items: center;
}

.clh__pbar {
  flex: 1;
  :deep(.p-progressbar) {
    height: 9px;
    border-radius: 99px;
    background: var(--border);
  }
  :deep(.p-progressbar-value) {
    background: linear-gradient(90deg, var(--primary) 0%, var(--primary-light) 100%);
    border-radius: 99px;
    transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  }
}

@media (max-width: 640px) {
  .clh__row { gap: 12px; margin-bottom: 12px; }
  .clh__icon { width: 38px; height: 38px; border-radius: 11px; }
  .clh__progress-cap { display: none; }
}
</style>
