import { ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'

export const useGlobalStore = defineStore('globalStore', () => {

  const loginInfo = useLoginInfo()

  const scenarioLink = ref("")
  const scenarioIsOpen = ref(false)

  const testStatuses = ref()
  const testTitles = ref([])

  const currentCourseId = ref()

  const allCourses = ref()
  const currentCourse = ref()
  const currentModuleTests = ref()

  const getCourse = async (id) => {
    try {
      currentCourseId.value = id
      const response = await scenarious.getCourse(id);
      currentCourse.value = response.data.data
      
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
    getCourse(currentCourseId.value)
  }
    

  return { allCourses, currentCourse, currentModuleTests, testTitles, scenarioLink, testStatuses, scenarioIsOpen, getCourse, openScenario, closeScenario }
})