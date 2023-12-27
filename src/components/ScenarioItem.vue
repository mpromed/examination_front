<template lang="pug">
.item_wrapper
  img(:src="image_url" alt="Scenario Image" class="scenario-image")
  //- .scenario-image
  .scenario_info 
    .scenario_title {{ title }}
    .scenario_text {{ text }}
    //- button(:class="{'button-end': props.testStatus === 2}" :disabled="props.testStatus === 2" class="scenario-button" @click="clickScenario()") {{buttonText}}
    button(:class="{'button-end': props.testStatus === 2}" class="scenario-button" @click="clickScenario()") {{buttonText}}
</template>

<script setup>
import {useGlobalStore} from '@/stores/globalStore'
import { ref, onMounted, watch  } from 'vue'
import scenarious from '@/Services/scenarious'

const globalStore = useGlobalStore()
// const buttonText = ref('')

const props = defineProps(['image_url', 'text', 'title', 'buttonText', 'link', 'testStatus'])

const clickScenario = async () => {
  const response = await scenarious.createUUIDToken()
  const token_uuid = response.data.data.token_uuid
  globalStore.openScenario(props.link+'&token_uuid='+ token_uuid)
}

// const setStatus = async () => {
//     console.log('setStatus')
//     while (props.testStatus === null) {
//         await new Promise(resolve => setTimeout(resolve, 10));
//     }
//     switch (props.testStatus) {
//         case 0:
//             buttonText.value = 'Начать';
//             break;

//         case 1:
//             buttonText.value = 'Начать заново';
//             break;

//         case 2:
//             buttonText.value = 'Завершен';
//             break;
//     }
//     console.log(buttonText.value)
// }
//  // Следим за изменением scenarioIsOpen
//  watch(() => globalStore.scenarioIsOpen.value, (newValue, oldValue) => {
//     if (!newValue) {
//       // Если scenarioIsOpen стало false, вызываем setStatus
//       setStatus()
//     }
//   })
// onMounted(() => {
//   setStatus()
// })



</script>

<style lang="scss">
.item_wrapper {
    // width: 30vw;
    // height: 14vh;
    background: $light-blue;
    display: flex;
}
.scenario-image{
  height: 20vh;
  min-width: 20vh;
  // background: grey;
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
  background: #44546b;
}
button {
  border: none;
}
</style>
  