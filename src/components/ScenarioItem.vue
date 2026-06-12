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
  const token_uuid = localStorage.getItem('token')
  await globalStore.openScenario(props.link)

  // Передаем токен как объект с типом
  iframeStore.postMessageToIframe({
    type: 'token',
    token: token_uuid
  })
}
</script>

<style lang="scss">
.item_wrapper{ background: var(--surface); display:flex; border-radius:8px; padding:12px; gap:12px; align-items:center; }
.item-wrapper-end{ background: rgba(16,185,129,0.08); }
.scenario-image{ height: 14vh; min-width: 14vh; object-fit:cover; border-radius:8px; }
.scenario_info{ flex:1; display:flex; flex-direction:column; }
.scenario_title{ padding:6px 8px; font-family:var(--font-ui); font-weight:700; font-size:var(--fs-md); color:var(--text); }
.scenario_text{ padding:8px; font-size:var(--fs-md); color:var(--mute); min-height:3.5vh; }
.scenario-button{ cursor:pointer; align-self:flex-end; border-radius:22px; padding:8px 14px; margin-right:8px; background:var(--primary); font-size:14px; font-family:var(--font-ui); color:#fff; border:none; }
.button-end{ cursor:default; background:var(--success); color:#fff; }
.button-clickable{ cursor:pointer; }
.button-not-avaliable{ cursor:default; background:rgba(16,24,40,0.08); color:var(--mute); }
button{ border:none; }
</style>
  