<template>
  <div class="cab">
    <div class="app-shell">
      <aside class="sidebar" :class="{ collapsed }">
        <div class="sb-brand">
          <div class="sb-logo"><CabIcon name="logo" /></div>
          <div class="sb-brand-text">
            <div class="sb-pname">{{ brandTitle }}</div>
            <div class="sb-prole">{{ brandSub }}</div>
          </div>
        </div>
        <nav class="sb-nav">
          <button
            v-for="item in navItems"
            :key="item.key"
            class="sb-item"
            :class="{ active: modelValue === item.key }"
            @click="go(item.key)"
          >
            <CabIcon :name="item.icon" />
            <span>{{ item.label }}</span>
          </button>
        </nav>
        <button class="sb-exit" @click="$router.push('/RoleSelect')">
          <CabIcon name="exit" />
          <span>Сменить роль</span>
        </button>
      </aside>
      <main class="workspace" ref="workspaceRef">
        <div class="ws-topbar">
          <button class="panel-toggle" @click="collapsed = !collapsed"><CabIcon name="panel" /></button>
          <span class="crumb">{{ activeLabel }}</span>
          <span class="ws-user">{{ userLabel }}</span>
        </div>
        <slot />
      </main>
    </div>

    <div class="toast-host">
      <div v-for="t in toasts" :key="t.id" class="toast">{{ t.msg }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, provide } from 'vue'
import CabIcon from './CabIcon.vue'

const props = defineProps({
  brandTitle: { type: String, default: 'Личный кабинет' },
  brandSub: { type: String, default: '' },
  userLabel: { type: String, default: '' },
  // [{ key, label, icon }]
  navItems: { type: Array, required: true },
  modelValue: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

const collapsed = ref(false)
const workspaceRef = ref(null)

const activeLabel = computed(
  () => props.navItems.find((i) => i.key === props.modelValue)?.label || ''
)

const go = (key) => {
  emit('update:modelValue', key)
  if (workspaceRef.value) workspaceRef.value.scrollTop = 0
  window.scrollTo(0, 0)
}

// Тосты в стиле uzd — доступны всем страницам кабинета через provide('cabToast').
const toasts = ref([])
let toastId = 0
const toast = (msg) => {
  const id = ++toastId
  toasts.value.push({ id, msg })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 3000)
}
provide('cabToast', toast)
defineExpose({ toast })
</script>
