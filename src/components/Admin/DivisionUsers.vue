<template lang="pug">
.division-users(v-if="totalUsersData")
  RouterLink.division-users__item(
    v-for="(user, userIndex) in totalUsersData[0].users"
    :key="user.name"
    :to="{ name: 'AdminUsersResults', params: {group_id: route.params.group_id, division_id: props.division_id}, query: { login: user.name, division_name: props.division_name }}"
  )
    span.division-users__index {{ userIndex + 1 }}
    span.division-users__name {{ user.name }}
    span.division-users__stat(v-if="user.accuracy") Средний % верных ответов: {{ user.accuracy }}
    span.division-users__stat.division-users__stat--empty(v-else) Нет данных
    i.pi.pi-chevron-right.division-users__chevron
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()
const route = useRoute()
const groupCourses = ref(false)
const totalUsersData = ref(false)
const showUsers = ref(false)
// globalStore.currentCourse = null

const props = defineProps(['division_id', 'division_name'])

const toggleUsers = () => {
    showUsers.value = !showUsers.value
}

const getGroupUsersStats = async () => {
    try {
    const allCoursesStatsPromises = groupCourses.value.courses.map(course =>
        statistics.getGroupUsersStats(route.params.group_id, course.id, props.division_id)
    );


    const allCoursesStatsResponses = await Promise.all(allCoursesStatsPromises);
    const allUsersStats = {};
    allCoursesStatsResponses.forEach(response => {
        if (Array.isArray(response.data.data)) {
            response.data.data.forEach(userStats => {
            if (!allUsersStats[userStats.login]) {
                // console.log(globalStore.companyDivisions.find((item) => item.id == userStats.company_division_id).name)
                allUsersStats[userStats.login] = {
                    right_answers: 0,
                    wrong_answers: 0,
                    company_division_id: userStats.company_division_id
                };
            }
            allUsersStats[userStats.login].right_answers += userStats.right_answers;
            allUsersStats[userStats.login].wrong_answers += userStats.wrong_answers;
        });
        }
    });
    
    totalUsersData.value = Object.keys(allUsersStats).map((login, index) => {
        const stats = allUsersStats[login];
        // console.log(stats)
        const totalAnswers = stats.right_answers + stats.wrong_answers;
        const accuracy = totalAnswers > 0 ? ((stats.right_answers / totalAnswers) * 100).toFixed(1) : false;
        return {
        index: index + 1,
        name: login,
        accuracy: accuracy ? `${accuracy}%` : accuracy,
        company_division_id: stats.company_division_id
        };
    });
    
    const divisionStats = {}
    totalUsersData.value.forEach(user => {
        const divisionName = globalStore.companyDivisions.find(item => item.id == user.company_division_id).name;
        if (!divisionStats[divisionName]) {
        divisionStats[divisionName] = {
            name: divisionName, // Имя отдела
            users: [] // Список пользователей в отделе
        };
        }
        divisionStats[divisionName].users.push(user);
    });

    totalUsersData.value = Object.values(divisionStats); // Массив с отделами и их пользователями
    } catch (error) {
    console.error(error);
    }
}

const getGroupCourses = async () => {
    try {
      const response = await scenarious.getGroupCourses(route.params.group_id);
      groupCourses.value = response.data.data
      getGroupUsersStats()
    } catch(error){
      console.log(error);
    }
}


onBeforeMount(() => {
    getGroupCourses()
})
</script>

<style scoped lang="scss">
.division-users {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.division-users__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: border-color var(--motion-fast), box-shadow var(--motion-fast);

  &:hover {
    border-color: var(--primary-light);
    box-shadow: var(--shadow-sm);
  }
}

.division-users__index {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-primary-50);
  color: var(--primary);
  font-size: 12px;
  font-weight: 700;
}

.division-users__name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
  min-width: 160px;
}

.division-users__stat {
  font-size: 13px;
  color: var(--success);
  font-weight: 500;

  &--empty { color: var(--mute); }
}

.division-users__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}
</style>