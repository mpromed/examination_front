<template lang="pug">
.admin-page
  AdminPageHeader(title="Обратная связь" :items="breadcrumbItems")

  .admin-page__user(v-for="item in usersFeedbacks" :key="item.user_login")
    button.admin-page__user-header(type="button" @click="toggleFeedback(item.user_login)")
      span.admin-page__user-login {{ item.user_login }}
      Tag(:value="String(item.feedback.length)" severity="info" rounded)
      i.pi(:class="item.showResults ? 'pi-chevron-up' : 'pi-chevron-down'")

    DataTable(v-show="item.showResults" :value="item.feedback" sortField="date" :sortOrder="1" responsiveLayout="scroll" class="admin-table")
      Column(field="date" header="Дата" sortable style="width:120px")
      Column(field="courseTestTitles" header="Курс, Сценарий" sortable)
      Column(field="feedbackRating" header="Оценка" sortable style="width:100px")
      Column(field="feedbackText" header="Информация" sortable)
</template>

<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { useRoute } from 'vue-router'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'

const route = useRoute()

const breadcrumbItems = computed(() => {
  if (route.query.isSingleGroup) return []
  return [
    { label: 'Выбор группы', route: { path: '/FeedbackGroups' } },
    { label: route.query.division_name },
  ]
})

const showUserTable = ref(true)
const groupCourses = ref()
const usersFeedbacks = ref()

const toggleFeedback = (login) => {
    let feedback = usersFeedbacks.value.find(f => f.user_login === login);
    if (feedback) {
      feedback.showResults = !feedback.showResults;
    }
  }


const getGroupCourses = async () => {
    try {
        const response = await scenarious.getGroupCourses(route.params.group_id);
        groupCourses.value = response.data.data
        processFeedback()
    } catch(error){
        console.log(error);
    }
}

// Функция для получения отзывов по id курса
const getFeedback = async (courseId) => {
  try {
    if(courseId != undefined){
        const response = await statistics.getFeedback(route.params.group_id, courseId)
        return response.data.data
    }
  } catch (error) {
    console.error(error);
    return [];
  }
};

const organizeFeedback = (feedbacks) => {
  const organized = feedbacks.reduce((acc, feedback) => {
    const user_login = feedback.user_login;
    const answer_body = feedback.answer_body;
    if (user_login && answer_body && answer_body.feedbackRating !== undefined && answer_body.feedbackText !== undefined) {
      if (!acc[user_login]) {
        acc[user_login] = { user_login, feedback: [] };
      }
      acc[user_login].feedback.push({
        feedbackRating: answer_body.feedbackRating,
        feedbackText: answer_body.feedbackText,
        // courseTitle: answer_body.course_title,
        // testTitle: answer_body.test_title,
        courseTestTitles: feedback.course_title + '/' + feedback.test_title,
        date: answer_body.date
      });
    }
    return acc;
  }, {});
  return Object.values(organized);
};

// Функция для обработки данных о курсах и отзывах
const processFeedback = async () => {
  const feedbackPromises = groupCourses.value.courses.map(course => getFeedback(course.id));
  const feedbackResults = await Promise.all(feedbackPromises);
  const allFeedbacks = feedbackResults.flat();
  usersFeedbacks.value = organizeFeedback(allFeedbacks);
};

onBeforeMount(() => {
    getGroupCourses()
    getFeedback()
})

</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__user {
  margin-top: 14px;
}

.admin-page__user-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color var(--motion-fast);

  i { margin-left: auto; color: var(--mute); font-size: 13px; }

  &:hover { border-color: var(--primary-light); }
}

.admin-page__user-login {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-table {
  margin-top: 8px;
  :deep(.p-datatable-thead > tr > th) {
    background: var(--surface);
    color: var(--mute);
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: .04em;
  }
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>