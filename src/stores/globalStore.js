import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('globalStore', () => {

  const scenarioLink = ref("")
  const scenarioIsOpen = ref(false)

  const openScenario = (link) => {
    scenarioLink.value = link
    scenarioIsOpen.value = true
  }
  const closeScenario = () => {
    scenarioIsOpen.value = false
  }
    

  return { scenarioLink, scenarioIsOpen, openScenario, closeScenario }
})