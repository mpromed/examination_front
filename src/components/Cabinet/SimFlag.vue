<template>
  <span class="sim-flag" tabindex="0" :data-tip="tipText">!</span>
</template>

<script setup>
import { computed } from 'vue'
import { SIM_NOTES } from '@/utils/cabinetRoles'

// Значок «!»: здесь интерфейс имитирует поведение, реальная логика — впереди.
// tip — либо ключ из SIM_NOTES, либо произвольный текст.
const props = defineProps({ tip: { type: String, required: true } })
const tipText = computed(() => SIM_NOTES[props.tip] || props.tip)
</script>
