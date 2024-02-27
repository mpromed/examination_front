<template lang="pug">
el-aside
  el-row
    el-col
      el-menu(:default-active="1" class="menu")   
        el-menu-item( v-for="link in links" :key ="link.url" class="menu__item" :index="link.index")
          RouterLink(:to="link.url" class="menu-links")
            //- el-icon
            //-   component(:is="link.icon")
            el-text(class="left_text") {{link.name}}
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { Avatar, Film, FolderOpened} from '@element-plus/icons-vue'
import { ref, watchEffect, onMounted } from 'vue'
import {useLoginInfo} from '@/stores/logInfo'

const router = useRouter()
const loginInfo = useLoginInfo()
const activeIndex = ref()

const links = ref([])

watchEffect(() => {
  const matchingLink = links.value.find(link => link.url === router.currentRoute.value.path)
  if (matchingLink) {
    activeIndex.value = matchingLink.index
  }
})
onMounted(() => {
  if(loginInfo.userLogin == 'zambon-admin'){
    links.value = [
      { url: '/', index: 1, icon: Film, name: 'Ситуационные задачи' },
      { url: '/Tests', index: 2, icon: Avatar, name: 'Тесты' },
      { url: '/Results', index: 3, icon: FolderOpened, name: 'Результаты' },
      { url: '/Admin-Results', index: 4, icon: FolderOpened, name: 'Общие результаты' }
    ]
  } else {
    links.value = [
      { url: '/', index: 1, icon: Film, name: 'Ситуационные задачи' },
      { url: '/Tests', index: 2, icon: Avatar, name: 'Тесты' },
      { url: '/Results', index: 3, icon: FolderOpened, name: 'Результаты' }
    ]
  }
})
</script>

<style scoped lang="scss">
.menu-links {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: 15px;
  min-width: 10vw;
  min-height: 100px;
}
.el-aside {
  // max-width: 220px;
  max-width: 10vw;
}
.left_text{
  line-height: 20px;
  text-align: center;
  text-wrap: wrap;
  word-break: keep-all;
  max-width: 10vw;
  font-family: "Open sans",sans-serif;
}

.menu {
  // max-width: 200px;
  max-width: 10vw;
  min-height: calc(100vh - 60px);
  background: #f9fafc;
  &__item {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100px;
    border-bottom: 1px solid #c5c5c5;
  }
}
.el-icon svg {
  height: 3em;
  width: 3em;
}
a {
  text-decoration: none;
  color: #2c3e50;
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
  border-bottom: none !important;
}

li.is-active {
  text-decoration: none;
  background: white;
  background-size: 100% 100%;
  color: #2c3e50;
  border-left: 6px #00a65a solid;
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
}
.el-menu-item.is-active i {
  color: darkblue;
}
</style>
