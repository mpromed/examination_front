import { ref } from 'vue'
import { defineStore } from 'pinia'
import { useGlobalStore } from '@/stores/globalStore'

export const useIframeStore = defineStore('iframeStore', () => {
    const globalStore = useGlobalStore()
    const iframeRef = ref(null)

    const setIframeRef = (ref) => {
        console.log(ref)
      iframeRef.value = ref
    }
  
    const postMessageToIframe = (message) => {
        if (iframeRef.value && iframeRef.value.contentWindow) {
              console.log(message)
              console.log(globalStore.scenarioLink)
              console.log(iframeRef)
              iframeRef.value.contentWindow.postMessage(message, "*");
        }
      }
  
    return { iframeRef, setIframeRef, postMessageToIframe }
})