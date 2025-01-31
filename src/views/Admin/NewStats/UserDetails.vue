<template lang="pug">
    main(v-loading="!testsData")
        el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
            el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
            el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentDivisionName }}
            el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{globalStore.currentCourseName }}
        div(v-for="test in testsData" :key="test.id" class="test-container" @click="toggleTestTable(test.test_id)")
            .test-header
                .table-title {{ test.name + ' ' + getSummary(test)}}
                el-button(type="primary" :icon="showTestTable[test.test_id] ? ArrowUpBold : ArrowDownBold" plain)
            div(v-if="showTestTable[test.test_id]" class="content-block-transition")
                el-table(:data="test.table" style="width: 100%;" border v-loading="!test.table")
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
    import { useGlobalStore } from '@/stores/globalStore';
    import { useRoute } from 'vue-router';
    
    const globalStore = useGlobalStore();
    const route = useRoute();
    
    const testsData = ref(null);
    const showTestTable = ref({});
    
    const fetchTests = async () => {
        try {
            const response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                route.params.login,
                'by_users'
            );
            
            const testDetails = response.data.data.tests; // Данные для имени тестов
            const reportTests = response.data.data.report.tests; // Данные для отчетов тестов
    
            if (testDetails && reportTests) {
                testsData.value = reportTests.map(test => ({
                    ...test,
                    name: testDetails[test.test_id]?.name || 'Без названия',
                    table: null,
                }));
            }
            console.log(testsData.value)
        } catch (error) {
            console.error('Ошибка при получении тестов:', error);
        }
    };
    
    const toggleTestTable = async (testId) => {

        const test = testsData.value.find(t => t.test_id === testId);
        if (test.table == null) {
            try {
                const response = await statistics.getDivisionsStats(
                    route.params.division_id,
                    route.params.course_id,
                    testId,
                    route.params.login,
                    'by_users'
                );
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
                        question_text: item.question_text,
                        answers: item.body.answers,
                        isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно'),
                        answersFormatted: formatAnswers(item.body.answers)
                    }
                    };
                })
            } catch (error) {
                console.error(`Ошибка при загрузке данных теста ${testId}:`, error);
            }
        }
        showTestTable.value[testId] = !showTestTable.value[testId];
    };
    
    const formatAnswers = (answers) => {
    if (answers && answers.length > 0) {
        return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
        return '-';
    }
    };

    const getSummary = (test) => {
        let summary = 'Средний % успешных ответов: ' + Math.round((test.right_answers/(test.right_answers + test.wrong_answers))*100) + '%'
        if(test.completed_sessions_count == 0 && test.total_sessions_count > 0){
            summary = 'Не звершен'
        } else if(test.total_sessions_count == 0){
            summary = 'Не начат'
        }
        return summary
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
    
    
