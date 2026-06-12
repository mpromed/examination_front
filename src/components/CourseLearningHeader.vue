<template lang="pug">
header.course-learning-header
  .course-learning-header__inner
    .course-learning-header__top(v-if="!compact")
      .course-learning-header__title-block
        p.course-learning-header__label(v-if="subtitle") {{ subtitle }}
        h1.course-learning-header__title {{ title }}

    .course-learning-header__progress
      .course-learning-header__bar(
        role="progressbar"
        :aria-valuenow="Math.round(progressPercent)"
        aria-valuemin="0"
        aria-valuemax="100"
      )
        .course-learning-header__bar-fill(:style="{ width: progressPercent + '%' }")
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

@media (max-width: 768px) {
  .course-learning-header__inner { padding: 16px; }
}

@media (max-width: 420px) {
  .course-learning-header__inner { padding: 12px; }
  .course-learning-header__top { margin-bottom: 12px; }
  .course-learning-header__title { font-size: 0.95rem; }
  .course-learning-header__label { font-size: 10px; }
}
</style>
