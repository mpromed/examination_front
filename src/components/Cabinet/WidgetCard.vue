<template>
  <div class="widget" :class="{ 'wg-alert': alert, 'wg-hero': hero }">
    <!-- фирменная кривая — только у главного виджета экрана -->
    <TraceLine v-if="hero" class="hero-trace" color="#EAF7FA" />
    <div class="widget-head">
      <CabIcon :name="icon" />
      <h3>{{ title }} <SimFlag v-if="simTip" :tip="simTip" /></h3>
    </div>
    <slot />
  </div>
</template>

<script setup>
import CabIcon from './CabIcon.vue'
import SimFlag from './SimFlag.vue'
import TraceLine from './TraceLine.vue'

defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: 'desk' },
  alert: { type: Boolean, default: false },
  /** Главный виджет экрана: во всю ширину, тёмно-бирюзовый, с крупным текстом. */
  hero: { type: Boolean, default: false },
  simTip: { type: String, default: '' },
})
</script>
