<template lang="pug">
header.course-learning-header
  .course-learning-header__inner
    .course-learning-header__top(v-if="!compact")
      .course-learning-header__title-block
        p.course-learning-header__label(v-if="subtitle") {{ subtitle }}
        h1.course-learning-header__title {{ title }}
      .course-learning-header__stats
        .stat
          p.stat__value {{ completed }}/{{ totalSteps }}
          p.stat__label Завершено
        .stat-divider
        .stat
          p.stat__value.stat__value--accent {{ Math.round(progressPercent) }}%
          p.stat__label Прогресс

    .course-learning-header__progress
      .course-learning-header__progress-labels
        span Общий прогресс
        span.course-learning-header__progress-pct {{ Math.round(progressPercent) }}%
      .course-learning-header__bar(
        role="progressbar"
        :aria-valuenow="Math.round(progressPercent)"
        aria-valuemin="0"
        aria-valuemax="100"
      )
        .course-learning-header__bar-fill(:style="{ width: progressPercent + '%' }")
      .course-learning-header__mobile-stats(v-if="compact")
        span {{ completed }} из {{ totalSteps }} шагов · {{ Math.round(progressPercent) }}%
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  completed: { type: Number, required: true },
  totalSteps: { type: Number, required: true },
  progressPercent: { type: Number, required: true },
  compact: { type: Boolean, default: false },
})
</script>

<style scoped lang="scss">
.course-learning-header {
  background: var(--card);
  border-bottom: 1px solid var(--border);

  &:hover {
    background: var(--card);
  }
}

.course-learning-header__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 24px;
}

.course-learning-header__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.course-learning-header__label {
  margin: 0 0 6px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--mute);
}

.course-learning-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.1rem;
  line-height: 1.3;
  color: var(--text);
}

.course-learning-header__stats {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.stat { text-align: right; }

.stat__value {
  margin: 0;
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.2;
  color: var(--text);

  &--accent { color: var(--primary); }
}

.stat__label {
  margin: 2px 0 0;
  font-family: var(--font-ui);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
}

.stat-divider {
  width: 1px;
  height: 32px;
  background: var(--border);
}

.course-learning-header__progress-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-family: var(--font-ui);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--mute);
}

.course-learning-header__progress-pct {
  color: var(--primary);
  font-weight: 600;
}

.course-learning-header__bar {
  height: 6px;
  background: var(--muted);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.course-learning-header__bar-fill {
  height: 100%;
  background: var(--primary);
  border-radius: var(--radius-full);
  transition: width 0.5s ease-out;
}

.course-learning-header__mobile-stats {
  display: none;
  margin-top: 10px;
  font-family: var(--font-ui);
  font-size: 12px;
  color: var(--mute);
}

@media (max-width: 768px) {
  .course-learning-header__inner { padding: 16px; }
  .course-learning-header__stats { display: none; }
  .course-learning-header__mobile-stats { display: block; }
}

@media (max-width: 420px) {
  .course-learning-header__inner { padding: 12px; }
  .course-learning-header__top { margin-bottom: 12px; }
  .course-learning-header__title { font-size: 0.95rem; }
  .course-learning-header__label { font-size: 10px; }
}
</style>
