<template lang="pug">
.content-wrapper
    .module-header(@click="showModule = !showModule") {{moduleInfo.title}}
      .right-side
        .module-disabled(v-if="requiredModuleStatus === (0 || 1)") Пройдите предыдущий
        el-button(type="primary" :icon="ArrowUpBold" plain v-if="showModule == true" class="header-button")
        el-button(type="primary" :icon="ArrowDownBold" plain v-if="showModule == false" class="header-button")
    div(:class="{'disabled-wrapper': requiredModuleStatus === (0 || 1)}" v-show="showModule == true")
      .title_wrapper(:class="{'disabled-module': requiredModuleStatus === (0 || 1)}")
        .section-subtitle(v-if="moduleInfo.subtitle") {{moduleInfo.subtitle}}
        .section-text(v-if="moduleInfo.text_body") {{moduleInfo.text_body}}
        .grid-container
          div(v-for="(item, index) in moduleTests")
            ScenarioItem(
              :image_url="item.image_url",
              :text="item.text",
              :buttonText="item.buttonText"
              :title="item.title"
              :link="item.link"
              :testStatus="item.status"
              :scenarioId="item.id"
              :can_retest="moduleInfo.can_retest"
              :isExternal="item.isExternal"
            )
</template>

<script setup>
import { useRoute } from 'vue-router'
import ScenarioItem from "@/components/ScenarioItem.vue"
import {useGlobalStore} from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import { sortModuleTests } from '@/utils/moduleTestOrder'
import { ref, watch, onBeforeMount } from 'vue'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineProps } from 'vue'
import { EventBus } from '@/Services/eventBus'
import { ElMessage } from 'element-plus'
import {
  resolveRandomizedTests,
  filterModuleTestsByPickedIds,
  isUniformScenarioButtonsForUserLogin,
} from '@/utils/courseRandomization'
import { buildScenarioGameHashUrl } from '@/utils/scenarioPlayerUrl'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const props = defineProps({
  moduleId: {
    type: Number,
    required: true
  },
  group_id: {
    type: Number,
    required: true
  }
})

const moduleTests = ref(null)
const showModule = ref(globalStore.isMobile ? false : true);
const moduleInfo = globalStore.currentCourse.course.modules.find(item => item.id === props.moduleId)

const moduleStatus = globalStore.currentCourse.statuses.module_status[props.moduleId]
const testStatuses = globalStore.currentCourse.statuses.test_status

const complitionRequiredModule = globalStore.currentCourse.course.modules.find(item => item.seq_no === moduleInfo.required_completed_module_seq_no)
const requiredModuleStatus = ref()

EventBus.on('close-scenario', () => {
  getModuleTests()
  getRequiredModuleStatus()
  addButtonTextToModuleTests(moduleTests.value)
});

const getButtonText = (status) => {
  switch(status) {
    case 0: return 'Начать';
    case 1: return 'Начать заново';
    case 2: return 'Завершен';
    default: return 'Статус неопределен';
  }
};

const addButtonTextToModuleTests = (moduleTests) => {
  if (!Array.isArray(moduleTests)) return

  const uniformButtons = isUniformScenarioButtonsForUserLogin(loginInfo.userLogin)

  moduleTests.forEach((test, index) => {
    if (uniformButtons) {
      test.buttonText = 'Начать'
      return
    }
    if (moduleInfo.is_tests_sequence) {
      test.buttonText = (index === 0 || moduleTests[index - 1].status === 2)
        ? getButtonText(test.status)
        : 'Пройдите предыдущий'
    } else {
      test.buttonText = getButtonText(test.status)
    }
  })
};

// Функция для добавления параметров платформы к внешним URL
const addPlatformParamsToUrl = (url, groupId, divisionId, courseId, testId) => {
  if (!url) return url;
  
  const platformParams = new URLSearchParams({
    is_platform: 'true',
    group_id: groupId || '',
    division_id: divisionId || '',
    course_id: courseId || '',
    test_id: testId || ''
  });
  
  // Для lovable-test-app используем hash routing
    return `${url}#/test?${platformParams.toString()}`;
  
};

const getModuleTests = () => {
  if(props.group_id != undefined){
    const course = globalStore.currentCourse.course
    const rawList = sortModuleTests(
      course.modules.find(item => item.id === props.moduleId).module_tests
    )

    const userKey = loginInfo.userLogin || 'guest'
    const resolved = resolveRandomizedTests({
      course,
      moduleId: props.moduleId,
      userKey,
      moduleTestsSorted: rawList
    })

    if (resolved.warnings.length > 0) {
      resolved.warnings.forEach((w) => ElMessage.warning(w))
    }

    const listToMap =
      resolved.active && resolved.pickedIds
        ? filterModuleTestsByPickedIds(rawList, resolved.pickedIds)
        : rawList

    moduleTests.value = listToMap.map(item => ({ 
            image_url: item.test.image_url_1, 
            text: item.test.text_body,      
            title: item.test.name,    
            isExternal: item.test.test_type_id == 11 ? true : false, // 40 - dev | 11 - prod

            link: item.test.test_type_id == 11 
              ? addPlatformParamsToUrl(item.test.external_url, props.group_id, globalStore.divisionId, course.id, item.test.id)
              : buildScenarioGameHashUrl(item.test.id, {
                  group_id: props.group_id,
                  division_id: globalStore.divisionId,
                  course_id: course.id,
                }),
            id: item.test.id,
            status: globalStore.currentCourse.statuses.test_status[item.test.id]
          }))
    addButtonTextToModuleTests(moduleTests.value)
  }
}
const getRequiredModuleStatus = () => {
  if(complitionRequiredModule && complitionRequiredModule.id){
    requiredModuleStatus.value = globalStore.currentCourse.statuses.module_status[complitionRequiredModule.id]
  }
}
getModuleTests()
getRequiredModuleStatus()

// Если divisionId установится позже (getCompany завершится после mount),
// пересобираем ссылки с правильным division_id.
watch(
  () => globalStore.divisionId,
  (val, old) => {
    if (val !== old && val != null) getModuleTests()
  }
)

</script>

<style lang="scss">
.content-wrapper {
  width: 79vw;
  margin-left: auto;
  margin-right: auto;
}
.module-header{
    font-family: 'Open sans', sans-serif;
    font-weight: 700;
    color: black;
    display: flex;
    justify-content: space-between;
    margin-top: 4vh;
    padding: 2vh;
    padding-left: 1.5vw;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
    font-size: 20px;
    cursor: pointer;
}
.right-side{
  display: flex;
}
.header-button{
  margin-left: 1vw;
}
.module-disabled{
  color: rgb(216, 0, 0);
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
    width: auto;
    text-align: center;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155;
    font-size: 26px;
}
.section-subtitle{
    width: 68vw;
    padding-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 18px;
}
.section-text{
    width: 68vw;
    padding-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 16px;
}
.title_wrapper{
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