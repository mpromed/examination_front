<template lang="pug">
    main(v-loading="!testsData")
        el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
            el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
            el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentDivisionName }}
            el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentCourseName }}

        .section-title Результат пользователя в курсе "{{globalStore.currentCourseName}}"   
        .section-subtitle В этом отчете показан результат выбранного пользователя во всех кейсах курса. Чтобы посмотреть подробности по каждому кейсу, кликните по его названию или стрелке справа
        RouterLink(:to="{ name: 'DivisionUsersDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }")
            el-button(class="back-btn" plain ) Назад к списку пользователей
        
        .test-stats-wrapper
            div(class="test-header")
                .test-title Кейсы курса
            div(v-for="test in testsData" :key="test.id" class="content-block-transition")
                .test-table-header.small(:class="{ 'non-detailed': !test.need_track_stats }" @click="toggleTestTable(test)")
                    .left-title-group
                        .table-title-small {{ test.name + ' ' + getSummary(test)}}
                    el-button(type="primary" class="table-btn-small" :icon="showTestTable[test.test_id] ? ArrowUpBold : ArrowDownBold" plain v-if="test.need_track_stats && test.total_sessions_count > 0")
                div(v-if="test.need_track_stats && showTestTable[test.test_id]" )
                    el-table(:data="test.table" class="user-table" border v-loading="!test.table")
                        template(#empty)
                            div Нет данных
                        el-table-column(prop="body.question_text" label="Содержание вопроса" sortable min-width="70")
                        el-table-column(label="Ответ" sortable min-width="80")
                            template(#default="scope")
                                div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
                        el-table-column(prop="body.isRight" label="Результат" sortable min-width="55")
    </template>
    
    <script setup>
    import { ref, onMounted } from 'vue';
    import { ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue';
    import statistics from '@/Services/statistics';
    import { useLoginInfo } from '@/stores/logInfo'
    import { useGlobalStore } from '@/stores/globalStore';
    import { useRoute } from 'vue-router';
    
    const loginInfo = useLoginInfo()
    const globalStore = useGlobalStore();
    const route = useRoute();
    
    const testsData = ref(null);
    const showTestTable = ref({});
    
const normalizeBool = (value, fallback = false) => {
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') {
        if (value.toLowerCase() === 'true') return true
        if (value.toLowerCase() === 'false') return false
    }
    if (typeof value === 'number') {
        if (value === 1) return true
        if (value === 0) return false
    }
    return fallback
}

const fetchTests = async () => {
    try {

        let response = {}
        if(loginInfo.isReporter === 'group-reporter'){
            response = await statistics.getGroupsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                route.params.login,
                'by_users'
            )
        } else {
            response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                route.params.login,
                'by_users'
            );
        }

        
        
        const testDetails = response.data.data.tests; // Данные для имени тестов
        const reportTests = response.data.data.report.tests; // Данные для отчетов тестов

        const emptyReport = {
            right_answers: 0,
            wrong_answers: 0,
            sessions_quantity: 0,
            total_sessions_count: 0,
        };

        if (testDetails && reportTests) {
            let tests = Object.values(testDetails).map(test => {
                const reportTest = reportTests.find(t => t.test_id === test.id) || emptyReport;
                const rightAnswers = reportTest.right_answers ?? 0
                const wrongAnswers = reportTest.wrong_answers ?? 0
                const needTrackStats = normalizeBool(
                    test.need_track_stats !== undefined ? test.need_track_stats : reportTest.need_track_stats,
                    false,
                )
                return {
                    ...reportTest, // Данные из report.tests (если есть)
                    right_answers: rightAnswers,
                    wrong_answers: wrongAnswers,
                    need_track_stats: needTrackStats,
                    name: test.name || 'Без названия',
                    test_id: test.id, // Чтобы идентификатор всегда был
                    table: null, // Или можно взять из reportTest, если нужно
                };
            });

            // Разделяем тесты на две группы
            const withData = tests.filter(test => test.total_sessions_count > 0);
            const withoutData = tests.filter(test => test.total_sessions_count === 0);

            // Сортируем обе группы по name
            withData.sort((a, b) => a.name.localeCompare(b.name));
            withoutData.sort((a, b) => a.name.localeCompare(b.name));

            // Объединяем обратно
            testsData.value = [...withData, ...withoutData];
        }
    } catch (error) {
        console.error('Ошибка при получении тестов:', error);
    }
};


    
const toggleTestTable = async (test) => {
        if (!test.need_track_stats || test.total_sessions_count === 0) {
            return;
        }

        if (test.table == null) {
            try {

                let response = {}
                if(loginInfo.isReporter === 'group-reporter'){
                    response = await statistics.getGroupsStats(
                        route.params.division_id,
                        route.params.course_id,
                        test.test_id,
                        route.params.login,
                        'by_users'
                    )
                } else {
                    response = await statistics.getDivisionsStats(
                        route.params.division_id,
                        route.params.course_id,
                        test.test_id,
                        route.params.login,
                        'by_users'
                    );
                }
                
                const hintAnswersSet = new Set(
                    response.data.data.filter(item => item.body && item.body.isHint)
                        .map(item => item.body.answers.toString())
                );
                test.table = response.data.data
                    .filter((item) => item.body.isRight != undefined && (!hintAnswersSet.has(item.body.answers.toString()) || item.body.isHint))
                    .map(item => {
                    return {
                    body: {
                        ...item.body,
                        question_text: item.question_text || item.body.questionText || '',
                        answers: item.body.answers,
                        isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно'),
                        answersFormatted: formatAnswers(item.body.answers)
                    }
                    }; 
                })
            } catch (error) {
                console.error(`Ошибка при загрузке данных теста ${testId}:`, error);
                test.table = []
            }
        }
        showTestTable.value[test.test_id] = !showTestTable.value[test.test_id];
    };
    
    const formatAnswers = (answers) => {
    if (answers && answers.length > 0) {
        return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
        return '-';
    }
    };

    const getSummary = (test) => {
        if(test.completed_sessions_count == 0 && test.total_sessions_count > 0){
            return 'Не завершен'
        } else if(test.total_sessions_count == 0){
            return 'Не начат'
        }
        const right = test.right_answers ?? 0
        const wrong = test.wrong_answers ?? 0
        const total = right + wrong
        if (!test.need_track_stats) {
            if (total === 0) {
                return 'Пройден'
            }
            const percent = Math.round((right / total) * 100)
            return `Пройден. Верно: ${right} (${percent}%) · Неверно: ${wrong}`
        }
        if (total === 0) {
            return 'Нет данных'
        }
        const percent = Math.round((right / total) * 100)
        return `Средний % успешных ответов: ${percent}%`
    }
    
    onMounted(() => {
        fetchTests();
    });
    </script>
    
    <style>
    main{
        width: 90% !important;
        margin-left: auto;
        margin-right: auto;
    }

    .breadcrumbs {
        margin-bottom: 4vh;
    }
    .test-container {

        padding: 15px;
        border: 1px solid #ebeef5;
        background: #fdfdfd;
        margin-bottom: 25px;
        cursor: pointer;
    }
    .test-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .content-block-transition {
        margin-top: 10px;
    }
    </style>
    
    
