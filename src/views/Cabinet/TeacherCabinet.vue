<template>
  <!-- ======== РАБОЧИЙ СТОЛ ======== -->
  <div v-if="page === 'desk'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Рабочий стол</h1>
        <p>Добро пожаловать{{ loginInfo.userName ? ', ' + loginInfo.userName : '' }}</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <div v-else class="widget-grid">
        <WidgetCard :title="unitsTitle" icon="students" sim-tip="curator-assignment">
          <div class="wg-count">{{ report.length }}</div>
          <div class="wg-sub">закреплено за вами (по роли {{ loginInfo.isReporter }})</div>
          <div v-for="u in report.slice(0, 3)" :key="u.unitId" class="wg-row">
            <span class="wgn">{{ u.name }}</span>
            <span class="wgd">{{ u.usersQuantity }} чел.</span>
          </div>
          <button class="wg-link" @click="$router.push('/cab/teacher/students')">Перейти к списку →</button>
        </WidgetCard>

        <WidgetCard title="Сигналы" icon="signals" :alert="signals.length > 0" sim-tip="mass-signal">
          <template v-if="signals.length">
            <div v-for="(s, i) in signals.slice(0, 2)" :key="i" class="wg-achieve" style="margin-bottom: 10px">
              <div class="wg-achieve-icon crit"><CabIcon name="alert" /></div>
              <div>
                <b>{{ s.courseName }}</b>
                <span>{{ s.unitName }} · успешность {{ s.success }}% — ниже порога {{ SIGNAL_THRESHOLD }}%</span>
              </div>
            </div>
            <button class="wg-link" @click="$router.push('/cab/teacher/students')">Все сигналы →</button>
          </template>
          <div v-else class="wg-empty">Отклонений нет</div>
        </WidgetCard>

        <WidgetCard title="Отчёты и статистика" icon="stats">
          <div class="wg-sub">Детальная статистика по группам, курсам и студентам</div>
          <div v-if="!isMobile" class="wg-row"><span class="wgn">Общие результаты</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push(reportsRoute)">открыть →</button>
          </div>
          <div v-else class="wg-row"><span class="wgn">Сводка по группам</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push('/cab/teacher/students')">открыть →</button>
          </div>
          <div class="wg-row"><span class="wgn">Обратная связь студентов</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push('/Feedback')">открыть →</button>
          </div>
        </WidgetCard>

        <WidgetCard title="Мои занятия" icon="sched" sim-tip="teacher-schedule">
          <template v-if="!scheduleBuilt">
            <div class="wg-empty">Куратор ещё не построил расписание</div>
            <button class="wg-link" @click="$router.push('/cab/teacher/sched')">Открыть расписание →</button>
          </template>
          <template v-else-if="myUpcoming.length">
            <div v-for="(r, i) in myUpcoming" :key="i" class="wg-row">
              <span class="wgn">{{ r.topic.length > 40 ? r.topic.slice(0, 40) + '…' : r.topic }}</span>
              <span class="wgd">{{ r.d }}<br>{{ r.w }}</span>
            </div>
            <button class="wg-link" @click="$router.push('/cab/teacher/lessons')">Материалы к занятиям →</button>
          </template>
          <template v-else>
            <div class="wg-empty">Впереди занятий нет</div>
            <button class="wg-link" @click="$router.push('/cab/teacher/sched')">Открыть расписание →</button>
          </template>
        </WidgetCard>

        <WidgetCard title="На проверке" icon="review" sim-tip="assessment-lifecycle">
          <div class="wg-count">{{ reviewItems.length }}</div>
          <div class="wg-sub">заданий ожидают вашей проверки</div>
          <button class="wg-link" @click="$router.push('/cab/teacher/review')">Перейти к проверке →</button>
        </WidgetCard>
      </div>
    </div>
  </div>

  <!-- ======== МОИ СТУДЕНТЫ / ГРУППЫ ======== -->
  <div v-if="page === 'students'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>{{ unitsTitle }} <SimFlag tip="curator-assignment" /></h1>
        <p>Сводка успеваемости по курсам · порог сигнала {{ SIGNAL_THRESHOLD }}%</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <div v-else-if="!report.length" class="wg-empty">Нет доступных групп — обратитесь к администратору за настройкой доступа</div>
      <div v-for="u in report" v-else :key="u.unitId" class="card" style="margin-bottom: 18px">
        <div class="stud-row" style="background: var(--bg); border-radius: var(--radius) var(--radius) 0 0">
          <div class="cab-avatar">{{ initials(u.name) }}</div>
          <div class="stud-name">{{ u.name }}
            <div class="sn-sub">{{ u.usersQuantity }} студентов</div>
          </div>
          <button v-if="!isMobile" class="hw-link" @click="$router.push(reportsRoute)">Подробный отчёт →</button>
        </div>
        <div v-for="c in u.courses" :key="c.course_id" class="track-row">
          <div class="track-topic">
            <div class="tt">{{ courseName(c.course_id) }}</div>
            <div class="ts">завершение {{ completion(u, c) }}% · успешность {{ success(c) }}%</div>
          </div>
          <span class="state-pill" :class="unitState(u, c).cls">{{ unitState(u, c).label }}</span>
          <span class="score-num">{{ success(c) }}</span>
        </div>
        <div v-if="!u.courses.length" class="track-row">
          <div class="track-topic"><div class="ts">По этой группе пока нет данных</div></div>
        </div>
      </div>
    </div>
  </div>

  <!-- ======== МОЁ РАСПИСАНИЕ ======== -->
  <div v-if="page === 'sched'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Моё расписание <SimFlag tip="teacher-schedule" /></h1>
        <p>
          Занятия, которые ведёте вы: лекции идут на весь поток, практика и семинары —
          по подгруппам, поэтому их больше, чем в расписании одного студента
        </p>
      </div>

      <!-- расписание строит куратор — до этого показывать нечего -->
      <div v-if="!scheduleBuilt" class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="sched" /></div>
          <div class="empty-state__title">Расписание ещё не построено</div>
          <div class="empty-state__text">
            Расписание учреждения собирает куратор образовательного процесса из программы:
            блоки и лекции, преподаватели с отпусками, шаблон недели и аудитории.
            Как только он его построит, здесь появятся ваши занятия.
          </div>
        </div>
      </div>

      <template v-else-if="myRows.length">
        <div class="widget-grid" style="margin-bottom: 18px">
          <WidgetCard title="Ближайшее занятие" icon="sched">
            <template v-if="myUpcoming.length">
              <div class="wg-sub" style="font-weight: 600; color: var(--ink)">{{ myUpcoming[0].topic }}</div>
              <div class="wg-row">
                <span class="wgn">
                  {{ MOD_LABEL[myUpcoming[0].mod] || myUpcoming[0].mod }} ·
                  {{ myUpcoming[0].group ? 'группа ' + myUpcoming[0].group : 'поток' }} ·
                  {{ myUpcoming[0].room }}
                </span>
                <span class="wgd">{{ myUpcoming[0].d }}<br>{{ myUpcoming[0].w }}</span>
              </div>
              <button class="wg-link" @click="openLesson(myUpcoming[0])">Материалы к занятию →</button>
            </template>
            <div v-else class="wg-empty">Впереди занятий нет</div>
          </WidgetCard>

          <WidgetCard title="Нагрузка в расписании" icon="stats">
            <div class="wg-count">{{ myRows.length }}</div>
            <div class="wg-sub">занятий закреплено за вами</div>
            <div class="wg-row">
              <span class="wgn">Лекции</span><span class="wgd">{{ myLectures }}</span>
            </div>
            <div class="wg-row">
              <span class="wgn">Практика и семинары</span><span class="wgd">{{ myPractice }}</span>
            </div>
          </WidgetCard>
        </div>

        <ScheduleCalendar :rows="myRows" perspective="teacher" />
      </template>

      <div v-else class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="sched" /></div>
          <div class="empty-state__title">В расписании нет ваших занятий</div>
          <div class="empty-state__text">
            Расписание построено, но за вами не закреплено ни одного занятия.
            Закрепление лектора за блоком делает куратор.
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ======== МАТЕРИАЛЫ ЗАНЯТИЙ ======== -->
  <div v-if="page === 'lessons'" class="page">
    <div class="page-inner">
      <!-- ---- конкретное занятие: пакет материалов ---- -->
      <template v-if="lesson">
        <button class="back-link" @click="$router.push('/cab/teacher/lessons')">
          ← Все занятия
        </button>
        <div class="page-head">
          <h1>{{ lesson.topic }} <SimFlag tip="lesson-package" /></h1>
          <p>
            {{ pack.form }} · {{ lesson.d }} ({{ lesson.w }}) ·
            {{ lesson.group ? 'группа ' + lesson.group : 'весь поток' }} · {{ lesson.room }}
            <template v-if="pack.focus"><br>Отработка темы лекции «{{ pack.focus }}»</template>
          </p>
        </div>

        <div v-if="pack.status === 'draft'" class="alert-card" style="margin-bottom: 18px">
          <CabIcon name="alert" class="alert-icon" />
          <div class="alert-body">
            <div class="at">Пакет собран автоматически и ждёт вашей проверки</div>
            <div class="ad">
              Тезисы и слайды извлечены из материалов темы. Пока вы их не подтвердили,
              ординаторы этот пакет не видят.
            </div>
          </div>
          <button class="btn primary" @click="approvePack(true)">Подтвердить</button>
          <button class="btn" @click="approvePack(false)">На доработку</button>
        </div>

        <div class="lesson-goal card card-pad">
          <div class="lg-label">Цель занятия</div>
          <div class="lg-text">{{ pack.goal }}</div>
          <div class="lg-origin">Источник: {{ pack.origin }}</div>
        </div>

        <!-- реальная презентация, прикреплённая куратором -->
        <div v-if="attachment" class="alert-card" style="margin-bottom: 18px" :class="{ ok: attachmentUsable }">
          <CabIcon :name="attachmentUsable ? 'review' : 'alert'" class="alert-icon" />
          <div class="alert-body">
            <div class="at">Куратор прикрепил презентацию «{{ attachment.fileName }}»</div>
            <div class="ad" v-if="attachmentUsable">
              Можно листать слайды прямо здесь или скачать исходный файл, чтобы вести
              занятие из PowerPoint.
            </div>
            <div class="ad" v-else>
              Файл был прикреплён в другой сессии браузера и сейчас недоступен — в демо без
              сервера презентация хранится только в памяти вкладки куратора. Попросите куратора
              открыть «Расписание» ещё раз в этой вкладке.
            </div>
          </div>
          <template v-if="attachmentUsable">
            <button class="btn primary" @click="openAttachedPresentation">
              Открыть в браузере
            </button>
            <button class="btn" @click="downloadAttachment">Скачать файл</button>
          </template>
        </div>

        <!-- презентация -->
        <div class="card slides-card">
          <div class="slides-head">
            <h3>Презентация <SimFlag tip="lesson-package" /></h3>
            <span class="slides-counter num">{{ slideIndex + 1 }} / {{ pack.slides.length }}</span>
          </div>
          <div class="slide">
            <div class="slide-kicker">{{ pack.form }} · {{ lesson.topic }}</div>
            <div class="slide-title">{{ currentSlide.t }}</div>
            <ul class="slide-list">
              <li v-for="(b, i) in currentSlide.b" :key="i">{{ b }}</li>
            </ul>
          </div>
          <div class="slide-note">
            <b>Заметка лектору</b>
            <span>{{ currentSlide.note }}</span>
          </div>
          <div class="slides-actions">
            <button class="btn" :disabled="slideIndex === 0" @click="slideIndex -= 1">← Назад</button>
            <button class="btn primary" :disabled="slideIndex === pack.slides.length - 1" @click="slideIndex += 1">
              Далее →
            </button>
            <div class="slide-dots">
              <button
                v-for="(s, i) in pack.slides"
                :key="i"
                class="slide-dot"
                :class="{ active: i === slideIndex }"
                :title="s.t"
                @click="slideIndex = i"
              ></button>
            </div>
          </div>
        </div>

        <!-- обязательные тезисы -->
        <div class="card" style="margin-top: 18px">
          <div class="doc-checklist-head" style="padding: 18px 20px 0">
            <h3>Обязательные тезисы</h3>
            <span class="wg-badge">{{ marks.length }} из {{ pack.theses.length }}</span>
          </div>
          <div class="wg-sub" style="padding: 6px 20px 4px">
            Что обязано прозвучать на занятии, независимо от того, кто его ведёт.
            Отметки — ваши, ординаторы их не видят.
          </div>
          <button
            v-for="(t, i) in pack.theses"
            :key="i"
            class="thesis-row"
            :class="{ done: marks.includes(i) }"
            @click="toggleThesis(i)"
          >
            <span class="thesis-box">{{ marks.includes(i) ? '✓' : '' }}</span>
            <span class="thesis-text">{{ t }}</span>
          </button>
        </div>

        <!-- материалы темы -->
        <div class="card" style="margin-top: 18px">
          <div class="doc-checklist-head" style="padding: 18px 20px 10px">
            <h3>Материалы и контроль по теме</h3>
          </div>
          <div v-for="(s, i) in pack.sources" :key="i" class="doc-row">
            <CabIcon :name="sourceIcon(s.kind)" class="fi" />
            <div class="doc-row-name">
              {{ s.title }}
              <div class="ts">{{ s.note }}</div>
            </div>
            <span class="state-pill" :class="s.kind === 'test' ? 'ok' : 'pending'">{{ SOURCE_LABEL[s.kind] }}</span>
          </div>
        </div>

        <!-- ---- задание студентам: текст + файлы, часть по вариантам ---- -->
        <div class="card" style="margin-top: 18px">
          <div class="doc-checklist-head" style="padding: 18px 20px 0">
            <h3>Задание студентам</h3>
            <span class="state-pill" :class="note.published ? 'ok' : 'pending'">
              {{ note.published ? 'опубликовано' : 'черновик' }}
            </span>
          </div>
          <div class="wg-sub" style="padding: 6px 20px 0">
            Текст и файлы к занятию. Общие файлы видит вся группа, файлы варианта —
            только студенты этого варианта.
          </div>

          <div class="note-body">
            <!-- вид записи: у «принести к паре» и «сделать после» разные сроки,
                 поэтому студент должен различать их с одного взгляда -->
            <div class="kind-picker">
              <button
                v-for="k in NOTE_KINDS"
                :key="k.key"
                class="kind-chip"
                :class="[`k-${k.key}`, { active: note.kind === k.key }]"
                @click="setKind(k.key)"
              >{{ k.label }}</button>
            </div>
            <div class="kind-hint">{{ activeKind.hint }}</div>

            <textarea
              v-model="noteText"
              class="note-text"
              rows="4"
              :placeholder="activeKind.placeholder"
              @blur="saveNoteText"
            ></textarea>

            <div
              class="upload-zone note-upload"
              :class="{ 'is-drag': noteDrag }"
              @dragover.prevent="noteDrag = true"
              @dragleave.prevent="noteDrag = false"
              @drop.prevent="onNoteDrop"
            >
              <CabIcon name="upload" />
              <p>Перетащите файлы сюда — или нажмите, чтобы выбрать</p>
              <button class="btn" @click="noteInput && noteInput.click()">Выбрать файлы</button>
              <input ref="noteInput" type="file" multiple style="display: none" @change="onNotePick" />
            </div>

            <!-- сколько вариантов раздатки на этом занятии -->
            <div class="var-bar">
              <span class="var-bar__label">Варианты</span>
              <div class="var-switch">
                <button
                  v-for="n in MAX_VARIANTS"
                  :key="n"
                  class="var-switch__item"
                  :class="{ active: note.variantCount === n }"
                  @click="setVariantCount(n)"
                >{{ n }}</button>
              </div>
              <button v-if="note.variantCount > 1" class="btn" @click="doAutoSplit">
                Разделить автоматически
              </button>
            </div>

            <!-- файлы -->
            <div v-if="note.files.length" class="note-files">
              <div v-for="f in note.files" :key="f.fileId" class="doc-row note-file">
                <CabIcon name="file" class="fi" />
                <div class="doc-row-name">
                  {{ f.name }}
                  <div class="ts">{{ formatSize(f.size) }}</div>
                </div>
                <select
                  class="fk"
                  :class="variantClass(f.variant)"
                  :value="f.variant"
                  @change="onFileVariant(f, $event)"
                >
                  <option :value="0">Для всех</option>
                  <option v-for="n in note.variantCount" :key="n" :value="n">Вариант {{ n }}</option>
                </select>
                <button class="fx" title="Убрать файл" @click="dropNoteFile(f)">×</button>
              </div>
            </div>
            <div v-else class="note-empty">
              Файлов пока нет — студенты увидят только текст задания.
            </div>

            <!-- раскладка группы по вариантам -->
            <template v-if="note.variantCount > 1">
              <div class="doc-checklist-head" style="padding: 4px 0 0">
                <h3>Кто в каком варианте</h3>
                <span class="wg-badge">{{ splitSummary }}</span>
              </div>
              <div class="var-students">
                <div v-for="s in students" :key="s.id" class="student-var">
                  <div class="cab-avatar">{{ initials(s.name) }}</div>
                  <div class="stud-name">{{ s.name }}</div>
                  <div class="var-switch">
                    <button
                      v-for="n in note.variantCount"
                      :key="n"
                      class="var-switch__item"
                      :class="{ active: variantOf(s.id) === n }"
                      @click="assignVariant(s.id, n)"
                    >{{ n }}</button>
                  </div>
                </div>
              </div>
            </template>

            <div class="note-actions">
              <button class="btn primary" :disabled="!noteReady" @click="togglePublish">
                {{ note.published ? 'Скрыть от студентов' : 'Опубликовать студентам' }}
              </button>
              <span class="wg-sub" style="margin: 0">{{ publishHint }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- ---- список занятий ---- -->
      <template v-else>
        <div class="page-head">
          <h1>Материалы занятий <SimFlag tip="lesson-package" /></h1>
          <p>
            Пакет к каждому занятию: цель, обязательные тезисы и презентация, собранная
            из контент-банка. Открывается перед парой — по нему и ведётся занятие.
          </p>
        </div>

        <div v-if="!scheduleBuilt" class="card">
          <div class="empty-state">
            <div class="empty-state__icon"><CabIcon name="slides" /></div>
            <div class="empty-state__title">Занятий пока нет</div>
            <div class="empty-state__text">
              Материалы привязаны к занятиям расписания. Как только куратор построит
              расписание, здесь появятся пакеты к вашим парам.
            </div>
          </div>
        </div>

        <template v-else-if="myRows.length">
          <div class="widget-grid" style="margin-bottom: 18px">
            <WidgetCard v-if="nextLesson" title="Ближайшее занятие" icon="slides" hero>
              <div class="hero-title">{{ nextLesson.topic }}</div>
              <div class="hero-meta">
                {{ nextLesson.d }} ({{ nextLesson.w }}) ·
                {{ MOD_LABEL[nextLesson.mod] || nextLesson.mod }} ·
                {{ nextLesson.group ? 'группа ' + nextLesson.group : 'поток' }} · {{ nextLesson.room }}
              </div>
              <div class="hero-actions">
                <button class="btn hero-btn" @click="openLesson(nextLesson)">Открыть материалы</button>
                <span class="wg-sub" style="margin: 0; color: #DCEFF4">{{ nextLessonSummary }}</span>
              </div>
            </WidgetCard>

            <WidgetCard title="Готовность материалов" icon="review">
              <div class="wg-count">{{ readyCount }}</div>
              <div class="wg-sub">подтверждённых пакетов из {{ contentRows.length }} занятий с материалами</div>
              <div class="wg-row">
                <span class="wgn">Черновики на проверке</span><span class="wgd">{{ draftCount }}</span>
              </div>
              <div class="wg-row">
                <span class="wgn">Практические протоколы</span><span class="wgd">{{ practiceCount }}</span>
              </div>
            </WidgetCard>
          </div>

          <div class="card">
            <div v-for="(r, i) in myRows" :key="i" class="lesson-row" :class="{ past: isPast(r) }">
              <div class="lesson-date">
                <span class="num">{{ r.d.slice(0, 5) }}</span>
                <span class="lesson-week">{{ r.w }}</span>
              </div>
              <span class="mod-tag" :class="modTagClass(r.mod)">{{ MOD_LABEL[r.mod] || r.mod }}</span>
              <div class="lesson-main">
                <div class="lesson-topic">
                  {{ r.topic }}
                  <span v-if="lessonFocus(r)" class="lesson-focus">по теме «{{ lessonFocus(r) }}»</span>
                </div>
                <div class="ts">
                  {{ r.group ? 'группа ' + r.group : 'весь поток' }}<template v-if="r.room && r.room !== '—'"> · {{ r.room }}</template>
                </div>
              </div>
              <span class="state-pill" :class="packageState(r).cls">{{ packageState(r).label }}</span>
              <button
                v-if="packageState(r).key !== 'none'"
                class="hw-link"
                @click="openLesson(r)"
              >Материалы →</button>
            </div>
          </div>
        </template>

        <div v-else class="card">
          <div class="empty-state">
            <div class="empty-state__icon"><CabIcon name="slides" /></div>
            <div class="empty-state__title">За вами не закреплено занятий</div>
            <div class="empty-state__text">Закрепление лектора за блоком делает куратор.</div>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- ======== ПРАКТИЧЕСКИЙ ТРЕК ======== -->
  <div v-if="page === 'practice'" class="page">
    <div class="page-inner">
      <!-- ---- отработка по конкретной рубрике ---- -->
      <template v-if="rubric">
        <button class="back-link" @click="$router.push('/cab/teacher/practice')">
          ← Все манипуляции
        </button>
        <div class="page-head">
          <h1>{{ rubric.name }} <SimFlag tip="practice-track" /></h1>
          <p>
            {{ rubric.description }}<br>
            Норматив {{ fmtTime(rubric.timeLimit) }} · попыток на ординатора: {{ rubric.maxAttempts }} ·
            обязательных пунктов: {{ requiredCount }} из {{ rubric.checklist.length }}
          </p>
        </div>

        <div class="card card-pad" style="margin-bottom: 18px">
          <div class="doc-checklist-head" style="padding: 0 0 10px">
            <h3>Кто отрабатывает</h3>
            <span class="wg-badge">осталось {{ plural(attemptsLeftFor, ['попытка', 'попытки', 'попыток']) }}</span>
          </div>
          <div class="practice-students">
            <button
              v-for="st in PRACTICE_STUDENTS"
              :key="st.id"
              class="practice-student"
              :class="{ active: st.id === studentId }"
              @click="selectStudent(st.id)"
            >
              <span class="ps-name">{{ st.name }}</span>
              <span class="ts">{{ st.group }}</span>
            </button>
          </div>
        </div>

        <!-- чек-лист протокола -->
        <div class="card">
          <div class="doc-checklist-head" style="padding: 18px 20px 0">
            <h3>Протокол</h3>
            <span class="wg-badge">{{ doneMarks.length }} из {{ rubric.checklist.length }}</span>
          </div>
          <div class="wg-sub" style="padding: 6px 20px 4px">
            Обязательные пункты дают зачёт, остальные — только балл.
            Балл и номер попытки считает система, вручную их не выставить.
          </div>
          <button
            v-for="(item, i) in rubric.checklist"
            :key="i"
            class="thesis-row"
            :class="{ done: doneMarks.includes(i) }"
            :disabled="attemptsLeftFor === 0"
            @click="toggleMark(i)"
          >
            <span class="thesis-box">{{ doneMarks.includes(i) ? '✓' : '' }}</span>
            <span class="thesis-text">
              {{ item.text }}
              <span v-if="item.required" class="req-tag">обязательный</span>
            </span>
          </button>
        </div>

        <div class="card card-pad" style="margin-top: 18px">
          <div class="practice-form">
            <label class="pf-field">
              <span class="pf-label">Время выполнения</span>
              <input v-model.number="durationMin" class="pf-input num" type="number" min="1" max="120">
              <span class="ts">минут, норматив {{ fmtTime(rubric.timeLimit) }}</span>
            </label>
            <label class="pf-field pf-grow">
              <span class="pf-label">Комментарий супервизора</span>
              <input v-model="comment" class="pf-input" type="text" placeholder="Необязательно">
            </label>
          </div>

          <div class="practice-result" :class="preview.isPassed ? 'ok' : 'crit'">
            <div>
              <b class="num">{{ preview.score }}</b> баллов ·
              {{ preview.isPassed ? 'протокол соблюдён' : 'зачёт не проходит' }}
              <span v-if="preview.overtime"> · норматив превышен, балл снижен на 20%</span>
            </div>
            <div v-if="preview.missedRequired.length" class="ts">
              Не отмечено обязательное: {{ preview.missedRequired.map((m) => m.text).join('; ') }}
            </div>
          </div>

          <div class="slides-actions" style="padding: 0">
            <button
              class="btn primary"
              :disabled="attemptsLeftFor === 0 || !doneMarks.length"
              @click="saveSession"
            >Записать отработку</button>
            <button class="btn" :disabled="!doneMarks.length" @click="doneMarks = []">Сбросить отметки</button>
          </div>
          <div v-if="attemptsLeftFor === 0" class="wg-sub" style="margin-top: 10px">
            Попытки по этой манипуляции исчерпаны — пересдача назначается куратором.
          </div>
        </div>

        <!-- журнал отработок -->
        <div class="card" style="margin-top: 18px">
          <div class="doc-checklist-head" style="padding: 18px 20px 10px">
            <h3>Отработки по манипуляции</h3>
          </div>
          <div v-if="rubricSessions.length">
            <div v-for="s in rubricSessions" :key="s.id" class="doc-row">
              <div class="doc-row-name">
                {{ studentName(s.userId) }}
                <div class="ts">
                  попытка {{ s.attempt }} · {{ s.performedAt }} · {{ fmtTime(s.duration) }}
                  <template v-if="s.comment"> · {{ s.comment }}</template>
                </div>
              </div>
              <span class="num" style="margin-right: 12px">{{ s.score }}</span>
              <span class="state-pill" :class="s.isPassed ? 'ok' : 'crit'">
                {{ s.isPassed ? 'зачтено' : 'не зачтено' }}
              </span>
            </div>
          </div>
          <div v-else class="wg-empty" style="padding: 0 20px 18px">Отработок ещё не было</div>
        </div>
      </template>

      <!-- ---- список манипуляций ---- -->
      <template v-else>
        <div class="page-head">
          <h1>Практика <SimFlag tip="practice-track" /></h1>
          <p>
            Манипуляции, которые ординатор обязан выполнить под наблюдением: чек-лист
            протокола, норматив времени и попытки. Тест проверяет знание, практический
            трек — руки.
          </p>
        </div>

        <div class="widget-grid" style="margin-bottom: 18px">
          <WidgetCard title="Закрыто манипуляций" icon="review">
            <div class="wg-count">{{ passedTotal }}</div>
            <div class="wg-sub">зачётов из {{ RUBRICS.length * PRACTICE_STUDENTS.length }} возможных по группе</div>
            <div class="wg-row">
              <span class="wgn">Отработок проведено</span><span class="wgd">{{ allSessions.length }}</span>
            </div>
          </WidgetCard>

          <WidgetCard title="Требуют пересдачи" icon="alert" :alert="failing.length > 0">
            <template v-if="failing.length">
              <div v-for="(f, i) in failing.slice(0, 3)" :key="i" class="wg-row">
                <span class="wgn">{{ studentName(f.userId) }}</span>
                <span class="wgd">{{ f.rubricName.split(':')[0] }}</span>
              </div>
            </template>
            <div v-else class="wg-empty">Незакрытых протоколов нет</div>
          </WidgetCard>
        </div>

        <div class="card">
          <div v-for="r in RUBRICS" :key="r.id" class="lesson-row">
            <div class="lesson-main">
              <div class="lesson-topic">{{ r.name }}</div>
              <div class="ts">
                {{ r.topic }} · норматив {{ fmtTime(r.timeLimit) }} ·
                {{ r.checklist.filter((c) => c.required).length }} обязательных пунктов
              </div>
            </div>
            <span class="wgd" style="margin-right: 14px">
              {{ summary(r.id).passed }} / {{ PRACTICE_STUDENTS.length }}
            </span>
            <span class="state-pill" :class="rubricState(r.id).cls">{{ rubricState(r.id).label }}</span>
            <button class="hw-link" @click="openRubric(r.id)">Отработка →</button>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- ======== НА ПРОВЕРКЕ ======== -->
  <div v-if="page === 'review'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>На проверке <SimFlag tip="review-decision" /></h1>
        <p>Задания, сгенерированные LLM или импортированные из материалов, ждут валидации преподавателя</p>
      </div>
      <div v-if="reviewItems.length" class="card">
        <div v-for="(r, i) in reviewItems" :key="i" class="review-item" :class="{ done: r.done }">
          <div class="review-top">
            <span class="review-tag">{{ r.tag }}</span>
            <span v-if="r.done" class="done-badge">{{ r.approved ? '✓ одобрено' : '✕ отклонено' }}</span>
          </div>
          <div class="review-text">{{ r.text }}</div>
          <div class="review-actions">
            <button class="btn approve" @click="reviewAction(r, true)">Одобрить</button>
            <button class="btn reject" @click="reviewAction(r, false)">Отклонить</button>
          </div>
        </div>
      </div>
      <div v-else class="card card-pad">
        <div class="wg-sub" style="margin-bottom: 4px; font-weight: 500; color: var(--ink)">Очередь пуста</div>
        <div class="wg-sub">
          Задания появятся здесь, когда куратор образовательного процесса запустит генерацию
          курса из загруженных документов: каждое сгенерированное задание проходит цикл
          «сгенерировано → на проверке → одобрено/отклонено → активно в банке». <SimFlag tip="assessment-lifecycle" />
        </div>
      </div>
    </div>
  </div>

  <PresentationViewer
    v-if="viewingPresentation"
    :file-name="viewingPresentation.fileName"
    :slides-promise="viewingPresentation.promise"
    @close="viewingPresentation = null"
  />
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, inject, onMounted, ref, watch } from 'vue'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import statistics from '@/Services/statistics'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import {
  MOD_LABEL, DEMO_TODAY, isScheduleBuilt, lessonStudents, modTagClass, parseRowDate, teacherRows,
  upcomingRows,
} from '@/utils/cabinetSchedule'
import {
  DEFAULT_KIND, MAX_VARIANTS, NOTE_KINDS, addNoteFiles, autoSplit, formatSize, lessonNote,
  noteHasContent, noteKind, removeNoteFile, saveLessonNote, setFileVariant, setStudentVariant,
  studentVariant, variantCounts,
} from '@/utils/lessonNotes'
import {
  findLesson, getThesisMarks, lessonFocus, lessonId, lessonPackage, packageState, plural,
  toggleThesisMark,
} from '@/utils/lessonMaterials'
import practiceService from '@/Services/practice'
import PresentationViewer from '@/components/Cabinet/PresentationViewer.vue'
import {
  attachedPresentation, downloadFileBlob, getParsedSlides, hasFileBlob, registerFileBlob,
  stableFileId,
} from '@/utils/presentationStore'
import {
  PRACTICE_STUDENTS, RUBRICS, evaluate, findRubric, findStudent, fmtTime,
  progress as practiceProgress, rubricSummary, sessions as practiceSessions,
} from '@/utils/practiceTrack'
import { decideReview, packageById, reviewQueue } from '@/utils/generatedContent'

