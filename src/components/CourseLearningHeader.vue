<template lang="pug">
header.clh
  .clh__inner
    .clh__top(v-if="!compact")
      .clh__brand
        .clh__brand-icon
          svg(width="20" height="20" viewBox="0 0 24 24" fill="none")
            rect(width="24" height="24" rx="6" fill="#0E7490")
            path(d="M12 6v12M6 12h12" stroke="#fff" stroke-width="2" stroke-linecap="round")
        span.clh__brand-name MedGame
      .clh__title-block
        p.clh__label(v-if="subtitle") {{ subtitle }}
        h1.clh__title {{ title }}
      .clh__progress-pill
        span.clh__progress-pct {{ Math.round(progressPercent) }}%
    .clh__bar-row
      .clh__bar(
        role="progressbar"
        :aria-valuenow="Math.round(progressPercent)"
        aria-valuemin="0"
        aria-valuemax="100"
      )
        .clh__bar-track
          .clh__bar-fill(:style="{ width: progressPercent + '%' }")
      .clh__compact-pct(v-if="compact") {{ Math.round(progressPercent) }}%
</template>

<script setup>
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
  backdrop-filter: blur(8px);
}

.clh__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px 14px;
}

.clh__top {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 14px;
}

.clh__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.clh__brand-icon {
  display: flex;
  align-items: center;
}

.clh__brand-name {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 13px;
  letter-spacing: -0.01em;
  color: var(--primary);
}

.clh__title-block {
  flex: 1;
  min-width: 0;
  border-left: 2px solid var(--border);
  padding-left: 16px;
}

.clh__label {
  margin: 0 0 3px;
  font-family: var(--font-ui);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--mute);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.clh__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 15px;
  line-height: 1.3;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.clh__progress-pill {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-50);
  color: var(--primary);
  border-radius: var(--radius-full);
  padding: 4px 12px;
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 13px;
  min-width: 56px;
  border: 1px solid var(--color-primary-100);
}

.clh__bar-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.clh__bar {
  flex: 1;
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--muted);
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.06);
}

.clh__bar-track {
  width: 100%;
  height: 100%;
  position: relative;
}

.clh__bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary) 0%, var(--primary-light) 100%);
  border-radius: var(--radius-full);
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 100%);
    border-radius: inherit;
  }
}

.clh__compact-pct {
  font-family: var(--font-ui);
  font-weight: 600;
  font-size: 12px;
  color: var(--mute);
  white-space: nowrap;
  min-width: 34px;
  text-align: right;
}

@media (max-width: 768px) {
  .clh__inner { padding: 12px 16px 10px; }
  .clh__title { font-size: 13px; }
  .clh__brand-name { display: none; }
}

@media (max-width: 420px) {
  .clh__inner { padding: 10px 12px 8px; }
  .clh__top { gap: 10px; margin-bottom: 10px; }
  .clh__label { font-size: 9px; }
  .clh__bar { height: 6px; }
}
</style>
