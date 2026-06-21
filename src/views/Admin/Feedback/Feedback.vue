<template lang="pug">
.admin-page
  AdminPageHeader(title="Обратная связь" subtitle="В этом отчёте показана обратная связь пользователей")

  DataTable(:value="feedbackData" :loading="loading" responsiveLayout="scroll" class="admin-table")
    template(#empty) Нет данных

    Column(field="answer_body.date" header="Дата" style="width:120px")
    Column(field="user_login" header="Логин пользователя" style="width:180px")
    Column(field="name" header="ФИО" style="width:140px")
    Column(field="course_title" header="Курс")
    Column(header="Текст обратной связи")
      template(#body="{ data }") {{ data.answer_body.feedbackText || '—' }}
    Column(header="Рейтинг" style="width:150px")
      template(#body="{ data }")
        Rating(v-if="data.answer_body.feedbackRating !== undefined" :modelValue="data.answer_body.feedbackRating" readonly :cancel="false")
        span(v-else) Нет оценки
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Rating from 'primevue/rating'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import statistics from '@/Services/statistics'

const feedbackData = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const response = await statistics.getNewFeedback()
    feedbackData.value = response.data.data || []
  } catch (error) {
    console.error('Ошибка загрузки данных:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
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
  :deep(.p-datatable-tbody > tr > td) {
    font-size: var(--fs-md);
    color: var(--text);
  }
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>