const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()
const isMobile = computed(() => globalStore.isMobile)
const route = useRoute()
// Страница кабинета приходит из маршрута /cab/<роль>/<страница>.
const page = computed(() => route.params.page || 'desk')



const SIGNAL_THRESHOLD = 70

/* ---------- Моё расписание: занятия, закреплённые за преподавателем ---------- */
const scheduleBuilt = ref(false)
const myRows = computed(() => teacherRows())
const myUpcoming = computed(() => upcomingRows(myRows.value, 3))
const myLectures = computed(() => myRows.value.filter((r) => String(r.mod).startsWith('Л')).length)
const myPractice = computed(() => myRows.value.filter((r) => r.mod === 'ПР').length)

/* ---------- Материалы занятий: пакет к каждой паре ---------- */
const router = useRouter()
// /cab/teacher/lessons/<id занятия> — второй сегмент адреса
const lesson = computed(() => (route.params.sub ? findLesson(myRows.value, route.params.sub) : null))
const pack = computed(() => (lesson.value ? lessonPackage(lesson.value) : null))

// Реальная презентация, прикреплённая куратором в «Расписании» — если она
// есть и файл ещё в памяти вкладки (не пережила бы перезагрузку страницы,
// в демо без сервера для файлов), открывается вместо/поверх макета слайдов.
const attachment = computed(() => (lesson.value ? attachedPresentation(lessonId(lesson.value)) : null))
const attachmentUsable = computed(() => attachment.value && hasFileBlob(attachment.value.fileId))
const viewingPresentation = ref(null)
const openAttachedPresentation = () => {
  if (!attachmentUsable.value) return
  viewingPresentation.value = {
    fileName: attachment.value.fileName,
    promise: getParsedSlides(attachment.value.fileId),
  }
}
// Разобранные слайды удобны, чтобы быстро глянуть содержание, но вести занятие
// преподаватель может привычнее из PowerPoint — поэтому исходный файл тоже отдаём.
const downloadAttachment = () => {
  if (!attachmentUsable.value) return
  downloadFileBlob(attachment.value.fileId, attachment.value.fileName)
}
const slideIndex = ref(0)
const marks = ref([])

