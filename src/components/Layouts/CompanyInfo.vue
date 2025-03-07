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
.company_wrapper{
  display: flex;
  height: 100px;
  background: rgb(207, 207, 207);
}
.my-course {
  height: 60px;
  display: flex;
  flex-direction: column;
  justify-content: start;
  align-items: center;
  padding-top: 40px;
  font-family: "Open sans",sans-serif;
  width: calc(18vw - 1px);
  border-right: 1px solid #c5c5c5;
}
.my-course-short {
  width: calc(10vw - 1px);
}
.company-name{
  padding-left: 50px;
  padding-top: 40px;
  font-family: "Open sans",sans-serif;
}
</style>