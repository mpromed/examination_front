<template>
  <div class="cab gd-overlay" @click.self="$emit('close')">
    <div class="gd-panel" role="dialog" aria-label="Как устроены генерации">
      <header class="gd-head">
        <div>
          <div class="gd-kicker">Служебная панель · Q + W + E</div>
          <h2>Как устроены генерации</h2>
        </div>
        <button class="gd-close" title="Закрыть" @click="$emit('close')">✕</button>
      </header>

      <nav class="gd-nav">
        <button
          v-for="s in SECTIONS"
          :key="s.id"
          class="gd-nav-item"
          :class="{ active: active === s.id }"
          @click="active = s.id"
        >{{ s.label }}</button>
      </nav>

      <div class="gd-body">
        <!-- ─────────── Обзор ─────────── -->
        <section v-if="active === 'map'">
          <p class="gd-lead">
            В платформе четыре независимых конвейера. Общее у них одно: на вход идёт
            то, что загрузил или утвердил человек, на выходе — материал, который
            дальше проходит проверку живым преподавателем.
          </p>

          <div class="gd-flow">
            <div v-for="(p, i) in PIPELINES" :key="p.id" class="gd-flow-card">
              <div class="gd-flow-num">{{ i + 1 }}</div>
              <div>
                <h4>{{ p.title }}</h4>
                <p>{{ p.what }}</p>
                <div class="gd-io">
                  <span><b>вход</b> {{ p.input }}</span>
                  <span><b>выход</b> {{ p.output }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─────────── Курс из документов ─────────── -->
        <section v-if="active === 'docs'">
          <p class="gd-lead">
            Главный конвейер. Куратор набирает контент-банк, отмечает нужные файлы
            и жмёт «Отправить в генерацию». Ниже — что происходит на каждой стадии
            и что видно в логе.
          </p>

          <h3>Типы файлов и как они определяются</h3>
          <p>
            Тип задаёт, что с файлом делать дальше. Он угадывается по имени файла
            и папки регулярными выражениями, куратор может поправить вручную
            в выпадающем списке у каждой строки.
          </p>
          <div class="gd-tbl">
            <table>
              <thead><tr><th>Тип</th><th>Что срабатывает в названии</th><th>Как используется</th></tr></thead>
              <tbody>
                <tr v-for="k in FILE_KINDS" :key="k.kind">
                  <td><span class="gd-chip" :class="k.cls">{{ k.kind }}</span></td>
                  <td><code>{{ k.rule }}</code></td>
                  <td>{{ k.use }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="gd-note">
            Ни одно правило не совпало — файл получает тип «Контент». Это намеренно:
            безопаснее отправить документ в общую индексацию, чем угадать неверно
            и разобрать его как программу.
          </p>

          <h3>Семь стадий</h3>
          <div class="gd-stages">
            <div v-for="(s, i) in STAGES" :key="s.key" class="gd-stage">
              <div class="gd-stage-n">{{ i + 1 }}</div>
              <div>
                <h4>{{ s.label }}</h4>
                <p>{{ s.desc }}</p>
                <div class="gd-stage-log"><b>в логе видно:</b> {{ s.log }}</div>
              </div>
            </div>
          </div>

          <h3>Автопроверки перед очередью</h3>
          <p>
            Их делает код, без модели. Не прошло — материал не уходит преподавателю.
          </p>
          <ul class="gd-list">
            <li v-for="g in GATES" :key="g.t"><b>{{ g.t }}</b> — {{ g.d }}</li>
          </ul>

          <h3>Что получается на выходе</h3>
          <ul class="gd-list">
            <li><b>Тезисы</b> — связный конспект темы; каждый тезис хранит ссылку на конкретный пассаж источника.</li>
            <li><b>Тест</b> — вопросы с одним верным вариантом, у каждого своя ссылка на источник.</li>
            <li><b>Клинический сценарий</b> — цепочка шагов «осмотр → диагноз → лечение → исход».</li>
          </ul>
          <p class="gd-note">
            Ссылку на источник видит только куратор в предпросмотре
            (<code>?curatorPreview=1</code>). Студенту она не показывается: это
            служебная информация для проверки, а не учебный материал.
          </p>
        </section>

        <!-- ─────────── Курс из презентации ─────────── -->
        <section v-if="active === 'pptx'">
          <p class="gd-lead">
            Второй конвейер работает не с текстом, а с настоящим файлом
            презентации. Куратор прикрепляет <code>.pptx</code> к лекции
            в расписании — и из него собирается курс.
          </p>

          <h3>Как устроен .pptx внутри</h3>
          <p>
            Это zip-архив с XML. Разбор идёт прямо в браузере, без сервера
            и без конвертации.
          </p>
          <div class="gd-tbl">
            <table>
              <thead><tr><th>Что берём</th><th>Откуда в архиве</th></tr></thead>
              <tbody>
                <tr><td>Текст слайда</td><td><code>ppt/slides/slideN.xml</code> → теги <code>&lt;a:t&gt;</code> внутри абзацев <code>&lt;a:p&gt;</code></td></tr>
                <tr><td>Заголовок</td><td>первый непустой абзац слайда</td></tr>
                <tr><td>Картинки</td><td><code>ppt/media/*</code> — бинарно, как есть</td></tr>
                <tr><td>Связь картинки со слайдом</td><td><code>ppt/slides/_rels/slideN.xml.rels</code>: <code>r:embed</code> → файл в media</td></tr>
              </tbody>
            </table>
          </div>

          <h3>Во что превращается</h3>
          <p>Получается курс ровно из двух шагов:</p>
          <ol class="gd-ol">
            <li><b>Шаг «материал»</b> — <em>все</em> слайды одним шагом: заголовок, тезисы, картинки, листаются прямо в курсе.</li>
            <li><b>Шаг «тест»</b> — тест, который куратор выбирает вручную из уже существующих в системе.
              Плюс тест-доработка, если он её указал: она появится, только когда первый сдан ниже порога.</li>
          </ol>

          <div class="gd-warnbox">
            <b>Это контейнер, а не генерация.</b> Содержание слайдов не анализируется:
            они не делятся на смысловые блоки, вопросы по ним не создаются, связи
            «слайд ↔ вопрос» нет. Доработка при провале выдаёт второй тест, а не
            возвращает к непонятым слайдам. Настоящее здесь — разбор файла
            и проигрывание курса штатным плеером.
          </div>
          <p class="gd-note">
            Порог по умолчанию 70%. Механизм доработки не новый: это то же поле
            <code>remedial_test_ids</code>, на котором работает адаптивность
            в обычных курсах платформы.
          </p>

          <h3>Ограничение демо</h3>
          <p>
            Файл живёт в памяти вкладки: в <code>localStorage</code> бинарные данные
            не положить, а сервера в демо нет. Поэтому после перезагрузки страницы
            остаются метаданные, но не сам файл — кнопки становятся неактивными
            с пояснением. На сервере с объектным хранилищем это ограничение
            исчезает само.
          </p>
        </section>

        <!-- ─────────── Программа и расписание ─────────── -->
        <section v-if="active === 'plan'">
          <p class="gd-lead">
            Два вспомогательных конвейера. Они не создают учебный текст, а строят
            каркас, в который потом ложатся занятия и материалы.
          </p>

          <h3>Программостроитель</h3>
          <p>Собирает дерево «блок → тема → компетенция» из того, что лежит в контент-банке.</p>
          <ol class="gd-ol">
            <li v-for="s in PROGRAM_STEPS" :key="s">{{ s }}</li>
          </ol>
          <p class="gd-note">Результат в демо: {{ PROGRAM_RESULT }}.</p>

          <h3>Построение расписания</h3>
          <p>Берёт готовую программу и раскладывает её по календарю учреждения.</p>
          <ol class="gd-ol">
            <li v-for="s in SCHEDULE_STEPS" :key="s">{{ s }}</li>
          </ol>
          <p class="gd-note">
            Пока расписание не построено, у преподавателя и студента соответствующие
            разделы пустые — это общий флаг на все три кабинета.
          </p>
        </section>

        <!-- ─────────── Разметка материала ─────────── -->
        <section v-if="active === 'markup'">
          <p class="gd-lead">
            Из чего собирается шаг курса и какие поля решают, как он выглядит
            и кому показывается.
          </p>

          <h3>Тезис: сплошной текст или шаги</h3>
          <p>
            У тезиса два взаимоисключающих поля. Разметка выбирается на этапе сборки
            материала, а не эвристикой по готовой прозе — иначе алгоритм резал бы
            предложение не в том месте.
          </p>
          <div class="gd-tbl">
            <table>
              <thead><tr><th>Поле</th><th>Когда</th><th>Как выглядит</th></tr></thead>
              <tbody>
                <tr><td><code>text</code></td><td>определение, классификация, объяснение «почему»</td><td>абзацы</td></tr>
                <tr><td><code>steps</code></td><td>источник описывает жёсткую последовательность действий</td><td>нумерованный список, одно действие на пункт</td></tr>
              </tbody>
            </table>
          </div>

          <h3>Вид задания преподавателя</h3>
          <p>
            Определяет срок и цвет метки у студента. Один вид на запись.
          </p>
          <div class="gd-tbl">
            <table>
              <thead><tr><th>Вид</th><th>Смысл</th></tr></thead>
              <tbody>
                <tr v-for="k in NOTE_KINDS" :key="k.key">
                  <td><span class="kind-pill" :class="`k-${k.key}`">{{ k.label }}</span></td>
                  <td>{{ k.hint }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Варианты раздатки</h3>
          <ul class="gd-list">
            <li>У файла есть номер варианта: <b>0</b> — общий для всей группы, <b>1…4</b> — конкретный вариант.</li>
            <li>Студент видит общие файлы плюс файлы своего варианта, чужие не показываются вовсе.</li>
            <li>Раскладка живёт внутри занятия, а не на студенте: на следующем занятии группа делится заново.</li>
            <li>Фильтр один и тот же на экране студента и в подсчёте у преподавателя — эти два числа не могут разойтись.</li>
          </ul>

          <h3>Уведомления о новом</h3>
          <p>
            «Прочитано» считается по содержимому: подпись складывается из вида,
            текста и списка файлов, которые видит именно этот студент. Поэтому
            правка текста, смена вида, добавленный файл или перевод в другой
            вариант снова поднимают уведомление.
          </p>
        </section>

        <!-- ─────────── Состояние проекта ─────────── -->
        <section v-if="active === 'real'">
          <p class="gd-lead">
            Что и как работает на самом деле. У каждого пункта — статус и строка
            «чем проверено»: без неё статус не поднимается выше «с ограничением».
          </p>

          <div class="gd-legend">
            <span v-for="st in STATUS_LIST" :key="st.key" class="gd-legend-item">
              <span class="gd-status" :class="'s-' + st.tone">{{ st.label }}</span>
              <span>{{ st.meaning }}</span>
            </span>
          </div>

          <template v-for="g in GROUPS" :key="g">
            <h3>{{ g }}</h3>
            <div v-for="c in byGroup(g)" :key="c.id" class="gd-cap">
              <div class="gd-cap-head">
                <h4>{{ c.title }}</h4>
                <span class="gd-status" :class="'s-' + STATUS[c.status].tone">{{ STATUS[c.status].label }}</span>
              </div>
              <div class="gd-cap-file"><code>{{ c.file }}</code></div>
              <p class="gd-cap-row"><b>как устроено</b> {{ c.how }}</p>
              <p class="gd-cap-row"><b>чем проверено</b> {{ c.verified }}</p>
              <p v-if="c.limits" class="gd-cap-row gd-cap-limit"><b>ограничение</b> {{ c.limits }}</p>
              <p v-if="c.todo" class="gd-cap-row gd-cap-todo"><b>чтобы стало полноценным</b> {{ c.todo }}</p>
            </div>
          </template>

          <h3>Чего в этом обзоре нет</h3>
          <p>
            Этот код не читался, поэтому утверждать о нём здесь нечего. Список
            ведётся явно, чтобы белые пятна были видны, а не подразумевались.
          </p>
          <div v-for="n in NOT_REVIEWED" :key="n.area" class="gd-gap">
            <div class="gd-gap-head">{{ n.area }}</div>
            <div class="gd-gap-files"><code>{{ n.files }}</code></div>
            <div v-if="n.note" class="gd-gap-note">{{ n.note }}</div>
          </div>

          <h3>Контекст стенда</h3>
          <ul class="gd-list">
            <li><b>Ветка</b> — <code>{{ CONTEXT.branch }}</code></li>
            <li>{{ CONTEXT.size }}</li>
            <li>{{ CONTEXT.mode }}</li>
            <li>{{ CONTEXT.realPipeline }}</li>
          </ul>

          <h3>Что дальше</h3>
          <ul class="gd-list">
            <li v-for="n in NEXT" :key="n">{{ n }}</li>
          </ul>

          <p class="gd-note">
            Этот раздел не написан руками в панели, а собирается из
            <code>src/docs/projectState.js</code> — того же файла, который служит
            документацией проекта. Поэтому текст на экране и документация
            не могут разойтись.
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PIPELINE_STAGES } from '@/utils/generatedContent'
import { NOTE_KINDS } from '@/utils/lessonNotes'
import { CAPABILITIES, CONTEXT, NEXT, NOT_REVIEWED, STATUS } from '@/docs/projectState'

defineEmits(['close'])

const SECTIONS = [
  { id: 'map', label: 'Обзор' },
  { id: 'docs', label: 'Курс из документов' },
  { id: 'pptx', label: 'Курс из презентации' },
  { id: 'plan', label: 'Программа и расписание' },
  { id: 'markup', label: 'Разметка материала' },
  { id: 'real', label: 'Состояние проекта' },
]
const active = ref('map')

const PIPELINES = [
  {
    id: 'docs', title: 'Курс из документов',
    what: 'Находит темы, которых не хватает в банке, и собирает по ним материал из загруженных документов и внешних источников.',
    input: 'файлы контент-банка', output: 'тезисы + тест + клинический сценарий',
  },
  {
    id: 'pptx', title: 'Курс из презентации',
    what: 'Разбирает настоящий .pptx и делает из слайдов адаптивный курс с тестом и доработкой при провале.',
    input: '.pptx, прикреплённый к лекции', output: 'слайды → тест → доработка',
  },
  {
    id: 'program', title: 'Программостроитель',
    what: 'Строит дерево «блок → тема → компетенция» и раскладывает темы по блокам и лекторам.',
    input: 'контент-банк', output: 'программа из блоков и лекций',
  },
  {
    id: 'schedule', title: 'Построение расписания',
    what: 'Раскладывает программу по календарю: лекторы, отпуска, шаблон недели, кабинеты, резервные дни.',
    input: 'программа', output: 'расписание учреждения',
  },
]

const FILE_KINDS = [
  { kind: 'Программа', cls: 'k-prog', rule: 'фгос · проф стандарт · учебный план · рабочая программа · силлабус',
    use: 'разбирается структурно: блоки, темы, часы' },
  { kind: 'Клинрек', cls: 'k-rec', rule: 'клинические рекомендации · клинрек · протокол лечения/диагностики · guideline',
    use: 'источник фактов для тезисов и вопросов' },
  { kind: 'Расписание', cls: 'k-sched', rule: 'расписание · график · calendar · schedule',
    use: 'даты, группы, аудитории' },
  { kind: 'Контент', cls: 'k-content', rule: 'всё остальное (значение по умолчанию)',
    use: 'режется на фрагменты и индексируется' },
]

const STAGE_DETAILS = {
  parse: {
    desc: 'Каждый выбранный файл читается и режется на фрагменты. Тип файла определяет, разбирать его структурно или просто индексировать.',
    log: 'по строке на файл — имя, тип и сколько фрагментов из него вышло',
  },
  index: {
    desc: 'Фрагменты превращаются в векторы, чтобы дальше искать похожие темы. Считается локально, наружу ничего не уходит.',
    log: 'всего фрагментов, число векторов и их размерность, сколько дублей отброшено по content-hash',
  },
  tree: {
    desc: 'Из программы строится дерево тем — по нему потом видно, какие темы вообще должны быть закрыты.',
    log: 'название программы, сколько в ней блоков и тем',
  },
  gaps: {
    desc: 'Каждая тема дерева сравнивается с тем, что уже есть в банке. Совпадение ниже порога 0.6 — тема считается пробелом.',
    log: 'по строке на найденный пробел с указанием, что совпадение ниже порога',
  },
  evidence: {
    desc: 'Под каждый пробел подбирается источник: клинические рекомендации, порядки оказания помощи. Источник фиксируется целиком, вместе с адресом.',
    log: 'поисковый запрос, выбранный источник и его URL',
  },
  generate: {
    desc: 'Собственно сборка: тезисы, вопросы теста и клинический сценарий. Каждый элемент привязывается к конкретному пассажу источника.',
    log: 'весь ответ модели целиком — его можно развернуть и прочитать',
  },
  gates: {
    desc: 'Автоматические проверки результата. Их делает код, а не модель.',
    log: 'по строке на проверку с числами: сколько элементов имеют источник, сколько чисел совпало дословно',
  },
}
const STAGES = PIPELINE_STAGES.map((s) => ({ ...s, ...STAGE_DETAILS[s.key] }))

const GATES = [
  { t: 'Источник существует', d: 'у каждого тезиса, вопроса и шага сценария есть ссылка на реальный пассаж' },
  { t: 'Числа совпадают с источником', d: 'дозировки, глубина, частота и проценты ищутся в тексте источника дословно' },
  { t: 'Дублей с банком нет', d: 'материал не повторяет то, что уже есть в системе' },
  { t: 'У каждого вопроса есть верный ответ', d: 'ровно один верный вариант, не ноль и не два' },
]

const PROGRAM_STEPS = [
  'Читает загруженные документы и контент-банк.',
  'Векторизует материалы и ищет повторяющиеся темы.',
  'Строит дерево тем: блок → тема → компетенция.',
  'Раскладывает темы по блокам и лекторам.',
]
const PROGRAM_RESULT = '93 лекции в 8 блоках'

const SCHEDULE_STEPS = [
  'Берёт блоки и лекции из программы.',
  'Сопоставляет лекторов, их отпуска и праздники.',
  'Раскладывает по шаблону недели учреждения.',
  'Разводит группы по кабинетам и добавляет резервные дни.',
]

const STATUS_LIST = Object.values(STATUS)
const GROUPS = [...new Set(CAPABILITIES.map((c) => c.group))]
const byGroup = (g) => CAPABILITIES.filter((c) => c.group === g)
</script>

<style scoped>
.gd-overlay{
  position:fixed; inset:0; z-index:4000; display:flex; align-items:center; justify-content:center;
  background:rgba(6,10,14,.62); backdrop-filter:blur(3px); padding:24px;
}
.gd-panel{
  width:min(980px,100%); max-height:100%; display:flex; flex-direction:column;
  background:var(--canvas); border:1px solid var(--line); border-radius:var(--r-lg);
  box-shadow:0 24px 64px rgba(0,0,0,.4); overflow:hidden;
}
.gd-head{
  display:flex; align-items:flex-start; justify-content:space-between; gap:16px;
  padding:20px 24px 16px; border-bottom:1px solid var(--line); background:var(--surface);
}
.gd-kicker{
  font-family:var(--mono); font-size:10.5px; letter-spacing:.12em; text-transform:uppercase;
  color:var(--ink-faint); margin-bottom:6px;
}
.gd-head h2{margin:0; font-family:var(--display); font-size:21px; font-weight:600; letter-spacing:-.01em; color:var(--ink);}
.gd-close{
  flex:0 0 auto; width:30px; height:30px; border-radius:8px; border:1px solid var(--line);
  background:var(--surface-2); color:var(--ink-soft); cursor:pointer; font-size:13px;
}
.gd-close:hover{color:var(--crit); border-color:var(--crit-line); background:var(--crit-soft);}

.gd-nav{
  display:flex; flex-wrap:wrap; gap:6px; padding:12px 24px;
  border-bottom:1px solid var(--line); background:var(--surface);
}
.gd-nav-item{
  padding:6px 12px; border-radius:999px; border:1px solid var(--line);
  background:var(--surface-2); color:var(--ink-soft); font-size:12.5px; font-weight:500; cursor:pointer;
}
.gd-nav-item:hover{color:var(--ink); border-color:var(--line-strong);}
.gd-nav-item.active{background:var(--accent-soft); border-color:var(--accent-line); color:var(--accent-ink);}

.gd-body{padding:22px 24px 28px; overflow-y:auto;}
.gd-body h3{
  margin:26px 0 8px; font-family:var(--display); font-size:16px; font-weight:600; color:var(--ink);
}
.gd-body h3:first-child{margin-top:0;}
.gd-body h4{margin:0 0 4px; font-size:14px; font-weight:600; color:var(--ink);}
.gd-body p{margin:0 0 12px; font-size:14px; line-height:1.65; color:var(--ink-soft); max-width:74ch;}
.gd-lead{font-size:15px !important; color:var(--ink) !important;}
.gd-note{
  padding:12px 14px; border-radius:var(--r-md); background:var(--surface-2);
  border:1px solid var(--line); font-size:13px !important;
}
.gd-body code{
  font-family:var(--mono); font-size:12px; background:var(--surface-2);
  border:1px solid var(--line); border-radius:5px; padding:1px 5px; color:var(--ink);
}

.gd-flow{display:grid; gap:12px;}
@media(min-width:700px){ .gd-flow{grid-template-columns:1fr 1fr;} }
.gd-flow-card{
  display:flex; gap:12px; padding:16px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line);
}
.gd-flow-num{
  flex:0 0 auto; width:26px; height:26px; border-radius:8px;
  display:flex; align-items:center; justify-content:center;
  background:var(--accent-soft); color:var(--accent-ink);
  font-family:var(--mono); font-size:12px; font-weight:700;
}
.gd-flow-card p{margin:0 0 8px; font-size:13px;}
.gd-io{display:flex; flex-direction:column; gap:3px; font-size:12px; color:var(--ink-faint);}
.gd-io b{
  font-family:var(--mono); font-size:10px; letter-spacing:.08em; text-transform:uppercase;
  color:var(--ink-faint); margin-right:6px;
}

.gd-stages{display:flex; flex-direction:column; gap:10px;}
.gd-stage{
  display:flex; gap:12px; padding:14px 16px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line);
}
.gd-stage-n{
  flex:0 0 auto; width:24px; height:24px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  background:var(--surface-2); border:1px solid var(--line-strong);
  font-family:var(--mono); font-size:11px; font-weight:700; color:var(--ink-soft);
}
.gd-stage p{margin:0 0 6px; font-size:13px;}
.gd-stage-log{font-size:12.5px; color:var(--ink-faint); line-height:1.5;}
.gd-stage-log b{
  font-family:var(--mono); font-size:10px; letter-spacing:.06em; text-transform:uppercase;
  color:var(--ink-faint); margin-right:5px;
}

.gd-tbl{overflow-x:auto; border:1px solid var(--line); border-radius:var(--r-md); background:var(--surface); margin-bottom:14px;}
.gd-tbl table{border-collapse:collapse; width:100%; min-width:520px; font-size:13px;}
.gd-tbl th, .gd-tbl td{text-align:left; padding:10px 14px; border-bottom:1px solid var(--line); vertical-align:top; color:var(--ink-soft);}
.gd-tbl th{
  font-family:var(--mono); font-size:10px; letter-spacing:.08em; text-transform:uppercase;
  color:var(--ink-faint); background:var(--surface-2); border-bottom:1px solid var(--line-strong);
}
.gd-tbl tbody tr:last-child td{border-bottom:none;}
.gd-chip{display:inline-block; padding:2px 9px; border-radius:999px; font-size:11.5px; font-weight:600;}
.gd-chip.k-prog{background:var(--accent-soft); color:var(--accent-ink);}
.gd-chip.k-rec{background:var(--ok-soft); color:var(--ok-ink);}
.gd-chip.k-sched{background:var(--warn-soft); color:var(--warn-ink);}
.gd-chip.k-content{background:var(--pending-soft); color:var(--ink-soft);}

.gd-list, .gd-ol{margin:0 0 14px; padding-left:20px; display:flex; flex-direction:column; gap:7px; max-width:74ch;}
.gd-list li, .gd-ol li{font-size:13.5px; line-height:1.6; color:var(--ink-soft);}
.gd-list li b, .gd-ol li b{color:var(--ink); font-weight:600;}
.gd-list li::marker, .gd-ol li::marker{color:var(--ink-faint);}
.gd-h-ok{color:var(--ok-ink) !important;}
.gd-h-warn{color:var(--warn-ink) !important;}
.gd-ok li::marker{color:var(--ok);}
.gd-warn li::marker{color:var(--warn);}

.gd-legend{display:flex; flex-direction:column; gap:8px; margin-bottom:18px;
  padding:14px 16px; border-radius:var(--r-md); background:var(--surface-2); border:1px solid var(--line);}
.gd-legend-item{display:flex; align-items:baseline; gap:10px; font-size:12.5px; color:var(--ink-soft); line-height:1.5;}
.gd-status{
  flex:0 0 auto; padding:2px 10px; border-radius:999px; font-size:11px; font-weight:700;
  white-space:nowrap; border:1px solid transparent;
}
.gd-status.s-ok{background:var(--ok-soft); border-color:var(--ok-line); color:var(--ok-ink);}
.gd-status.s-warn{background:var(--warn-soft); border-color:var(--warn-line); color:var(--warn-ink);}
.gd-status.s-pending{background:var(--pending-soft); border-color:var(--line-strong); color:var(--ink-soft);}

.gd-cap{
  padding:16px 18px; margin-bottom:12px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line);
}
.gd-cap-head{display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px;}
.gd-cap-head h4{margin:0;}
.gd-cap-row{margin:0 0 8px !important; font-size:13px !important; line-height:1.6;}
.gd-cap-row:last-child{margin-bottom:0 !important;}
.gd-cap-row b{
  display:block; font-family:var(--mono); font-size:9.5px; letter-spacing:.09em;
  text-transform:uppercase; color:var(--ink-faint); margin-bottom:2px; font-weight:600;
}
.gd-cap-limit{color:var(--warn-ink) !important;}
.gd-cap-limit b{color:var(--warn-ink);}
.gd-cap-todo{color:var(--accent-ink) !important;}
.gd-cap-todo b{color:var(--accent-ink);}

.gd-status.s-accent{background:var(--accent-soft); border-color:var(--accent-line); color:var(--accent-ink);}
.gd-cap-file{margin:-6px 0 10px; font-size:11px;}
.gd-cap-file code{font-size:11px; color:var(--ink-faint);}
.gd-gap{
  padding:12px 14px; margin-bottom:8px; border-radius:var(--r-md);
  background:var(--surface-2); border:1px dashed var(--line-strong);
}
.gd-gap-head{font-size:13.5px; font-weight:600; color:var(--ink); margin-bottom:3px;}
.gd-gap-files{font-size:11.5px; margin-bottom:6px;}
.gd-gap-files code{font-size:11px; color:var(--ink-faint); background:none; border:none; padding:0;}
.gd-gap-note{font-size:12.5px; line-height:1.55; color:var(--warn-ink);}

.gd-warnbox{
  padding:14px 16px; margin-bottom:14px; border-radius:var(--r-md);
  background:var(--warn-soft); border:1px solid var(--warn-line);
  font-size:13px; line-height:1.6; color:var(--ink);
}
.gd-warnbox b{color:var(--warn-ink);}

@media(max-width:640px){
  .gd-overlay{padding:0;}
  .gd-panel{border-radius:0; max-height:100%; height:100%;}
  .gd-head, .gd-nav, .gd-body{padding-left:16px; padding-right:16px;}
}
</style>