const SOURCE_LABEL = { video: 'видео', doc: 'документ', protocol: 'протокол', test: 'контроль' }
const sourceIcon = (kind) => ({ video: 'courses', doc: 'file', protocol: 'review', test: 'hw' }[kind] || 'file')

// занятия с содержанием: резерв и оргсобрание материалов не имеют
const contentRows = computed(() => myRows.value.filter((r) => packageState(r).key !== 'none'))
const readyCount = computed(() => contentRows.value.filter((r) => packageState(r).key === 'ready').length)
const draftCount = computed(() => contentRows.value.filter((r) => packageState(r).key === 'draft').length)
const practiceCount = computed(() => contentRows.value.filter((r) => r.mod === 'ПР').length)
const nextLesson = computed(() => upcomingRows(contentRows.value, 1)[0] || null)
const nextLessonSummary = computed(() => {
  const p = nextLesson.value && lessonPackage(nextLesson.value)
  if (!p) return ''
  return `${plural(p.slides.length, ['слайд', 'слайда', 'слайдов'])} · ${plural(p.theses.length, ['обязательный тезис', 'обязательных тезиса', 'обязательных тезисов'])}`
})

const todayTs = parseRowDate(DEMO_TODAY).getTime()
const isPast = (r) => parseRowDate(r.d).getTime() < todayTs

