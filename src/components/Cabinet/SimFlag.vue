<template>
  <span
    ref="triggerEl"
    class="sim-flag"
    tabindex="0"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
    >!</span
  >
  <Teleport to="body">
    <div v-if="visible" class="sim-tip" :style="tipStyle">{{ tipText }}</div>
    <div v-if="visible" class="sim-tip-arrow" :style="arrowStyle"></div>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { SIM_NOTES } from '@/utils/cabinetRoles'

// Значок «!»: здесь интерфейс имитирует поведение, реальная логика — впереди.
// tip — либо ключ из SIM_NOTES, либо произвольный текст.
const props = defineProps({ tip: { type: String, required: true } })
const tipText = computed(() => SIM_NOTES[props.tip] || props.tip)

// Подсказка телепортируется в <body> и позиционируется в fixed-координатах:
// иначе её обрезает любая карточка с overflow:hidden (закруглённые углы —
// частый стиль в кабинете), а z-index внутри такой карточки не помогает.
const triggerEl = ref(null)
const visible = ref(false)
const coords = ref({ left: 0, top: 0 })

const reposition = () => {
  const el = triggerEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  coords.value = { left: r.left + r.width / 2, top: r.top }
}

const show = () => {
  reposition()
  visible.value = true
  window.addEventListener('scroll', reposition, true)
  window.addEventListener('resize', reposition)
}
const hide = () => {
  visible.value = false
  window.removeEventListener('scroll', reposition, true)
  window.removeEventListener('resize', reposition)
}
onBeforeUnmount(hide)

const tipStyle = computed(() => ({
  left: `${coords.value.left}px`,
  top: `${coords.value.top - 9}px`,
}))
const arrowStyle = computed(() => ({
  left: `${coords.value.left}px`,
  top: `${coords.value.top - 4}px`,
}))
</script>
