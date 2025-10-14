<template lang="pug">
    .results-wrapper
        .desktop-results(v-if="!globalStore.isMobile")
            .section-title Результаты курса "{{ globalStore.currentCourse.course.name }}"
            el-breadcrumb(:separator-icon="ArrowRight")
                el-breadcrumb-item(:to="{ path: '/UserResultsPage' }") Результаты
                el-breadcrumb-item {{ globalStore.currentCourse.course.name }}
        .mobile-results(v-if="globalStore.isMobile")
            .results-info
                .my-results Мои результаты
                .course Курс
                .course-title {{ globalStore.currentCourse.course.name }}
            RouterLink(:to="'/UserResultsPage'" class="back-btn")
                el-button(type="plain" :icon="Back" plain)
        div(v-for="module in modulesWithSummary" :key="module.id")
            div(class="module-links" v-if="module.show_in_statistics" @click="toggleModule(module.id)")
                .module-results-header
                    //- .module-title {{ module.name }} Верных ответов: {{ module.summary || 'Нет данных' }}
                    .module-title {{ module.name }}
                        el-button(type="success" :icon="ArrowUpBold" plain v-if="module.showResults" class="module-button")
                        el-button(type="success" :icon="ArrowDownBold" plain v-else class="module-button")
                ModuleResults(:module_id="module.id" :course="globalStore.currentCourse.course" :isReporter="false" :group_id="groups?.id" v-if="module.showResults && groups" @click.stop)
    </template>
    
    <script setup>
    import ModuleResults from '@/components/ModuleResults.vue'
    import { ArrowRight } from '@element-plus/icons-vue'
    import { useRoute } from 'vue-router'
    import { ref, watch, onMounted } from 'vue'
    import statistics from '@/Services/statistics'
    import { useGlobalStore } from '@/stores/globalStore'
    import { ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'
    
    const route = useRoute()
    const globalStore = useGlobalStore()
    const groups = ref(null)
    const modulesWithSummary = ref([])
    
    const updateModulesWithSummary = () => {
        modulesWithSummary.value = globalStore.currentCourse.course.modules
            .filter(module => module.show_in_statistics) // Фильтруем модули
            .map(module => {
                // console.log(module.module_tests)
                const totalTests = module.module_tests.length;
                const totalCorrect = module.module_tests.reduce(
                    (acc, test) => acc + (parseFloat(test.summary) || 0),
                    0
                    
                );

                return {
                    ...module,
                    summary: totalTests > 0
                        ? `${(totalCorrect / totalTests).toFixed(1)}%`
                        : 'Нет данных'
                };
            });
    };

    
    // Функция раскрытия модулей
    const toggleModule = (moduleId) => {
        const module = modulesWithSummary.value.find(m => m.id === moduleId)
        if (module) {
            module.showResults = !module.showResults
        }
    }
    
    // Получение данных о группе
    const getGroup = async () => {
        try {
            const response = await statistics.getGroup()
            groups.value = response.data.data.groups[0]
        } catch (error) {
            console.error(error)
        }
    }
    
    const getTotalSummary = async () => {
    try {
        const response = await statistics.getSummary();
        const testResults = response.data.data;


        const summaries = testResults.reduce((acc, test) => {
            if (test.is_complete) {
                const total = test.right_answers + test.wrong_answers;
                acc[test.test_id] = total > 0 ? ((test.right_answers / total) * 100).toFixed(1) : "0";
            }
            return acc;
        }, {});


        // Новый массив модулей с обновленными тестами
        const updatedModules = globalStore.currentCourse.course.modules.map(module => ({
            ...module,
            module_tests: module.module_tests.map(test => ({
                ...test,
                summary: summaries[test.test_id] || "Нет данных"
            }))
        }));

        // Присваиваем новое значение напрямую
        globalStore.currentCourse.course.modules = updatedModules;

        // Обновляем локальный массив
        updateModulesWithSummary();

    } catch (error) {
        console.error(error);
    }
};


    
    // Следим за изменениями в store и обновляем данные
    watch(() => globalStore.currentCourse.course.modules, updateModulesWithSummary, { deep: true })
    
    // Вызываем получение данных
    onMounted(() => {
        getTotalSummary()
        getGroup()
        updateModulesWithSummary()
    })
    </script>
    
    <style>
    .el-breadcrumb {
        margin-top: 6vh !important;
    }
    .results-wrapper {
        width: 79vw;
        margin-right: auto;
        margin-left: auto;
    }
    .module-links {
        font-family: 'Open Sans', sans-serif;
        font-weight: 400;
        display: flex;
        flex-direction: column;
        margin-top: 4vh;
        padding: 2vh;
        border: 1px solid #ebeef5;
        background: rgb(248, 248, 248);
    }
    .module-title {
        text-decoration: none !important;
        font-family: 'Inter', sans-serif;
        font-weight: 700;
        color: #274470;
        font-size: 20px;
        margin-left: 0.5vw;
        margin-top: 0.5vh;
        display: flex;
        justify-content: space-between;
    }
    .module-button {
        margin-right: 2vw;
    }
    .el-breadcrumb__item {
        font-family: 'Inter', sans-serif !important;
    }
    </style>

    