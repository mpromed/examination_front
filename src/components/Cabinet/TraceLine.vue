<template>
  <svg class="trace-line" :viewBox="`0 0 ${W} ${H}`" fill="none" preserveAspectRatio="none" aria-hidden="true">
    <path :d="areaPath" :fill="`url(#${gradId})`" opacity=".35" />
    <path :d="linePath" :stroke="color" stroke-width="1.8" stroke-linecap="round" />
    <defs>
      <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity=".55" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Фирменный элемент интерфейса — «трейс»: кривая, которая после каждого
 * учебного события резко идёт вверх и затухает до следующего.
 * Ровно та модель, на которой построен трекинг знаний в продукте,
 * поэтому она же служит визуальной подписью кабинетов.
 */
const props = defineProps({
  /** Пики событий: доля высоты 0…1, слева направо. */
  points: { type: Array, default: () => [0.62, 0.9, 0.5, 0.82] },
  color: { type: String, default: 'currentColor' },
})

const W = 180
const H = 44
let seq = 0
const gradId = `trace-${(seq += 1)}-${Math.round(W)}`

/**
 * Каждое событие — резкий подъём и затухание к остаточному уровню:
 * почти вертикальный фронт, затем плавный спад, не доходящий до нуля.
 */
const build = () => {
  const n = props.points.length
  const step = W / n
  const base = H - 3
  const floor = base - (H - 12) * 0.16 // остаточный уровень: знание не обнуляется
  let line = `M 0 ${floor}`
  props.points.forEach((p, i) => {
    const x0 = i * step
    const riseX = x0 + step * 0.16
    const peakY = base - Math.max(0, Math.min(1, p)) * (H - 12)
    // фронт события
    line += ` L ${riseX} ${peakY}`
    // затухание: пологий хвост к остаточному уровню
    line += ` C ${riseX + step * 0.3} ${peakY + (floor - peakY) * 0.25}`
    line += ` ${riseX + step * 0.55} ${floor - (floor - peakY) * 0.12}`
    line += ` ${x0 + step} ${floor}`
  })
  return line
}

const linePath = computed(() => build())
const areaPath = computed(() => `${build()} L ${W} ${H} L 0 ${H} Z`)
</script>

<style scoped>
.trace-line { display: block; width: 100%; height: 100%; }
</style>
