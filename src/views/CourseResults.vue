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
import { sortModuleTests } from '@/utils/moduleTestOrder'
    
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

// Проценты держим отдельно от объекта курса и подставляем при каждой пересборке.
// Курс пересобирается дважды — фильтром по рандомизации и дозагрузкой полного
// состава тестов, — и раньше та пересборка, что приходила последней, стирала
// уже посчитанные проценты: строка теста оставалась без процента и без названия.
const summaryStats = ref({})

// Кейс темы провален, если его первая попытка не взяла порог этой темы.
function isThemeFailed(testId) {
  const stat = summaryStats.value[testId]
  if (!stat) return false
  const body = (baseResultsCourse.value || globalStore.currentCourse.course)?.body
  const steps = body?.adaptive?.steps || []
  const step = steps.find((st) => {
    const pool = [st.test_id, ...(st.remedial_test_ids || [])].map(Number)
    return pool.includes(Number(testId))
  })
  const threshold = step?.pass_threshold
  if (threshold == null) return false
  return stat.first < Number(threshold)
}

function withSummary(moduleTest) {
  const stat = summaryStats.value[moduleTest?.test?.id]
  if (!stat) return { ...moduleTest, summary: 'Нет данных', summaryCounts: null }
  return {
    ...moduleTest,
    summary: stat.first.toFixed(1),
    summaryCounts: { right: stat.firstRight, wrong: stat.firstWrong },
  }
}

function buildResultsCourseFilteredByLocalStorage(course) {
  if (!course || !Array.isArray(course.modules)) return course

  const userKey = loginInfo.userLogin || 'guest'
  const config = getRandomizationConfig(course)
  const attempted = attemptedTestIds.value

  const modules = course.modules.map((m) => {
    const raw = Array.isArray(m.module_tests) ? [...m.module_tests] : []
    const rawSorted = sortModuleTests(raw)

    const resolved = resolveRandomizedTests({
      course,
      moduleId: m.id,
      userKey,
      moduleTestsSorted: rawSorted
    })

    if (!resolved.active || !resolved.pickedIds) {
      return { ...m, module_tests: rawSorted.map(withSummary) }
    }

    const picked = filterModuleTestsByPickedIds(rawSorted, resolved.pickedIds)
    const byId = new Map(rawSorted.map((mt) => [mt.test.id, mt]))
    const shown = []
    const seen = new Set()

    // Кейс темы, а за ним — её доработки. Доработка появляется только как следствие
    // проваленного кейса темы и только та, которую человек действительно проходил.
    for (const mt of picked) {
      shown.push(mt)
      seen.add(mt.test.id)
      if (!isThemeFailed(mt.test.id)) continue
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

    return { ...m, module_tests: shown.map(withSummary) }
  })

  return { ...course, modules }
}

function syncFilteredResultsCourse() {
  const base = baseResultsCourse.value || globalStore.currentCourse.course
  resultsCourse.value = buildResultsCourseFilteredByLocalStorage(base)
}
    
    const updateModulesWithSummary = () => {
    const course = resultsCourse.value || globalStore.currentCourse.course
    // Курс пересобирается на лету — раскрытый модуль не должен схлопываться.
    const openBefore = new Set(
      (modulesWithSummary.value || []).filter((m) => m.showResults).map((m) => m.id)
    )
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
                    showResults: openBefore.has(module.id),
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
        const groupId = globalStore.group_id
        if (!groupId) return
        const res = await scenarious.getCourse(courseId, groupId, globalStore.currentDivisionId)
        const fullCourse = res?.data?.data?.course
        if (fullCourse && Array.isArray(fullCourse.modules)) {
      baseResultsCourse.value = fullCourse
      syncFilteredResultsCourse()
      updateModulesWithSummary()
        }
      } catch (e) {
        // Если дозагрузка недоступна, сохраняем уже загруженный курс из store.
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
        summaryStats.value = stats
        syncFilteredResultsCourse()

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

    