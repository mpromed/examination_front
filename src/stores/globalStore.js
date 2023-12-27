import { ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import scenarious from '@/Services/scenarious'

export const useGlobalStore = defineStore('globalStore', () => {

  const scenarioLink = ref("")
  const scenarioIsOpen = ref(false)

  const scenarioTasks = ref()
  const scenarioTests = ref()

  const testStatuses = ref();

  const getScenarious = async () => {
    try {
      const response = await scenarious.getScenarious();

      scenarioTasks.value = response.data.data.filter(item => item.id >= 200).map(item => ({
        image_url: item.image_url_1, 
        text: item.description,      
        title: item.name,         
        link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?is_platform=true',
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
      //TODO Сделать 404 страницу для обработки ошибок
      console.log(error);
    }
  }

  const getStatuses = async () => {
    try {
      const status = {
        "test_ids": [168, 197, 198, 199, 200, 201, 202, 203, 229]
      };
      const response = await scenarious.getStatuses(status);
      testStatuses.value = response.data.data.test_status
    } catch(error){
      console.log(error);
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
    

  return { scenarioLink, scenarioTests, scenarioTasks, testStatuses, scenarioIsOpen, getStatuses, openScenario, closeScenario, getScenarious }
})