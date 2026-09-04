<template>
  <div class="cab">
    <div class="dtp-overlay">
      <div class="dtp-box">
        <!-- шапка -->
        <div class="dtp-head">
          <div class="dtp-head-main">
            <div class="dtp-eyebrow">{{ finished ? 'Результат теста' : `Вопрос ${index + 1} из ${questions.length}` }}</div>
            <h2 class="dtp-title">{{ testName }}</h2>
          </div>
          <button class="dtp-close" title="Закрыть" @click="close">✕</button>
        </div>
        <div class="dtp-progress"><i :style="{ width: progressWidth }"></i></div>

        <!-- вопросы -->
        <div v-if="!finished && current" class="dtp-body">
          <div class="dtp-question">{{ current.q }}</div>
          <div v-if="isMultiple" class="dtp-hint">Верных ответов может быть несколько — отметьте все подходящие.</div>
          <div class="dtp-options">
            <button
              v-for="(opt, i) in current.options"
              :key="i"
              class="dtp-option"
              :class="optionClass(i)"
              :disabled="answered"
              @click="pick(i)"
            >
              <span class="dtp-option-mark">{{ isMultiple ? (isPicked(i) ? '☑' : '☐') : LETTERS[i] }}</span>
              <span class="dtp-option-text">{{ opt }}</span>
            </button>
          </div>

          <div v-if="answered" class="dtp-explain" :class="isCorrect ? 'ok' : 'crit'">
            <b>{{ isCorrect ? 'Верно' : 'Неверно' }}</b>
            <span v-if="!isCorrect"> · правильный ответ: {{ correctLabel }}</span>
            <p v-if="current.explain">{{ current.explain }}</p>
          </div>

          <!-- Источник факта — служебная информация для проверки куратором, студент
               её не видит: показывается только когда тест открыт из превью куратора
               (страница курса с ?curatorPreview=1), не из обычного прохождения теста. -->
          <div v-if="answered && isCuratorPreview && current.curatorSource" class="dtp-curator-note">
            <b>Видно только куратору, студент этого не увидит.</b>
            <p>{{ current.curatorSource }}</p>
          </div>

          <div class="dtp-actions">
            <button v-if="!answered" class="btn primary" :disabled="!hasPick" @click="answer">Ответить</button>
            <button v-else class="btn primary" @click="next">
              {{ index + 1 < questions.length ? 'Следующий вопрос' : 'Завершить тест' }}
            </button>
            <span class="dtp-counter">Правильных: {{ rightCount }} из {{ answeredCount }}</span>
          </div>
        </div>

        <!-- итог -->
        <div v-else-if="finished" class="dtp-body">
          <div class="dtp-result" :class="passed ? 'ok' : 'crit'">
            <div class="dtp-result-score">{{ percent }}<span>%</span></div>
            <div class="dtp-result-text">
              <b>{{ passed ? 'Тест сдан' : 'Порог не пройден' }}</b>
              <span>{{ rightCount }} из {{ questions.length }} правильных ответов · порог {{ passThreshold }}%</span>
            </div>
          </div>
          <p class="dtp-note">
            Результат записан так же, как настоящая попытка: шаг курса, прогресс и сигналы
            в кабинетах пересчитаны.
          </p>
          <div class="dtp-actions">
            <button class="btn primary" @click="close">Вернуться к курсу</button>
            <button class="btn" @click="restart">Пройти заново</button>
          </div>
        </div>

        <div v-else class="dtp-body">
          <p class="dtp-note">Для этого теста в демо ещё нет вопросов.</p>
          <div class="dtp-actions"><button class="btn primary" @click="close">Закрыть</button></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { questionsForTest } from '@/demo/demoQuestions'
import { DEMO_TESTS, DEMO_COURSES } from '@/demo/demoData'
import { demoRunner, closeDemoTest, recordDemoSession } from '@/demo'
import { EventBus } from '@/Services/eventBus'

