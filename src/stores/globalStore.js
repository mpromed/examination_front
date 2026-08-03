import { ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { EventBus } from '@/Services/eventBus'
import { ElMessage } from 'element-plus'
import { isDemo, openDemoTest } from '@/demo'

export const useGlobalStore = defineStore('globalStore', () => {

  const loginInfo = useLoginInfo()

  const scenarioLink = ref("")
  const scenarioIsOpen = ref(false)
  const isMobile = ref(false)

  const testStatuses = ref()
  const testTitles = ref([])
  const companyDivisions = ref()

  const currentCourseId = ref()
  const group_id = ref()
  
  const group_courses = ref()

  const companyName = ref()
  const divisionName = ref()
  const divisionId = ref()
  const currentDivisionId = ref()
  const currentDivisionName = ref()
  const currentCourseName = ref()

  const currentReportData = ref()

  const groupsReport = ref()

  const divisionsReport = ref()
  const currentDivisionCourses = ref()

  const allCourses = ref()
  const currentCourse = ref()
  const currentModuleTests = ref()
  
  const getTestTitles = async () => {
    try {
      const response = await scenarious.getScenarious();

      testTitles.value = response.data.data.map(item => ({    
        title: item.name, 
        id: item.id        
      }));
    } catch (error) {
      if(error.response.status == 403 || error.response.status == 401){
        loginInfo.isAuth = false
      }
      //TODO Сделать 404 страницу для обработки ошибок
      // Error handling
    }
  }
  /**
   * Список курсов пользователя в сторе (allCourses/group_courses).
   * Раньше его наполняло старое левое меню; теперь — оболочка кабинета,
   * поэтому страницы результатов и курса работают независимо от навигации.
   */
  const loadCourses = async () => {
    try {
      const response = await scenarious.getCourses()
      const groupCourses = response.data.data.group_courses || []
      group_courses.value = groupCourses
      const unique = new Map()
      groupCourses.forEach((gc) => {
        ;(gc.courses || []).forEach((course) => {
          if (!unique.has(course.id)) {
            unique.set(course.id, {
              id: course.id,
              title: course.title,
              subtitle: course.subtitle,
              group_id: gc.group_id,
              division_id: gc.division_id,
            })
          }
        })
      })
      allCourses.value = [...unique.values()]
      return allCourses.value
    } catch (error) {
      allCourses.value = allCourses.value || []
      return allCourses.value
    }
  }

  const getCourse = async (id, groupId, divisionIdArg) => {
    if(id)
      try {
        currentCourseId.value = id
        // Если group_id не передан — ищем в уже загруженном списке курсов
        if (!groupId && allCourses.value) {
          const found = allCourses.value.find(c => c.id === id)
          if (found) {
            groupId = found.group_id
            if (divisionIdArg === undefined) divisionIdArg = found.division_id
          }
        }
        // Важно: для iframe (scenarios_front) нужны именно выбранные group_id/division_id,
        // а не division из getCompany(). Иначе в ссылку уходят «перепутанные» параметры.
        if (groupId !== undefined) {
          group_id.value = groupId
        }
        if (divisionIdArg !== undefined) {
          divisionId.value = divisionIdArg
          currentDivisionId.value = divisionIdArg
        }
        // console.log("get course " + ' id:' +id + ' group_id:' + group_id + ' division_id:'  + division_id)
        const response = await scenarious.getCourse(id, groupId, divisionIdArg);
        currentCourse.value = response.data.data

        const c = currentCourse.value.course
        if (c) {
          if (typeof c.body === 'string') {
            try { c.body = JSON.parse(c.body) } catch { c.body = {} }
          }
          if (!c.body || typeof c.body !== 'object') {
            c.body = {}
          }
        }

        currentCourse.value.course.modules.forEach(module => {
          module.summary = null,
          module.showResults = null
          module.module_tests.forEach(moduleTest => {
            moduleTest.summary = null
          })
        })
        currentCourseName.value = currentCourse.value.course.title
        
        // currentCourse.value.course.modules.forEach(module => {
        //   module.summary = null
        //   module.module_tests.forEach(moduleTest => {
        //     moduleTest.summary = null
        //   })
        // })
        
        // currentModuleTests.value = currentCourse.value.course.tests.map(item => ({
        //     image_url: item.image_url_1, 
        //     text: item.description,      
        //     title: item.name,         
        //     link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?is_platform=true',
        //     id: item.id 
        //   }));

      } catch (error) {
        // Error handling
      }
  }

  const openScenario = (link) => {
    // В демо плеера сценариев нет: тест проходится встроенным плеером
    // (DemoTestPlayer), результат пишется в демо-сессии.
    if (isDemo()) {
      if (!openDemoTest(link)) {
        ElMessage.info('Демо-версия: для этого теста ещё нет вопросов')
      }
      return
    }
    // Используем переданную ссылку напрямую (внутренние и внешние сценарии)
    // Если это внешний сценарий, он уже содержит параметры платформы
    scenarioLink.value = link
    scenarioIsOpen.value = true
  }


  const closeScenario = () => {
    scenarioIsOpen.value = false
    try {
      const course = allCourses.value?.find(item => item.id === currentCourseId.value)
      if (course) {
        getCourse(course.id, course.group_id, course.division_id).finally(() => {
          EventBus.emit('close-scenario')
        })
      } else {
        EventBus.emit('close-scenario')
      }
    } catch {
      EventBus.emit('close-scenario')
    }
  }
    

  return { groupsReport, currentCourseName, currentReportData, currentDivisionCourses, divisionsReport, group_courses, group_id, currentDivisionName, divisionId, currentDivisionId, companyName, divisionName, isMobile, companyDivisions, allCourses, currentCourse, currentCourseId, currentModuleTests, testTitles, scenarioLink, testStatuses, scenarioIsOpen, getCourse, getTestTitles, loadCourses, openScenario, closeScenario }
})