const openLesson = (row) => {
  router.push(`/cab/teacher/lessons/${lessonId(row)}`)
}
const toggleThesis = (i) => {
  marks.value = toggleThesisMark(lessonId(lesson.value), i)
}
const approvePack = (approved) => {
  toast(approved
    ? 'Пакет подтверждён — материалы доступны ординаторам'
    : 'Пакет отправлен на доработку в контент-банк')
}

/* ---------- Задание студентам: вид, текст, файлы, варианты раздатки ---------- */
// Заметка живёт в localStorage, поэтому держим её копию в ref и обновляем
// после каждой записи — иначе шаблон не узнает об изменении.
const EMPTY_NOTE = {
  kind: DEFAULT_KIND, text: '', files: [], variantCount: 1, assign: {}, published: false,
}
const note = ref({ ...EMPTY_NOTE })
const noteText = ref('')
const noteInput = ref(null)
const noteDrag = ref(false)

const refreshNote = () => {
  note.value = lesson.value ? lessonNote(lessonId(lesson.value)) : { ...EMPTY_NOTE }
}
// Вид записи задаёт и подсказку под кнопками, и placeholder поля ввода —
// «принести к паре» и «сделать после пары» подсказывают разное.
const activeKind = computed(() => noteKind(note.value.kind))
const setKind = (key) => applyNote({ kind: key })
const applyNote = (patch) => {
  if (!lesson.value) return
  note.value = saveLessonNote(lessonId(lesson.value), patch)
}

