<template>
  <div class="cab">
    <div class="app-shell">
      <aside class="sidebar" :class="{ collapsed }">
        <div class="sb-brand">
          <div class="sb-logo"><CabIcon name="logo" /></div>
          <div class="sb-brand-text">
            <div class="sb-pname">{{ cabinet.shortTitle }}</div>
            <div class="sb-prole">{{ loginInfo.userName || loginInfo.userLogin }}</div>
          </div>
        </div>
        <nav class="sb-nav">
          <button
            v-for="item in items"
            :key="item.key"
            class="sb-item"
            :class="{ active: isActive(item) }"
            @click="go(item)"
          >
            <CabIcon :name="item.icon" />
            <span>{{ item.label }}</span>
            <span v-if="item.badge" class="sb-count">{{ item.badge }}</span>
          </button>
        </nav>
        <button class="sb-exit" @click="changeRole">
          <CabIcon name="exit" />
          <span>{{ multiRole ? 'Сменить роль' : 'Выйти' }}</span>
        </button>
      </aside>
      <main class="workspace" ref="workspaceRef">
        <div class="ws-topbar">
          <button class="panel-toggle" @click="collapsed = !collapsed"><CabIcon name="panel" /></button>
          <span class="crumb">{{ activeLabel }}</span>
          <span class="ws-user">{{ loginInfo.userName || loginInfo.userLogin }}</span>

          <!-- быстрый переход между своими кабинетами, без возврата к выбору роли -->
          <div v-if="multiRole" class="role-switch" role="group" aria-label="Кабинет">
            <button
              v-for="c in myCabinets"
              :key="c.key"
              class="role-switch__item"
              :class="{ active: c.key === role }"
              :title="c.title"
              @click="switchTo(c.key)"
            >
              <CabIcon :name="ROLE_GLYPHS[c.key]" />
              <span>{{ c.title.split(' ')[0] }}</span>
            </button>
          </div>

          <ThemeToggle />

          <!-- на телефоне сайдбара нет, поэтому выход живёт в шапке -->
          <button class="ws-role-btn" :title="multiRole ? 'К выбору роли' : 'Выйти'" @click="changeRole">
            <CabIcon name="exit" />
          </button>
        </div>
        <slot />
      </main>
    </div>

    <!-- Мобильная навигация: вкладки внизу экрана -->
    <nav class="mob-tabs">
      <button
        v-for="item in items"
        :key="'m-' + item.key"
        class="mob-tab"
        :class="{ active: isActive(item) }"
        @click="go(item)"
      >
        <span class="mob-tab__icon">
          <CabIcon :name="item.icon" />
          <span v-if="item.badge" class="mob-dot"></span>
        </span>
        <span>{{ shortLabel(item.label) }}</span>
      </button>
    </nav>

    <div class="toast-host">
      <div v-for="t in toasts" :key="t.id" class="toast">{{ t.msg }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CabIcon from './CabIcon.vue'
import ThemeToggle from './ThemeToggle.vue'
import { cabinetByKey, navItems, availableCabinets, setActiveCabinet, homeRoute } from '@/utils/cabinetRoles'
import { notesVersion, unseenNotesFor } from '@/utils/lessonNotes'
import { DEMO_STUDENT_ID, studentRows } from '@/utils/cabinetSchedule'
import { lessonId } from '@/utils/lessonMaterials'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'

const props = defineProps({ role: { type: String, required: true } })

const route = useRoute()
const router = useRouter()
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()

// Список курсов нужен страницам платформы (результаты, курс) — раньше его
// загружало старое левое меню, теперь это делает оболочка кабинета.
onMounted(() => {
  if (!globalStore.allCourses?.length) globalStore.loadCourses()
})

const collapsed = ref(false)
const workspaceRef = ref(null)

const cabinet = computed(() => cabinetByKey(props.role) || { title: '', shortTitle: 'Кабинет' })
// Непрочитанные задания от преподавателя — счётчик рядом с пунктом меню.
// Пересчитывается при любой записи в хранилище заметок (notesVersion).
const newNotes = computed(() => {
  if (props.role !== 'student') return 0
  notesVersion.value // eslint-disable-line no-unused-expressions -- зависимость пересчёта
  return unseenNotesFor(studentRows(), DEMO_STUDENT_ID, lessonId).length
})
const items = computed(() =>
  navItems(props.role, {
    isReporter: loginInfo.isReporter,
    isMobile: globalStore.isMobile,
    newNotes: newNotes.value,
  })
)
const myCabinets = computed(() => availableCabinets(loginInfo.roles))
const multiRole = computed(() => myCabinets.value.length > 1)
const ROLE_GLYPHS = { student: 'user', teacher: 'teach', curator: 'stats' }

/** Переход в другой свой кабинет одним кликом — без экрана выбора роли. */
const switchTo = (key) => {
  if (key === props.role) return
  setActiveCabinet(key)
  router.push(homeRoute(key))
}

const isActive = (item) => {
  const path = route.path
  if (item.match) return item.match(path)
  return path.toLowerCase() === String(item.to).toLowerCase()
}

const activeLabel = computed(() => items.value.find((i) => isActive(i))?.label || '')

/** Подписи вкладок на телефоне: короткие, чтобы помещались в ряд. */
const SHORT_LABELS = {
  'Рабочий стол': 'Главная',
  'Мои курсы': 'Курсы',
  'Мой трек': 'Трек',
  'Мои результаты': 'Итоги',
  'Расписание': 'График',
  'Моё расписание': 'График',
  'Мои студенты': 'Студенты',
  'Материалы занятий': 'Материалы',
  'Отчёты по группам': 'Отчёты',
  'Обратная связь': 'Отзывы',
  'На проверке': 'Проверка',
  'Контент-банк': 'Контент',
  'Программостроитель': 'Программа',
  'Сигналы': 'Сигналы',
}
const shortLabel = (label) => SHORT_LABELS[label] || label

const go = (item) => {
  if (route.path.toLowerCase() !== String(item.to).toLowerCase()) router.push(item.to)
}

const changeRole = () => {
  setActiveCabinet(null)
  router.push('/RoleSelect')
}

// Новая страница внутри кабинета всегда открывается сверху.
watch(() => route.fullPath, () => {
  if (workspaceRef.value) workspaceRef.value.scrollTop = 0
})

// Тосты в стиле кабинета — доступны страницам через inject('cabToast').
const toasts = ref([])
let toastId = 0
const toast = (msg) => {
  const id = ++toastId
  toasts.value.push({ id, msg })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 3000)
}
provide('cabToast', toast)
</script>
