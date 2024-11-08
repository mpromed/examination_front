<template lang="pug">
  div(class="item_wrapper" :class="{'item-wrapper-end': (props.buttonText == 'Завершен')}")
    img(:src="image_url" alt="Scenario Image" class="scenario-image")
    //- .scenario-image
    .scenario_info 
      .scenario_title {{ title }}
      //- .scenario_text {{props.link}}
      .scenario_text {{ text }}
      //- button(:class="{'button-end': props.testStatus === 2}" :disabled="props.testStatus === 2" class="scenario-button" @click="clickScenario()") {{buttonText}}
      button(
        :class="{'button-end': (props.buttonText == 'Завершен'), 'button-clickable': (props.buttonText != 'Пройдите предыдущий' && props.can_retest), 'button-not-avaliable': (props.buttonText == 'Пройдите предыдущий')}"
        :disabled="(props.buttonText != 'Начать заново' && props.buttonText != 'Начать') && !props.can_retest" 
        class="scenario-button" 
        @click="clickScenario()") {{buttonText}}
  </template>
  
  <script setup>
  import {useGlobalStore} from '@/stores/globalStore'
  import { ref, onMounted, watch  } from 'vue'
  import scenarious from '@/Services/scenarious'
  import { useIframeStore } from '@/stores/iframeStore'
  
  const iframeStore = useIframeStore()
  const globalStore = useGlobalStore()
  
  const props = defineProps(['image_url', 'text', 'title', 'buttonText', 'link', 'testStatus', 'can_retest', 'isExternal'])
  
  const clickScenario = async () => {
    // const response = await scenarious.createUUIDToken()
    // const token_uuid = response.data.data.token_uuid
    const token_uuid = localStorage.getItem('token')
    await globalStore.openScenario(props.link)
    // console.log(props.link)
    // iframeStore.postMessageToIframe(token_uuid)
  
    // if(props.isExternal) {
    //   globalStore.openScenario(props.link)
    // } else {
    //   globalStore.openScenario(props.link+'&token_uuid='+ token_uuid)
    // }
  }
  </script>
  
  <style lang="scss">
  .item_wrapper {
      background: $light-blue;
      display: flex;
  }
  .item-wrapper-end{
    background: #EDFEE5;
  }
  .scenario-image{
    height: 20vh;
    min-width: 20vh;
  }
  .scenario_info{
    width: calc(33vw - 20vh);
    display: flex;
    flex-direction: column;
  }
  .scenario_title{
    padding-top: 1.8vh;
    padding-left: 1.8vh;
    font-family: 'Open Sans', sans-serif;
    font-weight: 700;
  }
  .scenario_text{
    min-height: 6vh;
    padding: 1.8vh;
    font-size: 14px;
    font-family: 'Open Sans', sans-serif;
  }
  .scenario-button{
    cursor: pointer;
    align-self: end;
    text-align: center;
    border-radius: 25px;
    width: 12vw;
    padding: 1.2vh 0;
    margin-right: 1vw;
    background: #274470;
    font-size: 16px;
    font-family: 'Open Sans', sans-serif;
    color: #F0F6FF;
  }
  .button-end{
    cursor: default;
    background: #00532D;
  }
  .button-clickable{
    cursor: pointer;
  }
  .button-not-avaliable{
    cursor: default;
    background: #44546b;
  }
  button {
    border: none;
  }
  </style>
    