const route = useRoute()
/**
 * Тест открыт из превью куратора (страница курса с ?curatorPreview=1),
 * а не из обычного «Пройти тест» студента — только тогда можно показать
 * служебную информацию об источнике факта.
 */
const isCuratorPreview = computed(() => route.query.curatorPreview === '1')

const LETTERS = ['А', 'Б', 'В', 'Г', 'Д']

const questions = computed(() => questionsForTest(demoRunner.testId))
const testName = computed(() => DEMO_TESTS[Number(demoRunner.testId)]?.name || 'Тест')

/** Порог берём из шага курса — как в адаптивной последовательности. */
const passThreshold = computed(() => {
  const course = DEMO_COURSES.find((c) => c.id === Number(demoRunner.courseId))
  const step = course?.steps.find((s) => s.kind === 'test' && s.test_id === Number(demoRunner.testId))
  return step?.pass_threshold ?? 70
})

const index = ref(0)
const selected = ref(null)
const answered = ref(false)
const rightCount = ref(0)
const answeredCount = ref(0)
const finished = ref(false)

const current = computed(() => questions.value[index.value] || null)

/**
 * Вопрос с несколькими верными (импортированные пакеты конвейера): correct —
 * массив индексов, выбор — множество, засчитывается только полное совпадение.
 * Обычный вопрос: correct — индекс, выбор — один вариант. selected хранит
 * либо число, либо массив — по типу текущего вопроса.
 */
const isMultiple = computed(() => Array.isArray(current.value?.correct))
const correctSet = computed(() => new Set(isMultiple.value ? current.value.correct : [current.value?.correct]))
const isPicked = (i) => (isMultiple.value ? (selected.value || []).includes(i) : selected.value === i)
const hasPick = computed(() => (isMultiple.value ? (selected.value || []).length > 0 : selected.value !== null))
const pick = (i) => {
  if (answered.value) return
  if (!isMultiple.value) { selected.value = i; return }
  const cur = new Set(selected.value || [])
  cur.has(i) ? cur.delete(i) : cur.add(i)
  selected.value = [...cur].sort((a, b) => a - b)
}
const pickedSet = computed(() => new Set(isMultiple.value ? (selected.value || []) : [selected.value]))
const sameSets = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))
const isCorrect = computed(() => answered.value && sameSets(pickedSet.value, correctSet.value))
const correctLabel = computed(() =>
  [...correctSet.value].map((i) => `${LETTERS[i]} — ${current.value.options[i]}`).join('; ')
)
const percent = computed(() =>
  questions.value.length ? Math.round((rightCount.value / questions.value.length) * 100) : 0
)
const passed = computed(() => percent.value >= passThreshold.value)
const progressWidth = computed(() => {
  if (finished.value) return '100%'
  if (!questions.value.length) return '0%'
  return `${(index.value / questions.value.length) * 100}%`
})

const optionClass = (i) => {
  if (!answered.value) return { selected: isPicked(i) }
  if (correctSet.value.has(i)) return 'correct'
  if (isPicked(i)) return 'wrong'
  return ''
}

const answer = () => {
  if (!hasPick.value) return
  answered.value = true
  answeredCount.value += 1
  if (sameSets(pickedSet.value, correctSet.value)) rightCount.value += 1
}

const next = () => {
  if (index.value + 1 < questions.value.length) {
    index.value += 1
    selected.value = null
    answered.value = false
    return
  }
  finish()
}

const finish = () => {
  finished.value = true
  recordDemoSession({
    courseId: demoRunner.courseId,
    testId: demoRunner.testId,
    right: rightCount.value,
    wrong: questions.value.length - rightCount.value,
  })
}

const restart = () => {
  index.value = 0
  selected.value = null
  answered.value = false
  rightCount.value = 0
  answeredCount.value = 0
  finished.value = false
}

const close = () => {
  closeDemoTest()
  // Тот же сигнал, что и после закрытия настоящего плеера сценариев:
  // курс перечитывает результаты и обновляет шаги.
  EventBus.emit('close-scenario')
}
</script>