// Кто присутствует: на практике — своя подгруппа, на лекции — весь поток.
const students = computed(() => lessonStudents(lesson.value))

const saveNoteText = () => {
  if (noteText.value !== note.value.text) applyNote({ text: noteText.value })
}

const onNoteFiles = (list) => {
  if (!lesson.value || !list.length) return
  const id = lessonId(lesson.value)
  const items = []
  for (const f of list) {
    const fileId = stableFileId({ path: `note/${id}/${f.name}`, size: f.size })
    // Файл кладём в память вкладки — из localStorage его не отдать на скачивание.
    registerFileBlob(fileId, f)
    // Новый файл по умолчанию общий: раздать его варианту — осознанное действие.
    items.push({ fileId, name: f.name, size: f.size || 0, variant: 0 })
  }
  note.value = addNoteFiles(id, items)
  toast(`Добавлено файлов: ${items.length}`)
}
const onNotePick = (e) => {
  onNoteFiles([...e.target.files])
  e.target.value = ''
}
const onNoteDrop = (e) => {
  noteDrag.value = false
  onNoteFiles([...(e.dataTransfer?.files || [])])
}
const dropNoteFile = (f) => {
  note.value = removeNoteFile(lessonId(lesson.value), f.fileId)
}
const onFileVariant = (f, e) => {
  note.value = setFileVariant(lessonId(lesson.value), f.fileId, Number(e.target.value))
}
const variantClass = (v) => (v === 0 ? 'k-content' : `k-var${((v - 1) % 4) + 1}`)

