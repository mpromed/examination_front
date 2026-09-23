<template lang="pug">
    .results-wrapper
        .desktop-results(v-if="!globalStore.isMobile")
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
                    //- name — технический уникальный ключ («Основной коп.325346»), человеку показываем title
                    .module-title {{ module.title || module.name }}
                        el-button(type="success" :icon="ArrowUpBold" plain v-if="module.showResults" class="module-button")
                        el-button(type="success" :icon="ArrowDownBold" plain v-else class="module-button")
                ModuleResults(:module_id="module.id" :course="resultsCourse" :isReporter="false" :preFiltered="true" :group_id="groups?.id" v-if="module.showResults && groups" @click.stop)
    </template>
    
    <script setup>
    import ModuleResults from '@/components/ModuleResults.vue'
    import { ArrowRight } from '@element-plus/icons-vue'
    import { useRoute } from 'vue-router'
    import { ref, watch, onMounted } from 'vue'
    import statistics from '@/Services/statistics'
    import { useGlobalStore } from '@/stores/globalStore'
    import { ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'
    import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { resolveRandomizedTests, filterModuleTestsByPickedIds, getRandomizationConfig, findSlotForTestId } from '@/utils/courseRandomization'
import { attemptStatsByTestId } from '@/utils/testAttempts'
    
    const route = useRoute()
    const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
    const groups = ref(null)
    const modulesWithSummary = ref([])
    // Для страницы результатов пытаемся получить полный список тестов курса.
    // В некоторых курсах API с group/division может возвращать только доступные/рандомизированные тесты,
    // а в результатах нужно показать все (хотя бы с "Нет данных").
const baseResultsCourse = ref(globalStore.currentCourse.course)
const resultsCourse = ref(globalStore.currentCourse.course)

// Тесты, по которым у человека есть попытки, — их показываем, даже если это
// доработка, не попавшая в его набор кейсов.
const attemptedTestIds = ref(new Set())

function buildResultsCourseFilteredByLocalStorage(course) {
  if (!course || !Array.isArray(course.modules)) return course

  const userKey = loginInfo.userLogin || 'guest'
  const config = getRandomizationConfig(course)
  const attempted = attemptedTestIds.value

  const modules = course.modules.map((m) => {
    const raw = Array.isArray(m.module_tests) ? [...m.module_tests] : []
    const rawSorted = raw.sort((a, b) => (a?.test?.test_seq_no ?? 0) - (b?.test?.test_seq_no ?? 0))

    const resolved = resolveRandomizedTests({
      course,
      moduleId: m.id,
      userKey,
      moduleTestsSorted: rawSorted
    })

    if (!resolved.active || !resolved.pickedIds) {
      return { ...m, module_tests: rawSorted }
    }

    const picked = filterModuleTestsByPickedIds(rawSorted, resolved.pickedIds)
    const byId = new Map(rawSorted.map((mt) => [mt.test.id, mt]))
    const shown = []
    const seen = new Set()

    // Кейс темы, а сразу за ним — пройденные доработки этой же темы: так же,
    // как их показывает страница курса.
    for (const mt of picked) {
      shown.push(mt)
      seen.add(mt.test.id)
      const slot = findSlotForTestId(config, mt.test.id)
      const mates = (slot?.candidate_test_ids || [])
        .map(Number)
        .filter((id) => id !== mt.test.id && attempted.has(id) && byId.has(id))
      for (const id of mates) {
        if (seen.has(id)) continue
        shown.push(byId.get(id))
        seen.add(id)
      }
    }

    // Попытки по тестам вне тем (например, правила поменяли) не теряем.
    for (const mt of rawSorted) {
      if (!seen.has(mt.test.id) && attempted.has(mt.test.id)) {
        shown.push(mt)
        seen.add(mt.test.id)
      }
    }

    return { ...m, module_tests: shown }
  })

  return { ...course, modules }
}

function syncFilteredResultsCourse() {
  const base = baseResultsCourse.value || globalStore.currentCourse.course
  resultsCourse.value = buildResultsCourseFilteredByLocalStorage(base)
}
    
    const updateModulesWithSummary = () => {
    const course = resultsCourse.value || globalStore.currentCourse.course
        modulesWithSummary.value = (course.modules || [])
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

    const tryLoadFullCourseForResults = async () => {
      try {
        const courseId = globalStore?.currentCourse?.course?.id
        if (!courseId) return
        const res = await scenarious.getCourse(courseId)
        const fullCourse = res?.data?.data?.course
        if (fullCourse && Array.isArray(fullCourse.modules)) {
      baseResultsCourse.value = fullCourse
      syncFilteredResultsCourse()
      updateModulesWithSummary()
        }
      } catch (e) {
        // если эндпоинт без group/division не доступен — остаёмся на store-версии
      }
    }
    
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
        console.log('[CourseResults] getTotalSummary:start', {
            courseId: globalStore?.currentCourse?.course?.id,
            modulesCount: globalStore?.currentCourse?.course?.modules?.length
        })
        const response = await statistics.getSummary();
        const testResults = response.data.data;
        console.log('[CourseResults] getSummary:response', {
            status: response?.status,
            totalResults: Array.isArray(testResults) ? testResults.length : 'not-array',
            sample: Array.isArray(testResults) ? testResults.slice(0, 5) : testResults
        })


        // Зачётная попытка — первая, как и на странице курса. Простой reduce тут брал
        // последнюю (каждая следующая сессия перетирала предыдущую) и вдобавок не смотрел
        // на курс, поэтому проценты расходились с тем, что видно в «Активном» и «Истории».
        const courseId = globalStore?.currentCourse?.course?.id
        const stats = attemptStatsByTestId(testResults, courseId)
        attemptedTestIds.value = new Set(Object.keys(stats).map(Number))
        const summaries = Object.keys(stats).reduce((acc, testId) => {
            acc[testId] = stats[testId].first.toFixed(1)
            return acc
        }, {});
        console.log('[CourseResults] summaries:computed', summaries)

        // Берём базовый курс (по возможности полный) и фильтруем тесты по localStorage (рандомизация).
        const base = baseResultsCourse.value || globalStore.currentCourse.course
        const filtered = buildResultsCourseFilteredByLocalStorage(base)

        // Проставляем summary только для тех тестов, которые реально показываем пользователю.
        const updatedModules = (filtered.modules || []).map(module => ({
          ...module,
          module_tests: (module.module_tests || []).map(test => ({
            ...test,
            summary: summaries[test.test_id] || 'Нет данных',
            summaryCounts: stats[test.test_id]
              ? { right: stats[test.test_id].firstRight, wrong: stats[test.test_id].firstWrong }
              : null
          }))
        }))
        resultsCourse.value = { ...filtered, modules: updatedModules }
        console.log('[CourseResults] modules:test-summary-match', updatedModules.map(module => ({
            moduleId: module.id,
            moduleName: module.name,
            show_in_statistics: module.show_in_statistics,
            tests: (module.module_tests || []).map(test => ({
                test_id: test.test_id,
                test_seq_no: test.test_seq_no,
                summary: test.summary
            }))
        })))

        // Обновляем локальный массив
        updateModulesWithSummary();
        console.log('[CourseResults] modulesWithSummary:updated', modulesWithSummary.value.map(module => ({
            moduleId: module.id,
            moduleName: module.name,
            moduleSummary: module.summary,
            testsCount: module.module_tests?.length
        })))

    } catch (error) {
        console.error('[CourseResults] getTotalSummary:error', error);
    }
};


    
    // Следим за изменениями в store и обновляем данные
    watch(() => globalStore.currentCourse.course.modules, () => {
      // store мог обновиться при смене курса — синхронизируем по умолчанию
  baseResultsCourse.value = globalStore.currentCourse.course
  syncFilteredResultsCourse()
      updateModulesWithSummary()
      // и ещё раз пробуем получить полный курс для результатов
      tryLoadFullCourseForResults()
    }, { deep: true })
    
    // Вызываем получение данных
    onMounted(() => {
        getTotalSummary()
        getGroup()
    baseResultsCourse.value = globalStore.currentCourse.course
    syncFilteredResultsCourse()
        updateModulesWithSummary()
        tryLoadFullCourseForResults()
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
        color: #334155;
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

    