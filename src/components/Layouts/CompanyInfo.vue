<template lang="pug">
.company_wrapper
    el-text(class="my-course" :class='{"my-course-short": globalStore.scenarioIsOpen}') Мои курсы
    .company-name {{ companyName + ' | ' + divisionName}}
    
</template>

<script setup>
import scenarious from '@/Services/scenarious'
import { ref, watchEffect, onMounted } from 'vue'
import {useGlobalStore} from '@/stores/globalStore'

const globalStore = useGlobalStore()

const companyName = ref()
const divisionName = ref()
const getCompany = async () => {
  try {
    const response = await scenarious.getCompany();
    console.log(response)
    companyName.value = response.data.data.company.name
    divisionName.value = response.data.data.company_division.name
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