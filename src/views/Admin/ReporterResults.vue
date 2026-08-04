<template lang="pug">
.admin-page(v-if="!globalStore.isMobile")
  AdminPageHeader(title="Общие результаты" subtitle="Выберите подразделение для просмотра статистики")

  AdminDivisionsResults(:resultsData="divisionsStats")

.admin-page__mobile-block(v-else)
  .admin-page__mobile-row
    span.admin-page__mobile-title Общие результаты
    RouterLink.admin-page__mobile-back(to="/cab/teacher/students")
      i.pi.pi-arrow-left
  p.admin-page__mobile-warning Подробные таблицы доступны на компьютере. Сводка по группам и курсам есть в разделе «Мои студенты».
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import AdminDivisionsResults from '@/Components/Admin/AdminDivisionsResults.vue'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const groups = ref()
const divisionsStats = ref()

const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data
        if(groups.value.length == 1 && !globalStore.isMobile){
            const group = groups.value[0];
            // router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        }
    } catch(error){
        
    } finally {
        
    }
}

const getDivisionsStats = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === 'division-reporter'){
            response = await statistics.getDivisionsStats();
        }

        // const response = await statistics.getDivisionsStats();
        divisionsStats.value = response.data.data

        globalStore.currentReportData = transformReportObjects(divisionsStats.value)
        // console.log(globalStore.currentReportData)
        // if(groups.value.length == 1 && !globalStore.isMobile){
        //     const group = groups.value[0];
        //     router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        // }
    } catch(error){
        
    } finally {
        
    }
}

const transformReportObjects = (reportData) => {
  // Преобразуем courses в массив объектов
  const coursesArray = Object.values(reportData.courses);
  
  // Преобразуем divisions в массив объектов
  const divisionsArray = Object.values(reportData.divisions);
  
  // Преобразуем divisions_report в массив объектов
  const divisionsReportArray = reportData.divisions_report.map(division => ({
    division_id: division.division_id,
    division_users_quantity: division.division_users_quantity,
    courses: Object.values(division.courses) // Преобразуем курсы в массив объектов
  }));

  // Возвращаем новый объект с массивами
  return {
    ...reportData,
    courses: coursesArray,
    divisions: divisionsArray,
    divisions_report: divisionsReportArray
  };
};



onMounted(() => {
    getDivisionsStats()
    getGroup()
    // router.push({ name: 'DivisionTestDetails', params: { course_id: 15,  division_id: 6, test_id: 334 } })
})
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__mobile-block {
  padding: 24px 16px;
}

.admin-page__mobile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.admin-page__mobile-title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 18px;
  color: var(--text);
}

.admin-page__mobile-back {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-primary-50);
  color: var(--primary);
}

.admin-page__mobile-warning {
  margin-top: 16px;
  color: var(--mute);
  font-size: var(--fs-md);
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>