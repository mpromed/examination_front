<template lang="pug">
    main(v-loading="loading")
    
        .section-title Обратная связь   
        .section-subtitle В этом отчете показана обратная связь пользователей.
    
    
        .test-stats-wrapper
            div(class="test-header")
    
                el-table(:data="feedbackData" border class="feedback-table")
                    template(#empty)
                        div Нет данных
    
                    el-table-column(prop="answer_body.date" label="Дата" width="120")
                    el-table-column(prop="user_login" label="Логин пользователя" width="180")
                    el-table-column(prop="name" label="ФИО" width="120")
                    el-table-column(prop="course_title" label="Курс" min-width="200")
                    el-table-column(label="Текст обратной связи" min-width="300")
                        template(#default="scope")
                            div {{ scope.row.answer_body.feedbackText || '—' }}
    
                    el-table-column(label="Рейтинг" width="150")
                        template(#default="scope")
                            el-rate(
                                v-if="scope.row.answer_body.feedbackRating !== undefined"
                                v-model="scope.row.answer_body.feedbackRating"
                                disabled
                                :max="5"
                                score-template="{value}"
                            )
                            span(v-else) Нет оценки
    </template>
    
    <script setup>
    import { ref, onMounted } from "vue";
    import { ArrowRight } from "@element-plus/icons-vue";
    import statistics from "@/Services/statistics";
    import { useGlobalStore } from "@/stores/globalStore"; 
    
    const globalStore = useGlobalStore(); 
    const testName = ref("Инфекционные заболевания Обратная связь"); 
    
    const feedbackData = ref([]);
    const loading = ref(true);
    
    onMounted(async () => {
        try {
            const response = await statistics.getNewFeedback();
            feedbackData.value = response.data.data || [];
            
        } catch (error) {
            console.error("Ошибка загрузки данных:", error);
        } finally {
            loading.value = false;
        }
    });
    </script>
    
    <style scoped>
    .feedback-table {
        width: 100%;
    }
    .test-stats-wrapper{
        margin-top: 3%;
    }
    </style>
    