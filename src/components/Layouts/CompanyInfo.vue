<template lang="pug">
.company_wrapper
    el-text(class="my-course" :class='{"my-course-short": globalStore.scenarioIsOpen}' v-if="!globalStore.isMobile") Мои курсы
    .company-name(v-if="globalStore.companyName && !(globalStore.companyName === 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область')") {{ globalStore.companyName + ' | ' + globalStore.divisionName}}
    .company-name(v-else) {{ globalStore.companyName }}
    
</template>

<script setup>
import scenarious from '@/Services/scenarious'
import { ref, watchEffect, onMounted } from 'vue'
import {useGlobalStore} from '@/stores/globalStore'

const globalStore = useGlobalStore()
const company_id = ref()

const getCompany = async () => {
  try {
    const response = await scenarious.getCompany();

    company_id.value = response.data.data.id
    globalStore.companyDivisions = response.data.data.company.divisions
    globalStore.companyName = response.data.data.company.name
    globalStore.divisionName = response.data.data.division.name
    globalStore.divisionId = response.data.data.division.id
    // console.log(response.data.data)
  } catch (error) {
    console.error(error);
  }
}
getCompany()
</script>

<style scoped>
@import "@/styles/tokens.css";

.company_wrapper {
  display: flex;
  align-items: center;
  height: 52px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.my-course {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 16px;
  font-family: var(--font-ui);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-muted-700);
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
  width: calc(18vw - 1px);
  border-right: 1px solid var(--border);
  flex-shrink: 0;
}

.my-course-short {
  width: calc(10vw - 1px);
}

.company-name {
  padding-left: 24px;
  font-family: var(--font-ui);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--mute);
}
</style>