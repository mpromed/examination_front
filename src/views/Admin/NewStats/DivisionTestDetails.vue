<template lang="pug">
    main(v-loading="usersData === false")
        el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumbs")
            el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
            el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ globalStore.currentDivisionName }}
            el-breadcrumb-item(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }") {{ globalStore.currentCourseName }}
            el-breadcrumb-item() {{ testName }}
        div(class="table-header" @click="toggleShowUsers")
            .table-title {{ testName }} ({{ showStats ? 'Со статистикой' : 'Без статистики' }})
            el-button(type="primary" :icon="showUsers ? Minus : Plus" plain)
        div(v-show="showUsers" class="user-list")
            div(v-for="user in usersData" :key="user.index" class="user-container")
                .user-info 
                    el-text(class="user_index") {{ user.index + 1 }}
                    el-text {{ user.name }}
                    el-text(class="user_accuracy") {{ userStatusText(user.status) }}
                    el-text(class="user_total_accuracy" v-if="user.status === 2") {{ user.summary }}
                el-button(type="primary" 
                          class="table-btn"
                          :icon="showUserTable[user.index] ? ArrowUpBold : ArrowDownBold" 
                          plain 
                          @click="toggleUserTable(user.index)" 
                          v-if="user.status === 2 && detailedStats")
                div(v-show="showUserTable[user.index]" class="user-table")
                    el-table(:data="user.table" border v-loading="!user.table")
                        template(#empty)
                            div Нет данных
                        el-table-column(prop="body.index" label="№" sortable width="65")
                        el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="200")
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
    
    const route = useRoute();
    const globalStore = useGlobalStore();
    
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
    
    const toggleShowUsers = () => {
        if (!usersData.value) getTestUsers();
        showUsers.value = !showUsers.value;
    };
    
    const toggleUserTable = async (index) => {
        const shouldLoadData = !showUserTable.value[index];
        showUserTable.value[index] = shouldLoadData;
    
        if (shouldLoadData && !usersData.value[index].table) {
            await loadUserTableData(index);
        }
    };
    
    const getTestUsers = async () => {
        try {
            const response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id, route.params.test_id);
            const data = response.data.data;
            console.log(data)
            testName.value = data.test.name;
            usersData.value = data.report.users.map((user, index) => {
                const status = user.CompletedSessionsQuantity == null ? 0 : user.CompletedSessionsQuantity > 0 ? 2 : 1;
                const summary = (user.RightAnswers && user.WrongAnswers)
                    ? `${((user.RightAnswers / (user.RightAnswers + user.WrongAnswers)) * 100).toFixed(1)}%`
                    : '—';
    
                return {
                    index,
                    name: user.Login,
                    status,
                    summary,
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
            const response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id, route.params.test_id, user.name);
            const data = response.data.data || [];
    
            user.table = data.map((item, i) => ({
                body: {
                    index: i + 1,
                    questionText: item.question_text,
                    answersFormatted: item.body.answers.join('\n- '),
                    isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно')
                }
            }));
        } catch (error) {
            console.error(error);
        }
    };
    
    getTestUsers();
    </script>
    
    <style scoped lang="scss">
    .table-header {
        margin-top: 3vh;
        background: #fdfdfd;
        border: 2px solid #ebeef5;
        display: flex;
        justify-content: space-between;
        padding: 1vh 2vw;
    }
    
    .user-list {
        margin-top: 2vh;
        display: flex;
        flex-direction: column;
        gap: 1vh;
    }
    
    .user-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1vh 2vw;
        border: 1px solid #ebeef5;
        background: #f8f8f8;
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
    
    .user-table {
        margin-top: 1vh;
    }
    </style>
    