<template>
  <div class="widget" :class="{ 'wg-alert': alert }">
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

defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: 'desk' },
  alert: { type: Boolean, default: false },
  simTip: { type: String, default: '' },
})
</script>