const setVariantCount = (n) => {
  applyNote({ variantCount: n })
  if (n === 1) return
  // При появлении вариантов сразу раскладываем группу: пустая раскладка
  // означала бы, что все в первом варианте — это не то, чего ждёт преподаватель.
  if (!Object.keys(note.value.assign).length) doAutoSplit()
}
const doAutoSplit = () => {
  note.value = autoSplit(lessonId(lesson.value), lesson.value)
  toast('Группа разделена по вариантам')
}
const variantOf = (studentId) => studentVariant(lessonId(lesson.value), studentId)
const assignVariant = (studentId, n) => {
  note.value = setStudentVariant(lessonId(lesson.value), studentId, n)
}
const splitSummary = computed(() => {
  if (!lesson.value) return ''
  const counts = variantCounts(lessonId(lesson.value), lesson.value)
  return Object.entries(counts).map(([v, c]) => `${v}-й: ${c}`).join(' · ')
})

const noteReady = computed(() => noteHasContent({ ...note.value, text: noteText.value }))
const togglePublish = () => {
  saveNoteText()
  applyNote({ published: !note.value.published })
  toast(note.value.published
    ? 'Опубликовано — студенты видят задание в разделе «Задания и материалы»'
    : 'Задание скрыто от студентов')
}
const publishHint = computed(() => {
  if (!noteReady.value) return 'Добавьте текст или файлы, чтобы опубликовать'
  if (!note.value.published) return 'Пока не опубликовано — студенты задание не видят'
  const common = note.value.files.filter((f) => f.variant === 0).length
  const byVariant = note.value.files.length - common
  if (note.value.variantCount < 2) return `Видна всей группе · файлов: ${note.value.files.length}`
  return `Общих файлов: ${common} · по вариантам: ${byVariant}`
})

