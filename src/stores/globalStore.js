import { ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'

export const useGlobalStore = defineStore('globalStore', () => {

  const loginInfo = useLoginInfo()

  const scenarioLink = ref("")
  const scenarioIsOpen = ref(false)

  const scenarioTasks = ref()
  const scenarioTests = ref()

  const testStatuses = ref()
  const testTitles = ref([])

  const allCourses = ref()
  const currentCourse = ref()
  const currentModuleTests = ref()

  const getScenarious = async () => {
    try {
      const response = await scenarious.getScenarious();
      scenarioTasks.value = response.data.data.filter(item => (item.id >= 311 && item.id < 314) || item.id == 308).map(item => ({
        image_url: item.image_url_1, 
        text: item.description,      
        title: item.name,         
        link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?is_platform=true',
        id: item.id 
      }));
      testTitles.value = response.data.data.filter(item => item.id < 200).map(item => ({    
        title: item.name, 
        id: item.id        
      }));

      scenarioTests.value = response.data.data.filter(item => item.id < 200).map(item => ({
        image_url: item.image_url_1, 
        text: item.description,      
        title: item.name,         
        link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?is_platform=true',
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

  const getStatuses = async () => {
    try {
      const status = {
        "test_ids": [168, 197, 198, 199, 308, 311, 312, 313]
      };
      const response = await scenarious.getStatuses(status);
      testStatuses.value = response.data.data.test_status
    } catch(error){
      if(error.response.status == 403 || error.response.status == 401){
        loginInfo.isAuth = false
      }
    }
  }

  const getCourse = async (id) => {
    try {
      const response = await scenarious.getCourse(id);
      currentCourse.value = response.data.data
      
      console.log(currentCourse.value)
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
    getStatuses()
  }
    

  return { allCourses, currentCourse, currentModuleTests, testTitles, scenarioLink, scenarioTests, scenarioTasks, testStatuses, scenarioIsOpen, getCourse, getStatuses, openScenario, closeScenario, getScenarious }
})