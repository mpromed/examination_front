<template lang="pug">
.company-bar(v-if="globalStore.companyName")
  .company-bar__inner
    i.pi.pi-building.company-bar__icon
    span.company-bar__name {{ displayName }}
    span.company-bar__sep(v-if="globalStore.divisionName") ·
    span.company-bar__division(v-if="globalStore.divisionName") {{ globalStore.divisionName }}
</template>

<script setup>
import { computed } from 'vue'
import scenarious from '@/Services/scenarious'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()

const EXCLUDE = 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область'

const displayName = computed(() =>
  globalStore.companyName === EXCLUDE ? globalStore.companyName : globalStore.companyName
)

const getCompany = async () => {
  try {
    const r = await scenarious.getCompany()
    globalStore.companyDivisions = r.data.data.company.divisions
    globalStore.companyName = r.data.data.company.name
    globalStore.divisionName = r.data.data.division.name
    globalStore.divisionId = r.data.data.division.id
  } catch {}
}
getCompany()
</script>

<style scoped lang="scss">
.company-bar {
  height: clamp(36px, 2.6vw, 44px);
  background: var(--canvas);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.company-bar__inner {
  height: 100%;
  max-width: 100%;
  padding: 0 var(--gutter);
  display: flex;
  align-items: center;
  gap: 8px;
}

.company-bar__icon {
  font-size: 12px;
  color: #94A3B8;
  flex-shrink: 0;
}

.company-bar__name {
  font-size: 12px;
  font-weight: 500;
  color: #64748B;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.company-bar__sep {
  color: #CBD5E1;
  font-size: 12px;
}

.company-bar__division {
  font-size: 12px;
  color: #94A3B8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
