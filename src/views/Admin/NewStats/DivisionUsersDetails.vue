<template lang="pug">
    main(v-loading="!summaryStats")
        .content-wrapper(v-if="summaryStats")
            el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
                el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
                el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentDivisionName }}
                el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ globalStore.currentCourseName }}

            .section-title Как пользователи проходят курс "{{globalStore.currentCourseName}}"   
            .section-subtitle В этом отчете показан процент завершения курса и процент успешных ответов каждого пользователя подразделения (группы). Чтобы посмотреть подробности по каждому пользователю, кликните по его имени или по стрелке справа
            RouterLink(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }")
                el-button(class="back-btn" plain ) Назад к выбору курса
            .test-stats-wrapper
                .stats-subtitle Пользователи подразделения (группы)
                div(class="content-block-transition")
                    .table-wrapper
                        .test-table-header.small.head()
                            .left-title-group
                                .table-title-small.name Логин

                                .table-title-small.description ФИО

                                .table-title-small.name Пройдено кейсов:

                                .table-title-small.streched % Завершения курса:
                                
                                .table-title-small.streched Средний % успешных ответов:
                        div(v-for="(user, index) in users" :key="index")
                            .test-table-header.small(@click="goToUserDetails(user)")
                                .left-title-group
                                    .table-title-small.name {{ index + 1 }}. {{ user.login }}

                                    .table-title-small.description {{ user.name }}

                                    .table-title-small.name.text-center {{ user.completionCount }}

                                    .table-title-small.streched  {{ user.completionRate }}
                                    
                                    .table-title-small.streched  {{ user.successRate }}

    </template>
    
    <script setup>
    import { ref, onMounted } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import statistics from '@/Services/statistics'
    import { useGlobalStore } from '@/stores/globalStore'
    import {useLoginInfo} from '@/stores/logInfo'
    
    const route = useRoute()
    const router = useRouter()
    const globalStore = useGlobalStore()
    const loginInfo = useLoginInfo()
    const summaryStats = ref(false)
    const users = ref([])
    const testsQuantity = ref()
    
    // Расчет процентов
    const calculatePercentages = (user) => {
        const completionRate = ((user.completed_sessions_count / testsQuantity.value) * 100).toFixed(1)
        const successRate = ((user.right_answers / (user.right_answers + user.wrong_answers)) * 100).toFixed(1)
        return {
            completionRate: isNaN(completionRate) ? '0.0%' : `${completionRate}%`,
            successRate: isNaN(successRate) ? '0.0%' : `${successRate}%`
        }
    }
    
    // Получение данных о пользователях
    const fetchUsers = async () => {
    try {
        // Обновляем информацию о курсе из кэша, без лишнего запроса
        const courseId = Number(route.params.course_id)
        globalStore.currentCourseId = courseId
        if (globalStore.allCourses && Array.isArray(globalStore.allCourses)) {
            const cachedCourse = globalStore.allCourses.find(c => Number(c.id) === courseId)
            if (cachedCourse) {
                globalStore.currentCourseName = cachedCourse.title
            }
        }

        let response = {}
        if(loginInfo.isReporter === 'group-reporter'){
            response = await statistics.getGroupsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                null,
                'by_users'
            )
            testsQuantity.value = response.data.data.report.group_tests_quantity

            
                // testsQuantity.value = globalStore.currentCourse.course.modules.reduce((total, module) => {
                //     return total + (module.module_tests?.length || 0)
            // }, 0)
        } else {
            response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                null,
                'by_users'
            )
            testsQuantity.value = response.data.data.report.division_tests_quantity
        }



        // globalStore.currentCourseName = response.data.data.course.name

        const reportUsers = response.data.data.report?.users || []
        const allUsersData = response.data.data.users || {}

        // Преобразуем объект users в массив
        const allUsers = Object.values(allUsersData)

        // Создаём объект для быстрого поиска пользователя из reportUsers
        const reportUsersMap = new Map(reportUsers.map(user => [user.user_login, user]))
        // Итоговый массив: берем всех пользователей из allUsers и заменяем их, если они есть в reportUsers
        users.value = allUsers.map(user => {
 
            const userFromReport = reportUsersMap.get(user.login) || user
            const percentages = calculatePercentages(userFromReport)
            return {
                login: userFromReport.login || userFromReport.user_login,
                name: userFromReport.name || user.name,
                completionRate: percentages.completionRate,
                successRate: percentages.successRate,
                completionCount: userFromReport.completed_sessions_count || 0,
                ...userFromReport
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
                login: user.login,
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
    .streched{
        /* min-width: 250px !important; */
        width: 12.5vw !important;
        border-right: 2px solid #ebeef5;
        text-align: center;
        justify-content: center;
        
    }
    .streched:last-child{
        /* min-width: 270px !important; */
        width: 14.5vw !important;
        border-right: none;
    }
    .name{
        height: 100% !important;
        /* min-width: 200px !important; */
        width: 12.5vw !important;
        padding-right: 0;
        border-right: 2px solid #ebeef5;
    }
    .text-center{
        text-align: center;
        justify-content: center;
    }
    .description{
        justify-content: start;
        text-align: left;
        width: 30%;
        height: 100% !important;
        min-width: 270px !important;
        /* width: 18vw !important; */
        /* min-width: 14% !important; */
        padding-right: 0;
        border-right: 2px solid #ebeef5;
    }
    .head{
        margin-top: 0 !important;
        margin-bottom: -3vh !important;
        background: #ebeef5;
        cursor: default;
    }
    .head:hover{
        box-shadow: none;
        border: 2px solid #ebeef5;
    }
    .table-wrapper{
        border: 2px solid #ebeef5;
        background: #ebeef5;
    }
    .left-title-group {
        display: flex;
        min-width: 50%;
        justify-content: space-between;
        align-items: center;
    }
    .table-title-small{
        display: flex;
        text-decoration: none !important;
        font-family: 'Inter', sans-serif;
        font-weight: 400;
        color: #274470;
        font-size: 14px;
        padding: 0.1% 3%;
        margin: 0;
        min-width: 120px;
        min-height: 50px;
        align-items: center;
    }
    </style>
    
    