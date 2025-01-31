import { ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { EventBus } from '@/Services/eventBus'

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
      console.log(error);
    }
  }
  const getCourse = async (id, group_id, division_id) => {
    if(id)
      try {
        currentCourseId.value = id
        // console.log("get course " + ' id:' +id + ' group_id:' + group_id + ' division_id:'  + division_id)
        const response = await scenarious.getCourse(id, group_id, division_id);
        currentCourse.value = response.data.data

        currentCourse.value.course.modules.forEach(module => {
          module.summary = null,
          module.showResults = null
          module.module_tests.forEach(moduleTest => {
            moduleTest.summary = null
          })
        })
        console.log(currentCourse.value.course.modules)
        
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
        console.error(error);
      }
  }

  const openScenario = (link) => {
    scenarioLink.value = link
    scenarioIsOpen.value = true
  }


  const closeScenario = () => {
    scenarioIsOpen.value = false
    const course = allCourses.value.find(item => item.id === currentCourseId.value)
    getCourse(course.id, course.group_id, course.division_id).finally(() => {
      EventBus.emit('close-scenario');
    });
  }
    

  return { currentCourseName, currentReportData, currentDivisionCourses, divisionsReport, group_courses, group_id, currentDivisionName, divisionId, currentDivisionId, companyName, divisionName, isMobile, companyDivisions, allCourses, currentCourse, currentCourseId, currentModuleTests, testTitles, scenarioLink, testStatuses, scenarioIsOpen, getCourse, getTestTitles, openScenario, closeScenario }
})