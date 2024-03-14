<template lang="pug">
.content-wrapper
    .module-header(@click="showModule = !showModule") {{moduleInfo.title}}
    div(:class="{'disabled-wrapper': disabled}" v-show="showModule === true")
      .tile_wrapper(:class="{'disabled-module': disabled}")
        .section-subtitle {{moduleInfo.subtitle}}
        .section-text {{moduleInfo.text_body}}
        .grid-container
            div(v-for="item in moduleTests")
                ScenarioItem(
                        :image_url="item.image_url",
                        :text="item.text",
                        :buttonText="getButtonText(item.id)"
                        :title="item.title"
                        :link="item.link"
                        :testStatus="item.status"
                        :scenarioId="item.id"
                        :canRetest="item.can_retest"
                    )
</template>

<script setup>
import { useRoute } from 'vue-router'
import ScenarioItem from "@/components/ScenarioItem.vue"
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { ref, onBeforeMount } from 'vue'
import { defineProps } from 'vue'

const globalStore = useGlobalStore()

const props = defineProps({
  moduleId: {
    type: Number,
    required: true
  }
})

const disabled = true

const moduleTests = ref()
const showModule = ref(false)
const moduleInfo = globalStore.currentCourse.course.modules.find(item => item.id === props.moduleId)
const moduleStatus = globalStore.currentCourse.statuses.module_status[props.moduleId]

const complitionRequiredModule = globalStore.currentCourse.course.modules.find(item => item.seq_no === moduleInfo.required_completed_module_seq_no)
const requiredModuleStatus = ref()
const getModuleTests = () => {
  // let { course_connections, tests } = globalStore.currentCourse.course

  moduleTests.value = globalStore.currentCourse.course.modules.find(item => item.id === props.moduleId).module_tests.map(item => ({
          image_url: item.test.image_url_1, 
          text: item.test.description,      
          title: item.test.name,         
          link: 'https://1305a.github.io/newfront/#/game/' + item.test.id + '?is_platform=true',
          id: item.test.id,
          status: globalStore.currentCourse.statuses.test_status[item.test.id]
        }));
}
getModuleTests()
const getRequiredModuleStatus = () => {
  if(complitionRequiredModule.id){
    requiredModuleStatus.value = globalStore.currentCourse.statuses.module_status[complitionRequiredModule.id]
  }
}
const getButtonText = (index) => {

  if(globalStore.currentCourse.statuses.test_status)
    switch (globalStore.currentCourse.statuses.test_status[index]) {
      case 0:
        return 'Начать';
    
      case 1:
        return 'Начать заново';
    
      case 2:
        return 'Завершен';

  }
}

</script>

<style lang="scss">
.content-wrapper {
  width: 79vw;
  margin-left: auto;
  margin-right: auto;
}
.module-header{
    font-family: 'Open Sans', sans-serif;
    font-weight: 400;
    display: flex;
    justify-content: space-between;
    margin-top: 4vh;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.disabled-wrapper{
  cursor: not-allowed;
}
.disabled-module{
  pointer-events: none;
  opacity: 0.6;
}
.section-title{
    margin-top: 5vh;
    width: 90%;
    text-align: center;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 26px;
}
.section-subtitle{
    margin-left: 5vw;
    width: 68vw;
    margin-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 20px;
}
.section-text{
    margin-left: 1vw;
    width: 68vw;
    margin-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 18px;
}
.tile_wrapper{
    width: calc(79vw - 2px);
    border-top: 0px solid;
    border: 1px solid #ebeef5;
    margin-top: 0;
    // background: rgb(248, 248, 248);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding-bottom: 4vh;
    padding-top: 4vh;
}
.grid-container{
    width: 68vw;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2vw;
}
</style>