// при переходе к другому занятию: слайды с начала, отметки и заметка — этого занятия
watch(lesson, (l) => {
  slideIndex.value = 0
  marks.value = l ? getThesisMarks(lessonId(l)) : []
  refreshNote()
  noteText.value = note.value.text
}, { immediate: true })

const currentSlide = computed(() => pack.value?.slides[slideIndex.value] || { t: '', b: [], note: '' })

const loading = ref(true)
const isDivision = computed(() => loginInfo.isReporter === 'division-reporter')
const unitsTitle = computed(() => (isDivision.value ? 'Мои подразделения' : 'Мои группы'))
const reportsRoute = computed(() => (isDivision.value ? '/ReporterResults' : '/GroupsResults'))

const courseNames = ref({}) // course_id -> name
const report = ref([]) // {unitId, name, usersQuantity, courses:[{course_id,...}]}

const load = async () => {
  loading.value = true
  try {
    const resp = isDivision.value
      ? await statistics.getDivisionsStats()
      : await statistics.getGroupsStats()
    const raw = resp.data.data || {}
    const unitList = Object.values((isDivision.value ? raw.divisions : raw.groups) || {})
    const names = {}
    Object.values(raw.courses || {}).forEach((c) => {
      names[c.id != null ? c.id : c.course_id] = c.name
    })
    courseNames.value = names
    const rawReport = (isDivision.value ? raw.divisions_report : raw.groups_report) || []
    report.value = rawReport.map((r) => {
      const unitId = isDivision.value ? r.division_id : r.group_id
      return {
        unitId,
        name: unitList.find((u) => u.id == unitId)?.name || `#${unitId}`,
        usersQuantity: (isDivision.value ? r.division_users_quantity : r.group_users_quantity) || 0,
        courses: Object.values(r.courses || {}),
      }
    })
  } catch {
    report.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  load()
  scheduleBuilt.value = isScheduleBuilt()
})

