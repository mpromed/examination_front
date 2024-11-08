<template lang="pug">
.content-wrapper
    .section-title  Обратная связь
        //- .subtitle Тесты
        el-breadcrumb(:separator-icon="ArrowRight" v-if="route.query.isSingleGroup")
        el-breadcrumb(:separator-icon="ArrowRight" v-if="!route.query.isSingleGroup")
            el-breadcrumb-item(:to="{ path: '/FeedbackGroups' }") Выбор группы
            el-breadcrumb-item {{ route.query.division_title }}
    div(v-for="item in usersFeedbacks")
        .test-table-header(@click="toggleFeedback(item.user_login)")
          .feedback-info
            .user-login {{ item.user_login }}
            .feedback-amount {{ item.feedback.length }}
          el-button(type="primary" :icon="Minus" plain v-if="item.showResults")
          el-button(type="primary" :icon="Plus" plain v-if="!item.showResults")
        div(v-show="item.showResults === true" class="content-block-transition")
                el-table(
                :data="item.feedback"
                :default-sort="{ prop: 'index', order: 'ascending'}"
                style="width: 100%; height: 100%"
                border
                class="table"
                v-loading="!item.feedback"
                )
                    el-table-column(prop="date" label="Дата" sortable min-width="17" align="center" )
                    el-table-column(prop="courseTestTitles" label="Курс, Сценарий" sortable min-width="45")
                    el-table-column(prop="feedbackRating" label="Оценка" sortable min-width="15" align="center" )
                    el-table-column(prop="feedbackText" label="Информация" sortable min-width="90")
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const router = useRouter()
const route = useRoute()
const groups = ref()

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

<style lang="scss" >
.table-header{
  margin-top: 3vh;
  background: #fdfdfd;
  border: 2px solid #ebeef5;
}
.feedback-info{
  display: flex;
}
.user-login{
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  color: #274470;
  font-size: 20px;
  margin-left: 0.5vw;
  margin-top: 0.5vh;
  min-width: 220px;
}
.feedback-amount{
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  color: #274470;
  font-size: 20px;
  margin-left: 0.5vw;
  margin-top: 0.5vh;
}
.test-table-header{
  display: flex;
  justify-content: space-between;
  padding: 2vh;
  margin-top: 3vh;
  background: #fdfdfd;
  border: 2px solid #ebeef5;
}
</style>