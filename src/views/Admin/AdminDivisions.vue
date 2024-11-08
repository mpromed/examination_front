<template lang="pug">
.content-wrapper(v-if="!globalStore.isMobile")
    div(v-for="division in globalStore.companyDivisions")
        RouterLink(:to="{ name: 'DivisionResults', params: { division_id: division.id, group_id: route.params.group_id }, query: { division_title: division.title }}" class="table-header")
            .table-title Подразделение {{ division.title }}:
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const router = useRouter()
const route = useRoute()
const groups = ref()

onBeforeMount(() => {
  if (globalStore.companyDivisions.length === 1) {
    const division = globalStore.companyDivisions[0]
    router.push({
      name: 'DivisionResults',
      params: { division_id: division.id, group_id: route.params.group_id },
      query: { division_title: division.title }
    })
  }
})


</script>