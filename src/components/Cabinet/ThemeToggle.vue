<template>
  <button
    class="theme-toggle"
    type="button"
    :title="effective() === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
    @click="toggle"
  >
    <CabIcon :name="effective() === 'dark' ? 'sun' : 'moon'" strokeWidth="1.8" />
  </button>
</template>

<script setup>
import CabIcon from './CabIcon.vue'
import { useTheme } from '@/utils/useTheme'

const { effective, toggle } = useTheme()
</script>

<style scoped>
.theme-toggle{
  width:32px; height:32px; flex:0 0 auto; border-radius:50%;
  border:1px solid var(--line); background:var(--surface);
  color:var(--ink-soft); display:flex; align-items:center; justify-content:center;
  transition:color .15s ease, border-color .15s ease, background .15s ease;
}
.theme-toggle:hover{color:var(--accent); border-color:var(--accent-line); background:var(--accent-soft);}
.theme-toggle svg{width:16px; height:16px;}
</style>
