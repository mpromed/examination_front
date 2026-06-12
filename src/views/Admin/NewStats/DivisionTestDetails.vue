<template lang="pug">
    main(v-loading="usersData === false")
        el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
            el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
            el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ globalStore.currentDivisionName }}
            el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ globalStore.currentCourseName }}
            el-breadcrumb-item() {{ testName }}
        .section-title Результаты кейса в курсе "{{globalStore.currentCourseName}}"   
        .section-subtitle В этом отчете показан результат прохождения выбранного кейса пользователями подразделения (группы). <br>Чтобы посмотреть подробности по каждому пользователю, кликните по его имени или стрелке справа
        RouterLink(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }")
            el-button(class="back-btn" plain ) Назад к списку кейсов
        .test-stats-wrapper
            div(class="test-header")
                .test-title Кейс {{ testName }}
            div(class="content-block-transition")
                .stats-subtitle Пользователи подразделения (группы)
                div(v-for="user in usersData" :key="user.index")
                    .test-table-header.small(@click="toggleUserTable(user.index)")
                        .left-title-group
                            .table-title-small.streched {{ user.index + 1 }}. {{ user.login }}
                            .table-title-small.streched {{ user.name }}
                            .table-title-small.streched.left(v-if="user.status != 2") {{ userStatusText(user.status) }}
                            .table-title-small.streched.more(v-if="user.status === 2") {{ userStatusText(user.status) }} &nbsp &nbsp&nbsp &nbsp Итог: {{ user.summary }}

                        el-button(type="primary" 
                                class="table-btn-small" 
                                :icon="showUserTable[user.index] ? ArrowUpBold : ArrowDownBold" 
                                plain 
                                v-if="user.status === 2 && detailedStats")
                    
                    div(v-show="showUserTable[user.index]" )
                        el-table(:data="user.table" border v-loading="user.table === null" class="user-table")
                            template(#empty)
                                div Нет данных
                            el-table-column(prop="body.question_text" label="Содержание вопроса" sortable min-width="200")
                            el-table-column(label="Ответ" min-width="150")
                                template(#default="scope")
                                    div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
                            el-table-column(prop="body.isRight" label="Результат" sortable min-width="80")
    </template>
    
    
    <script setup>
    import { ref } from 'vue';
    import { useRoute } from 'vue-router';
    import statistics from '@/Services/statistics';
    import { useGlobalStore } from '@/stores/globalStore';
    import { Plus, Minus, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue';
    import {useLoginInfo} from '@/stores/logInfo'
    
    const route = useRoute();
    const globalStore = useGlobalStore();
    const loginInfo = useLoginInfo()
    
    const usersData = ref(false);
    const showUsers = ref(true);
    const showUserTable = ref([]);
    const testName = ref('');
    const detailedStats = ref(true);
    
    const userStatusText = (status) => {
        switch (status) {
            case 0: return 'Не начат';
            case 1: return 'Не завершен';
            case 2: return 'Пройден';
            default: return 'Неизвестно';
        }
    };
    
    // const toggleShowUsers = () => {
    //     if (!usersData.value) getTestUsers();
    //     showUsers.value = !showUsers.value;
    // };
    
    const toggleUserTable = async (index) => {
        const shouldLoadData = !showUserTable.value[index];
        showUserTable.value[index] = shouldLoadData;
    
        if (shouldLoadData && !usersData.value[index].table) {
            await loadUserTableData(index);
        }
    };

    const getTestUsers = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === "group-reporter"){
            response = await statistics.getGroupsStats(
                route.params.division_id,
                route.params.course_id,
                route.params.test_id
            );
        } else {
            response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                route.params.test_id
            );
        }

        const data = response.data.data;

        testName.value = data.test.name;

        // Преобразуем report.users в Map для быстрого поиска по логину
        const reportUsersMap = new Map(
            data.report.users.map(user => [user.user_login, user])
        );

        // Преобразуем users объект в массив и формируем usersData
        usersData.value = Object.values(data.users).map((user, index) => {
            const reportUser = reportUsersMap.get(user.login); // Ищем в report

            return {
                index,
                login: user.login,
                name: user.name, // Логин всегда берем из users
                status: reportUser
                    ? reportUser.completed_sessions_count > 0
                        ? 2
                        : 1
                    : 0,
                summary: reportUser && (reportUser.right_answers + reportUser.wrong_answers)
                    ? `${((reportUser.right_answers / (reportUser.right_answers + reportUser.wrong_answers)) * 100).toFixed(0)}%`
                    : '—',
                table: null
            };
        });

        showUserTable.value = usersData.value.map(() => false);
    } catch (error) {
        console.error(error);
    }
};



    
    const loadUserTableData = async (index) => {
        try {
            const user = usersData.value[index];

            let response = {}
            if(loginInfo.isReporter === "group-reporter"){
                response = await statistics.getGroupsStats(route.params.division_id, route.params.course_id, route.params.test_id, user.login);
            } else {
                response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id, route.params.test_id, user.login);
            }


            const data = response.data.data || [];
        

            const hintAnswersSet = new Set(
                data.filter(item => item.body && item.body.isHint)
                    .map(item => item.body.answers.toString())
            );

            user.table = data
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
            console.error(error);
            usersData.value[index].table = []
        }
    };
    
    getTestUsers();
    const formatAnswers = (answers) => {
  if (answers && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};
    </script>
    
    <style scoped lang="scss">
.table-header {
    cursor: pointer !important;
    display: flex;
    justify-content: space-between;
    margin-top: 2%;
    padding: 8px;
    background: #fdfdfd;
    border: 2px solid #ebeef5;
    transition: background 0.3s ease, box-shadow 0.3s ease;
}

.table-header:hover {
    background: #f5f5f5;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-color: #dcdfe6;
}

.left{
    text-align: left;
}

    .test-header{
        display: flex;
        flex-direction: column;
        align-items: start;
    }
    /* .stats-subtitle{
        margin-top: 2%;
        margin-bottom: 2.5%;
        font-family: 'Inter', sans-serif;
        font-weight: 300;
        font-size: 16px;
        line-height: 19.36px;
        letter-spacing: 0%;
        color: #334155;
        justify-self: start;
    } */
    .table-header {
        margin-top: 3vh;
        background: #fdfdfd;
        border: 2px solid #ebeef5;
        display: flex;
        justify-content: space-between;
        padding: 1vh 2vw;
    }

    /* .content-block-transition{
        padding-left: 5%;
    } */

    /* .streched{
        min-width: 30%;
    } */

    /* .left-title-group{
        display: flex;
        min-width: 50%;
        justify-content: space-between;
    } */
    
    .user-list {
        margin-top: 2vh;
        display: flex;
        flex-direction: column;
        gap: 1vh;
    }
    
    .user-info {
        display: flex;
        gap: 1vw;
        align-items: center;
        font-size: 16px;
    }
    
    .user_accuracy {
        min-width: 9vw;
    }
    
    .user_total_accuracy {
        min-width: 15vw;
    }

    </style>
    