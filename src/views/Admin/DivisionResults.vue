<template lang="pug">
.admin-page
  AdminPageHeader(title="Результаты" :items="breadcrumbItems")

  .admin-page__section(v-for="item in testStats1" :key="item.id")
    button.admin-page__section-header(type="button" @click="toggleTestTable(item.id)")
      span.admin-page__section-title {{ item.title }}
      i.pi(:class="showTestTable[item.id] ? 'pi-chevron-up' : 'pi-chevron-down'")

    .admin-page__list(v-show="showTestTable[item.id]" v-if="item.id === 0")
      RouterLink.admin-list-item(
        v-for="course in groupCourses.courses"
        v-if="groupCourses"
        :key="course.id"
        :to="{ name: 'AdminCourseResults', params: { group_id: route.params.group_id, division_id: route.params.division_id, course_id: course.id }, query: { division_name: route.query.division_name }}"
      )
        span.admin-list-item__title {{ course.title }}
        i.pi.pi-chevron-right.admin-list-item__chevron

    .admin-page__list(v-show="showTestTable[item.id]" v-if="item.id === 1")
      DivisionUsers(:division_id="route.params.division_id" :division_name="route.query.division_name")
</template>

<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import DivisionUsers from '@/components/Admin/DivisionUsers.vue'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const route = useRoute()
const groupCourses = ref(false)

const breadcrumbItems = computed(() => {
  const items = [{ label: 'Общие результаты', route: { path: '/ReporterResults' } }]
  if (route.params.group_id == 16) items.push({ label: 'СМП Дзержинск' })
  else if (route.params.group_id == 15) items.push({ label: 'СМП НН. Подстанция 1' })
  else if (route.params.group_id == 14) items.push({ label: 'СМП НН. Подстанция 1' })
  if (globalStore.companyName !== 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область') {
    items.push({ label: route.query.division_name })
  }
  return items
})
const totalUsersData = ref()
const testsIds = ref([0, 1])


const showDivisionTable = ref(globalStore.companyDivisions.map((item) => {return item.id})
.reduce((accumulator, id) => {
    accumulator[id] = false;
    return accumulator;
}, {})) 
const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = true;
    return accumulator;
}, {})) 

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleDivisionTable = (index) => {
    showDivisionTable.value[index] = !showDivisionTable.value[index]
}

const setDivisionName = () => {
    if(route.query.division_name){
        globalStore.currentDivisionName = route.query.division_name
    }
}
setDivisionName()

const getGroupCourses = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === 'group-reporter'){
            response = await statistics.getGroupsStats(route.params.group_id);
        } else {
            response = await scenarious.getGroupCourses(route.params.group_id);
        }
        groupCourses.value = response.data.data
    } catch(error){
        
    }
}

const testStats1 = [
    {
        "id": 0,
        "title": 'Статистика по курсам'
    },
    {
        "id": 1,
        "title": 'Статистика по пользователям'
    }
]

onBeforeMount(() => {
    getGroupCourses()
})
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__section {
  margin-top: 12px;
}

.admin-page__section-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color var(--motion-fast);

  i { color: var(--mute); font-size: 13px; }

  &:hover { border-color: var(--primary-light); }
}

.admin-page__section-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-page__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.admin-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: border-color var(--motion-fast);

  &:hover { border-color: var(--primary-light); }
}

.admin-list-item__title {
  font-size: var(--fs-md);
  font-weight: 500;
  color: var(--text);
}

.admin-list-item__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>