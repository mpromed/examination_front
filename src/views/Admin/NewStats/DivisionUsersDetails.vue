<template lang="pug">
    main(v-loading="!summaryStats")
        .content-wrapper(v-if="summaryStats")
            el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
                el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
                el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentDivisionName }}
                el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ courseTitle }}
            div(class="table-header")
                .table-title Пользователи
            el-table(
                :data="users"
                style="width: 100%"
                border
            )
                el-table-column(prop="name" label="Имя пользователя" min-width="150")
                el-table-column(prop="completionRate" label="% завершения курса" width="210")
                el-table-column(prop="successRate" label="Средний % успешных ответов" width="260")
                el-table-column(label="Действия" width="112")
                    template(#default="scope")
                        el-button(
                            type="primary"
                            size="small"
                            @click="goToUserDetails(scope.row)"
                        ) Подробнее
    </template>
    
    <script setup>
    import { ref, onMounted } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import statistics from '@/Services/statistics'
    import { useGlobalStore } from '@/stores/globalStore'
    
    const route = useRoute()
    const router = useRouter()
    const globalStore = useGlobalStore()
    const summaryStats = ref(false)
    const users = ref([])
    const courseTitle = ref('')
    
    // Расчет процентов
    const calculatePercentages = (user) => {
        const completionRate = ((user.completed_sessions_count / user.total_sessions_count) * 100).toFixed(1)
        const successRate = ((user.right_answers / (user.right_answers + user.wrong_answers)) * 100).toFixed(1)
        return {
            completionRate: isNaN(completionRate) ? '0.0%' : `${completionRate}%`,
            successRate: isNaN(successRate) ? '0.0%' : `${successRate}%`
        }
    }
    
    // Получение данных о пользователях
    const fetchUsers = async () => {
        try {
            const response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                null, // Дополнительный параметр, если нужен
                'by_users'
            )
            courseTitle.value = response.data.data.course.title
            const rawUsers = response.data.data.report.users || []
    
            // Преобразование данных для таблицы
            users.value = rawUsers.map((user) => {
                const percentages = calculatePercentages(user)
                return {
                    name: user.user_login,
                    completionRate: percentages.completionRate,
                    successRate: percentages.successRate,
                    ...user
                }
            })
    
            summaryStats.value = true
        } catch (error) {
            console.error('Ошибка при получении данных:', error)
        }
    }
    
    // Переход на компонент с деталями пользователя
    const goToUserDetails = (user) => {
        router.push({
            name: 'UserDetails', // Имя вашего маршрута
            params: {
                login: user.user_login,
                division_id: route.params.division_id,
                course_id: route.params.course_id,
            }
        })
    }
    
    onMounted(() => {
        fetchUsers()
    })
    </script>
    
    <style scoped>
    .content-wrapper {
        width: 100%;
    }
    .table-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .table-title {
        font-size: 20px;
        font-weight: bold;
    }
    </style>
    
    