const courseName = (id) => courseNames.value[id] || `Курс №${id}`

const completion = (u, c) => {
  const denom = (c.course_tests_quantity || 0) * (u.usersQuantity || 0)
  if (!denom) return 0
  return (((c.completed_tests_users_quantity || 0) / denom) * 100).toFixed(0)
}
const success = (c) => {
  const total = (c.right_answers || 0) + (c.wrong_answers || 0)
  if (!total) return 0
  return (((c.right_answers || 0) / total) * 100).toFixed(0)
}
const hasAttempts = (c) => (c.right_answers || 0) + (c.wrong_answers || 0) > 0

const unitState = (u, c) => {
  if (!hasAttempts(c)) return { cls: 'pending', label: 'нет данных' }
  const s = Number(success(c))
  if (s >= SIGNAL_THRESHOLD) return { cls: 'ok', label: 'без отклонений' }
  if (s >= 50) return { cls: 'warn', label: 'требует внимания' }
  return { cls: 'crit', label: 'ниже порога' }
}

const signals = computed(() => {
  const out = []
  for (const u of report.value) {
    for (const c of u.courses) {
      if (!hasAttempts(c)) continue
      const s = Number(success(c))
      if (s < SIGNAL_THRESHOLD) {
        out.push({ unitName: u.name, courseName: courseName(c.course_id), success: s })
      }
    }
  }
  return out.sort((a, b) => a.success - b.success)
})

const initials = (name) => {
  const parts = String(name || '').trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '·'
}

// Очередь валидации заданий: наполняется куратором на этапе генерации курса
// (assessment-item lifecycle, utils/generatedContent.js). Перечитываем при
// каждом решении — источник истины localStorage, а не локальное состояние.
const reviewItems = ref(reviewQueue())
const toast = inject('cabToast', () => {})
const reviewAction = (item, approved) => {
  decideReview(item.id, approved)
  reviewItems.value = reviewQueue()
  const pkg = packageById(item.packageId)
  toast(approved
    ? `«${pkg?.topic || 'Задание'}» одобрено и доступно студенту`
    : `«${pkg?.topic || 'Задание'}» отправлено на доработку`)
}

/* ---------- Практический трек: манипуляции под наблюдением ---------- */

// /cab/teacher/practice/<id рубрики>
const rubric = computed(() => (page.value === 'practice' && route.params.sub ? findRubric(route.params.sub) : null))
const studentId = ref(PRACTICE_STUDENTS[0].id)
const doneMarks = ref([])
const durationMin = ref(20)
const comment = ref('')
// журнал перечитывается после каждой записи: отметки лежат в хранилище,
// а не в состоянии компонента
const allSessions = ref(practiceSessions())
const reloadSessions = () => { allSessions.value = practiceSessions() }

const rubricSessions = computed(() => (rubric.value
  ? allSessions.value.filter((s) => String(s.rubricId) === String(rubric.value.id))
  : []))
const requiredCount = computed(() => (rubric.value ? rubric.value.checklist.filter((c) => c.required).length : 0))
const attemptsLeftFor = computed(() => {
  if (!rubric.value) return 0
  const used = allSessions.value.filter(
    (s) => String(s.rubricId) === String(rubric.value.id) && String(s.userId) === String(studentId.value),
  ).length
  return Math.max(0, rubric.value.maxAttempts - used)
})
const preview = computed(() => (rubric.value
  ? evaluate(rubric.value, doneMarks.value, durationMin.value * 60)
  : { score: 0, isPassed: false, overtime: false, missedRequired: [] }))

const studentName = (id) => (findStudent(id) || {}).name || `#${id}`
const summary = (id) => rubricSummary(id, allSessions.value)
const rubricState = (id) => {
  const s = summary(id)
  if (s.passed === PRACTICE_STUDENTS.length) return { cls: 'ok', label: 'закрыта группой' }
  if (s.attempted === 0) return { cls: 'pending', label: 'не начата' }
  return { cls: 'warn', label: 'в работе' }
}
const trackProgress = computed(() => practiceProgress(allSessions.value))
const passedTotal = computed(() => trackProgress.value.filter((p) => p.isPassed).length)
const failing = computed(() => trackProgress.value.filter((p) => !p.isPassed))

const openRubric = (id) => router.push(`/cab/teacher/practice/${id}`)
const selectStudent = (id) => {
  studentId.value = id
  doneMarks.value = []
}
const toggleMark = (i) => {
  doneMarks.value = doneMarks.value.includes(i)
    ? doneMarks.value.filter((x) => x !== i)
    : [...doneMarks.value, i]
}
const saveSession = async () => {
  const res = await practiceService.recordSession({
    rubricId: rubric.value.id,
    userId: studentId.value,
    done: [...doneMarks.value].sort((a, b) => a - b),
    duration: durationMin.value * 60,
    comment: comment.value,
    performedAt: DEMO_TODAY.split('.').reverse().join('-'),
  })
  if (!res || !res.data || !res.data.data) {
    toast('Попытки по этой манипуляции исчерпаны')
    return
  }
  const verdict = preview.value.isPassed ? 'зачтено' : 'не зачтено'
  toast(`Отработка записана: ${preview.value.score} баллов, ${verdict}`)
  doneMarks.value = []
  comment.value = ''
  reloadSessions()
}
</script>
