<template>
  <!-- ======== РАБОЧИЙ СТОЛ ======== -->
  <div v-if="page === 'desk'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Рабочий стол</h1>
        <p>Куратор образовательного процесса</p>
      </div>
      <div class="widget-grid">
        <WidgetCard title="Сигналы" icon="signals" :alert="signals.length > 0" sim-tip="mass-signal">
          <template v-if="signals.length">
            <div class="wg-sub" style="color: var(--crit-ink)">
              «{{ signals[0].courseName }}» · {{ signals[0].unitName }} — успешность {{ signals[0].success }}% (ниже порога)
            </div>
            <button class="wg-link" style="color: var(--crit-ink)" @click="$router.push('/cab/curator/signals')">Перейти к сигналам →</button>
          </template>
          <template v-else>
            <div class="wg-empty">Массовых отклонений нет</div>
            <button class="wg-link" @click="$router.push('/cab/curator/signals')">Перейти к сигналам →</button>
          </template>
        </WidgetCard>

        <WidgetCard title="Контент-банк" icon="courses" sim-tip="content-upload">
          <div class="wg-count">{{ files.length }}</div>
          <div class="wg-sub">документов в контент-банке</div>
          <button class="wg-link" @click="$router.push('/cab/curator/content')">Перейти к банку →</button>
        </WidgetCard>

        <WidgetCard title="Программа" icon="program">
          <div class="wg-sub">{{ programStatus || 'Не сформирована' }}</div>
          <button class="wg-link" @click="$router.push('/cab/curator/program')">Перейти к программе →</button>
        </WidgetCard>

        <WidgetCard title="Расписание" icon="sched" sim-tip="schedule-algo">
          <template v-if="scheduleReady">
            <div v-for="(r, i) in upcoming" :key="i" class="wg-row">
              <span class="wgn">{{ r.topic.length > 42 ? r.topic.slice(0, 42) + '…' : r.topic }}</span>
              <span class="wgd">{{ r.d }}<br>{{ r.w }}</span>
            </div>
            <button class="wg-link" @click="$router.push('/cab/curator/program?tab=sched')">Всё расписание →</button>
          </template>
          <template v-else>
            <div class="wg-empty">Не построено</div>
            <button class="wg-link" @click="$router.push('/cab/curator/program?tab=sched')">Построить расписание →</button>
          </template>
        </WidgetCard>
      </div>
    </div>
  </div>

  <!-- ======== КОНТЕНТ-БАНК ======== -->
  <div v-if="page === 'content'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Контент-банк</h1>
        <p>Документы и контент, из которых будет генерироваться курс</p>
      </div>
      <div
        class="upload-zone"
        :class="{ 'is-drag': isDragOver }"
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="onDrop"
      >
        <CabIcon name="upload" style="width: 26px; height: 26px; color: var(--ink-faint)" strokeWidth="1.4" />
        <p>Перетащите сюда несколько папок целиком — они разберутся рекурсивно —<br>или нажмите, чтобы выбрать</p>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center">
          <button class="btn" @click="fileInput && fileInput.click()">Выбрать файлы</button>
          <button class="btn" @click="dirInput && dirInput.click()">Выбрать папку</button>
          <SimFlag tip="content-upload" />
          <button class="btn" title="demo_packages.json из runs/run-NNN/07-demo конвейера" @click.stop="importInput && importInput.click()">
            Импортировать пакеты конвейера
          </button>
        </div>
        <input ref="fileInput" type="file" multiple style="display: none" @change="onPick" />
        <input ref="importInput" type="file" accept=".json,application/json" style="display: none" @change="onImportPackages" />
        <input
          ref="dirInput"
          type="file"
          webkitdirectory
          directory
          multiple
          style="display: none"
          @change="onPick"
        />
      </div>
      <p v-if="uploadNote" class="upload-note">{{ uploadNote }}</p>

      <div v-if="groupedFiles.length > 1" class="content-groups-bar">
        <span class="cgb-total">{{ files.length }} файлов, папок {{ groupedFiles.length }}</span>
        <button class="cgb-toggle-all" @click="toggleAllGroups">
          {{ allOpen ? 'Свернуть все' : 'Развернуть все' }}
        </button>
      </div>

      <div v-if="files.length" class="content-groups">
        <div v-for="group in groupedFiles" :key="group.key" class="content-group" :class="{ open: group.open }">
          <div class="cg-head" @click="toggleGroupOpen(group.key)">
            <CabIcon name="chevron" class="cg-chevron" strokeWidth="2" />
            <CabIcon v-if="group.folder" name="folder" class="cg-icon" strokeWidth="1.6" />
            <span class="cg-title">
              {{ group.label }}
              <span v-if="group.breadcrumb" class="cg-crumb">{{ group.breadcrumb }}</span>
            </span>
            <span class="cg-count">{{ group.items.length }}</span>
            <label class="cg-select-all" @click.stop>
              <input type="checkbox" :checked="group.allSelected" @change="toggleGroup(group, $event.target.checked)" />
              все
            </label>
            <select class="cg-kind-bulk" @click.stop @change="setGroupKind(group, $event.target.value); $event.target.value = ''">
              <option value="">отметить всё как…</option>
              <option v-for="k in KIND_OPTIONS" :key="k" :value="k">{{ k }}</option>
            </select>
          </div>
          <div v-show="group.open" class="cg-body">
            <div v-for="{ f, i } in group.items" :key="f.path + i" class="file-row">
              <input type="checkbox" class="frc" v-model="f.selected" />
              <CabIcon name="file" class="fi" strokeWidth="1.5" />
              <span class="fn">{{ f.name }}</span>
              <span v-if="f.isPptx" class="fk k-prog" title="Реально разобран в браузере (JSZip): текст и картинки слайдов">
                презентация
              </span>
              <select class="fk" :class="'k-' + kindClass(f.kind)" v-model="f.kind">
                <option v-for="k in KIND_OPTIONS" :key="k" :value="k">{{ k }}</option>
              </select>
              <span class="fs">
                {{ f.size ? formatSize(f.size) + ' · ' : ''
                }}{{ f.isPptx && !hasFileBlob(f.fileId) ? 'нужно загрузить заново' : 'загружено' }}
              </span>
              <button
                v-if="f.isPptx && hasFileBlob(f.fileId)"
                class="btn tiny"
                title="Разобрать и показать слайды прямо сейчас"
                @click="openPresentation(f.fileId, f.name)"
              >Просмотреть</button>
              <button class="fx" title="Убрать из списка" @click="removeFile(i)">✕</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="files.length" class="content-summary">
        <template v-if="!contentGenerating">
          <div class="cs-counts">
            <span v-for="k in KIND_OPTIONS" :key="k" class="cs-pill" :class="'k-' + kindClass(k)">
              {{ k }}: {{ selectedCounts[k] || 0 }}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px">
            <button class="btn primary" :disabled="!selectedTotal" @click="sendToGeneration">
              Отправить в генерацию ({{ selectedTotal }})
            </button>
            <SimFlag tip="content-classify" />
          </div>
        </template>
        <div v-else class="gen-pipeline">
          <div v-for="(stage, i) in PIPELINE_STAGES" :key="stage.key" class="gp-row"
               :class="{ done: i < contentGenStage, active: i === contentGenStage }">
            <div class="gp-head">
              <span class="gp-mark">
                <CabIcon v-if="i < contentGenStage" name="review" strokeWidth="2" />
                <span v-else-if="i === contentGenStage" class="spinner"></span>
              </span>
              <span class="gp-label">{{ stage.label }}</span>
            </div>

            <div v-if="runLog && i <= contentGenStage" class="gp-detail">
              <!-- разбор / индексация / дерево тем: простые строки лога -->
              <div v-if="stage.key === 'parse'" class="gp-log">
                <div v-for="(line, li) in runLog.parse" :key="li" class="gp-log-line">{{ line }}</div>
              </div>
              <div v-else-if="stage.key === 'index'" class="gp-log">
                <div v-for="(line, li) in runLog.index" :key="li" class="gp-log-line">{{ line }}</div>
              </div>
              <div v-else-if="stage.key === 'tree'" class="gp-log">
                <div v-for="(line, li) in runLog.tree" :key="li" class="gp-log-line">{{ line }}</div>
              </div>

              <!-- поиск пробелов: одна строка на найденную тему -->
              <div v-else-if="stage.key === 'gaps'" class="gp-log">
                <div v-if="!runLog.packages.length" class="gp-log-line">
                  Новых тем без покрытия не найдено — все доступные в демо темы уже в очереди.
                </div>
                <div v-for="p in runLog.packages" :key="p.pkg.id" class="gp-log-line crit">{{ p.gapLine }}</div>
              </div>

              <!-- добор источников: запрос → источник, по одному блоку на тему -->
              <div v-else-if="stage.key === 'evidence'" class="gp-pkg-list">
                <div v-for="p in runLog.packages" :key="p.pkg.id" class="gp-pkg-block">
                  <div class="gp-pkg-title">{{ p.pkg.topic }}</div>
                  <div class="gp-log">
                    <div v-for="(line, li) in p.evidenceLines" :key="li" class="gp-log-line">{{ line }}</div>
                  </div>
                </div>
              </div>

              <!-- генерация: весь вывод целиком, разворачивается по умолчанию -->
              <div v-else-if="stage.key === 'generate'" class="gp-pkg-list">
                <div v-for="p in runLog.packages" :key="p.pkg.id" class="gp-pkg-block">
                  <div class="gp-pkg-title-row">
                    <span class="gp-pkg-title">{{ p.pkg.topic }}</span>
                    <button class="gp-toggle" @click="toggleRawOutput(p.pkg.id)">
                      {{ rawOutputOpen[p.pkg.id] ? 'Скрыть вывод' : 'Показать весь вывод генерации' }}
                    </button>
                  </div>
                  <pre v-if="rawOutputOpen[p.pkg.id]" class="gp-raw">{{ p.rawOutput }}</pre>
                </div>
              </div>

              <!-- автопроверки: что из вывода выше реально попало в материал -->
              <div v-else-if="stage.key === 'gates'" class="gp-pkg-list">
                <div v-for="p in runLog.packages" :key="p.pkg.id" class="gp-pkg-block">
                  <div class="gp-pkg-title">{{ p.pkg.topic }}</div>
                  <div class="gp-gate-list">
                    <div v-for="(check, ci) in p.gateChecks" :key="ci" class="gp-gate-row" :class="{ fail: !check.pass }">
                      <CabIcon :name="check.pass ? 'review' : 'alert'" strokeWidth="2" class="gp-gate-icon" />
                      <div>
                        <b>{{ check.label }}</b>
                        <div class="wg-sub">{{ check.detail }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="contentGenResult && contentGenResult.added.length" class="content-summary gen-result">
        <CabIcon name="review" class="gr-icon" strokeWidth="2" />
        <div>
          <b>Сгенерировано материалов: {{ contentGenResult.added.length }}</b>
          <div class="wg-sub">Отправлены преподавателю на проверку — раздел «На проверке» в кабинете преподавателя.</div>
        </div>
      </div>

      <div v-if="genQueue.length" class="gen-preview-block">
        <div class="page-head" style="margin: 28px 0 12px">
          <h3 style="margin: 0">Сгенерированный контент <SimFlag tip="content-classify" /></h3>
          <p style="margin: 4px 0 0">
            Откройте материал тем же плеером, что увидит студент — независимо от решения преподавателя.
          </p>
        </div>
        <div v-for="row in genQueue" :key="row.item.id" class="gen-preview-row">
          <div class="gpr-main">
            <span class="cs-pill k-content">{{ row.pkg.program }}</span>
            <span class="gpr-status" :class="'st-' + row.item.status">{{ STATUS_LABEL[row.item.status] }}</span>
          </div>
          <div class="gpr-title">{{ row.pkg.topic }}</div>
          <div class="wg-sub">
            {{ packageSummary(row.pkg) }},
            источник: {{ row.pkg.source.title }}
          </div>
          <button class="btn" @click="previewPackage(row.pkg)">
            <CabIcon name="eye" style="width: 15px; height: 15px" strokeWidth="1.8" />
            Просмотреть как студент
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- ======== ПРОГРАММОСТРОИТЕЛЬ ======== -->
  <div v-if="page === 'program'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Программа</h1>
        <p>Специальность — документы, программа, группы и расписание в одном месте</p>
      </div>

      <div class="card card-pad">
        <div class="spec-head">
          <h2>Ультразвуковая диагностика</h2>
          <div class="spec-meta">{{ DEMO_BLOCKS.length }} блоков · {{ files.length }} файлов</div>
          <div class="spec-blocks">
            <span v-for="b in DEMO_BLOCKS" :key="b.n" class="spec-chip">
              {{ b.t }} · Л {{ b.lectureHours }}ч / П {{ b.practiceHours }}ч
            </span>
          </div>
        </div>

        <div class="prog-tabs">
          <button
            v-for="t in PROGRAM_TABS" :key="t.key" class="prog-tab"
            :class="{ active: programTab === t.key }" @click="setProgramTab(t.key)"
          >{{ t.label }}</button>
        </div>

        <!-- ---- Программа: документы + сборка ---- -->
        <div v-if="programTab === 'program'">
          <div class="doc-checklist-head">
            <h3>Документы для построения программы <SimFlag tip="doc-state" /></h3>
            <span class="doc-summary">
              загружено {{ docStats.uploaded }} · пропущено {{ docStats.skipped }} · осталось {{ docStats.left }} из {{ docs.length }}
            </span>
          </div>
          <div class="card" style="margin-bottom: 22px">
            <div v-for="(d, i) in docs" :key="d.name" class="doc-row">
              <div class="doc-row-name">{{ d.name }}</div>
              <div v-if="d.status === 'pending'" class="doc-row-actions">
                <button class="btn" @click="docAction(i, 'uploaded')">Загрузить</button>
                <button class="btn" @click="docAction(i, 'skipped')">Пропустить</button>
              </div>
              <span v-else class="state-pill" :class="d.status === 'uploaded' ? 'ok' : 'pending'">
                {{ d.status === 'uploaded' ? 'загружено' : 'пропущено' }}
              </span>
            </div>
          </div>

          <div class="card card-pad gen-box">
            <div style="display: flex; align-items: center; gap: 8px; align-self: flex-start; flex-wrap: wrap">
              <input ref="programFileInput" type="file" multiple accept=".docx,.txt" style="display: none" @change="onProgramFilePick" />
              <button class="btn primary" :disabled="generating" @click="programFileInput.click()">Сформировать программу из документов</button>
              <span class="state-pill ok">реально: Claude читает документ</span>
            </div>
            <div class="gen-status">
              <span v-if="generating" class="spinner"></span>
              <span v-if="genError" style="color: var(--warn-ink)">{{ genError }}</span>
              <span v-else>{{ genText }}</span>
            </div>
            <div v-if="blocks.length" class="block-grid">
              <button
                v-for="b in blocks" :key="b.n" type="button" class="block-tile"
                :class="{ active: expandedBlock === b.n }"
                @click="toggleBlock(b.n)"
              >
                <div class="bn">БЛОК {{ b.n }}</div>
                <div class="bt">{{ b.t }}</div>
                <div class="bl">
                  {{ b.l }} · Л {{ b.lectureHours ?? '—' }}ч / П {{ b.practiceHours ?? '—' }}ч
                </div>
                <div class="bx">{{ expandedBlock === b.n ? 'Свернуть ▴' : 'Смотреть темы ▾' }}</div>
              </button>
            </div>

            <!-- «Погрузиться в конкретику»: реальные темы блока — ровно то,
                 что модель нашла в документе для этого блока, не выдумка. -->
            <div v-if="expandedBlock" class="block-detail">
              <div class="block-detail-head">
                <h4>Блок {{ expandedBlock }} · {{ blocks.find((b) => b.n === expandedBlock)?.t }} — темы занятий</h4>
                <button class="fx" title="Закрыть" @click="expandedBlock = null">✕</button>
              </div>
              <template v-if="topicsForBlock(expandedBlock).length">
                <div
                  v-for="topic in topicsForBlock(expandedBlock)" :key="topic"
                  class="lesson-row" style="cursor: default"
                >
                  <div class="lesson-main">
                    <div class="lesson-topic">{{ topic }}</div>
                  </div>
                </div>
              </template>
              <div v-else class="wg-empty">
                В документе нет поимённого списка тем для этого блока — только часы.
              </div>
            </div>
          </div>

          <!-- Матчинг с банком тестов — не имитация: файл реально уходит на
               uzd-match-api, обёртку над match_program.py. -->
          <div class="card card-pad gen-box">
            <div style="display: flex; align-items: center; gap: 8px; align-self: flex-start; flex-wrap: wrap">
              <input ref="matchFileInput" type="file" accept=".docx,.txt" style="display: none" @change="onMatchFilePick" />
              <button class="btn primary" :disabled="matching" @click="matchFileInput.click()">
                Загрузить программу и найти соответствия
              </button>
              <span class="state-pill ok">реально: Claude + банк тестов</span>
            </div>
            <div class="gen-status">
              <span v-if="matching" class="spinner"></span>
              <span v-if="matching">Разбираю программу и ищу совпадения в банке…</span>
              <span v-else-if="matchError" style="color: var(--warn-ink)">{{ matchError }}</span>
              <span v-else-if="matchResult">
                Закрыто банком {{ matchCovered }} из {{ matchResult.requirements.length }} тем
              </span>
            </div>

            <div v-if="matchResult" class="doc-checklist-head" style="margin-top: 12px">
              <h3>Таблица соответствий</h3>
            </div>
            <div v-if="matchResult" class="card" style="overflow-x: auto">
              <table style="width: 100%; border-collapse: collapse; font-size: 13px">
                <thead>
                  <tr style="text-align: left">
                    <th style="padding: 6px 8px">Блок</th>
                    <th style="padding: 6px 8px">Тема программы</th>
                    <th style="padding: 6px 8px">Тематика</th>
                    <th style="padding: 6px 8px">Уровень</th>
                    <th style="padding: 6px 8px">Найдено</th>
                    <th style="padding: 6px 8px">Лучшие кандидаты</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in matchResult.requirements" :key="r.block + r.topic" style="border-top: 1px solid var(--line)">
                    <td style="padding: 6px 8px">{{ r.block }}</td>
                    <td style="padding: 6px 8px">{{ r.topic }}</td>
                    <td style="padding: 6px 8px">{{ r.subject }}</td>
                    <td style="padding: 6px 8px">{{ r.level }}</td>
                    <td style="padding: 6px 8px">{{ matchesFor(r.topic).length }} / {{ r.need }}</td>
                    <td style="padding: 6px 8px">
                      <template v-if="matchesFor(r.topic).length">
                        <div v-for="m in matchesFor(r.topic)" :key="m.host + m.id">
                          {{ m.host }} #{{ m.id }} · {{ m.topic || m.name }} ({{ m.score }})
                        </div>
                      </template>
                      <span v-else class="state-pill pending">нет — генерировать</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ---- Группы ---- -->
        <div v-else-if="programTab === 'groups'">
          <div class="group-grid">
            <div v-for="g in specialtyGroups" :key="g.id" class="group-card" :class="`gc-${groupTypeVariant(g)}`">
              <div class="group-card-top">
                <div class="gc-avatar"><CabIcon name="students" /></div>
                <div class="gc-titles">
                  <h4>{{ g.name }}</h4>
                  <div class="gc-meta">Ультразвуковая диагностика · {{ g.studentsCount }} ординаторов</div>
                </div>
                <span class="gc-type">{{ PROGRAM_TYPE_LABEL[g.programType] }}</span>
              </div>
              <div class="gc-dates">
                <div class="gc-date">
                  <CabIcon name="sched" />
                  <div><span>Начало</span><b>{{ formatDateRu(g.startDate) }}</b></div>
                </div>
                <div class="gc-date">
                  <CabIcon name="sched" />
                  <div><span>Окончание</span><b>{{ formatDateRu(g.endDate) }}</b></div>
                </div>
                <div class="gc-date gc-date-cert">
                  <CabIcon name="review" />
                  <div><span>Промежуточная аттестация</span><b>{{ formatDateRu(g.intermediateCertDate) }}</b></div>
                </div>
                <div class="gc-date gc-date-cert">
                  <CabIcon name="review" />
                  <div><span>Итоговая аттестация</span><b>{{ formatDateRu(g.psaDate) }}</b></div>
                </div>
              </div>
              <div class="gc-foot">
                <SimFlag tip="group-track-link" />
                <span>Индивидуальные треки ординаторов пока не связаны с этими датами</span>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 16px">
            <button class="btn primary" @click="toast('Создание группы — визард в четыре шага, следующий этап')">+ Создать группу</button>
            <SimFlag tip="group-create" />
          </div>
        </div>

        <!-- ---- Расписание ---- -->
        <div v-else>
          <!-- до сборки: объясняем, что произойдёт, и даём кнопку -->
          <div v-if="!scheduleReady" class="card card-pad gen-box">
            <div class="wg-sub" style="margin: 0">
              Расписание не построено. Сборка идёт по тем же данным, что и программа:
              блоки и лекции, список преподавателей с отпусками, праздничный календарь,
              шаблон недели учреждения и доступные аудитории.
            </div>
            <div style="display: flex; align-items: center; gap: 8px; align-self: flex-start">
              <button class="btn primary" :disabled="buildingSchedule" @click="generateSchedule">
                Построить расписание
              </button>
              <SimFlag tip="schedule-algo" />
            </div>
            <div class="gen-status">
              <span v-if="buildingSchedule" class="spinner"></span>
              <span>{{ schedText }}</span>
            </div>
          </div>

          <!-- после сборки: сам календарь -->
          <template v-else>
            <div class="gen-result-bar">
              <span class="gen-result-text">
                Расписание построено · сентябрь–октябрь 2026 · 8 блоков, резервные дни после каждого
              </span>
              <button class="btn" @click="resetSchedule">Построить заново</button>
            </div>
            <ScheduleCalendar :rows="DEMO_SCHEDULE" />

            <div class="page-head" style="margin: 28px 0 12px">
              <h3 style="margin: 0">Презентации к лекциям <SimFlag tip="lesson-package" /></h3>
              <p style="margin: 4px 0 0">
                Прикрепите .pptx из контент-банка к лекции — преподаватель откроет её
                в кабинете «Материалы занятий» на реальных слайдах, а не на заглушке.
              </p>
            </div>
            <div class="card">
              <div v-for="row in lectureRows" :key="lessonId(row)" class="lecture-attach-block">
                <div class="lesson-row">
                  <div class="lesson-date">
                    <span class="num">{{ row.d.slice(0, 5) }}</span>
                    <span class="lesson-week">{{ row.w }}</span>
                  </div>
                  <div class="lesson-main">
                    <div class="lesson-topic">{{ row.topic }}</div>
                    <div class="ts">{{ row.teacher }}</div>
                  </div>

                  <template v-if="attachmentFor(row)">
                    <span
                      class="state-pill"
                      :class="hasFileBlob(attachmentFor(row).fileId) ? 'ok' : 'warn'"
                    >{{ attachmentFor(row).fileName }}{{ hasFileBlob(attachmentFor(row).fileId) ? '' : ' · нужно загрузить заново' }}</span>
                    <button
                      v-if="hasFileBlob(attachmentFor(row).fileId)"
                      class="hw-link"
                      @click="openPresentation(attachmentFor(row).fileId, attachmentFor(row).fileName)"
                    >Открыть →</button>
                    <button class="fx" title="Открепить" @click="removeAttachment(row)">✕</button>
                  </template>
                  <template v-else>
                    <select
                      class="fk k-content"
                      @change="onPickPresentation(row, $event.target.value); $event.target.value = ''"
                    >
                      <option value="">прикрепить .pptx…</option>
                      <option
                        v-for="f in pptxFiles"
                        :key="f.fileId"
                        :value="f.fileId"
                        :disabled="!hasFileBlob(f.fileId)"
                      >{{ f.name }}{{ hasFileBlob(f.fileId) ? '' : ' — загрузите заново' }}</option>
                    </select>
                  </template>
                </div>

                <!-- курс из презентации: слайды → тест → (если провалил) доработка -->
                <div v-if="attachmentFor(row)" class="lecture-course-row">
                  <span class="lcr-label">Курс из презентации:</span>
                  <select class="fk k-rec" v-model="testChoice[lessonId(row)]">
                    <option value="">тест по теме…</option>
                    <option v-for="t in ATTACHABLE" :key="t.id" :value="t.id">{{ t.name }}</option>
                  </select>
                  <select
                    v-if="testChoice[lessonId(row)]"
                    class="fk k-sched"
                    v-model="remedialChoice[lessonId(row)]"
                  >
                    <option value="">доработка при провале — нет</option>
                    <option
                      v-for="t in ATTACHABLE.filter((t) => t.id !== Number(testChoice[lessonId(row)]))"
                      :key="t.id" :value="t.id"
                    >доработка: {{ t.name }}</option>
                  </select>
                  <button
                    v-if="testChoice[lessonId(row)] && hasFileBlob(attachmentFor(row).fileId)"
                    class="btn primary tiny"
                    @click="buildAndPreviewCourse(row)"
                  >Собрать и открыть курс</button>
                </div>
              </div>
              <div v-if="!lectureRows.length" class="wg-empty">В расписании нет лекций.</div>
            </div>
          </template>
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

  <!-- ======== СИГНАЛЫ ======== -->
  <div v-if="page === 'signals'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Сигналы</h1>
        <p>Массовые отклонения по темам и курсам</p>
      </div>
      <div v-if="loadingSignals" class="wg-empty">Загрузка данных…</div>
      <template v-else-if="signals.length">
        <div v-for="(s, i) in signals" :key="i" class="alert-card" style="margin-bottom: 14px">
          <CabIcon name="alert" class="alert-icon" strokeWidth="1.5" />
          <div class="alert-body">
            <div class="at">«{{ s.courseName }}» — успешность {{ s.success }}% (порог {{ SIGNAL_THRESHOLD }}%)</div>
            <div class="ad">{{ s.unitName }} · вероятная причина — материал, а не отдельные студенты</div>
          </div>
          <SimFlag tip="mass-signal" />
        </div>
      </template>
      <div v-else class="card card-pad">
        <div class="wg-sub" style="margin-bottom: 4px; font-weight: 500; color: var(--ink)">Массовых отклонений нет</div>
        <div class="wg-sub">
          Сигнал появится, когда значительная часть студентов провалит одну и ту же тему.
          Он уйдёт и преподавателю, и обратно в контент-банк — как триггер на пересмотр материала. <SimFlag tip="mass-signal" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, inject, onMounted, reactive, ref, watch } from 'vue'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import PresentationViewer from '@/components/Cabinet/PresentationViewer.vue'
import statistics from '@/Services/statistics'
import { useLoginInfo } from '@/stores/logInfo'
import { DEMO_SCHEDULE, DEMO_TODAY, isScheduleBuilt, setScheduleBuilt, upcomingRows } from '@/utils/cabinetSchedule'
import { computeProgramDates, formatDateRu, parseISODate } from '@/utils/programCalc'
import { lessonId } from '@/utils/lessonMaterials'
import { useGlobalStore } from '@/stores/globalStore'
import {
  PIPELINE_STAGES, attachableTests, buildPreviewCourse, buildRunLog, enqueueForReview, importPackages,
  importedPackages, packageSummary, reviewQueueWithPackages,
} from '@/utils/generatedContent'
import { isPptx } from '@/utils/pptxParser'
import { generateProgramTree, matchProgram } from '@/utils/matchApi'
import { ingestContentFile, deleteContentFile } from '@/utils/contentBankApi'
import {
  attachPresentation, attachedPresentation, attachTest, attachedTest, detachPresentation,
  buildCourseFromPresentation, getFileBlob, getParsedSlides, hasFileBlob, registerFileBlob, stableFileId,
} from '@/utils/presentationStore'

const loginInfo = useLoginInfo()
const route = useRoute()
const router = useRouter()
const globalStore = useGlobalStore()
// Страница кабинета приходит из маршрута /cab/<роль>/<страница>.
const page = computed(() => route.params.page || 'desk')


const toast = inject('cabToast', () => {})

/* ---------- Контент-банк (локальное хранение списка; разбор на chunks — следующий этап) ---------- */
const FILES_KEY = 'curatorContentBank:v1'
const files = ref([])
const fileInput = ref(null)
const dirInput = ref(null)
const isDragOver = ref(false)
const uploadNote = ref('')
// какие папки развёрнуты в аккордеоне — состояние экрана, не сохраняется
const openGroups = reactive({})

const loadFiles = () => {
  try {
    const arr = JSON.parse(localStorage.getItem(FILES_KEY) || '[]')
    // старые записи в хранилище — до типов и выбора — получают значения по умолчанию
    files.value = Array.isArray(arr)
      ? arr.map((f) => ({ selected: true, kind: guessKind(f.path || f.name), ...f }))
      : []
  } catch { files.value = [] }
}
const saveFiles = () => {
  try { localStorage.setItem(FILES_KEY, JSON.stringify(files.value)) } catch { /* quota */ }
}

/** Путь без имени файла — «папка1/подпапка», для строки списка. */
const folderOf = (relPath, name) => {
  if (!relPath || relPath === name) return ''
  const dir = relPath.slice(0, relPath.length - name.length)
  return dir.replace(/\/$/, '')
}

/**
 * Тип содержания определяет, какой стадии конвейера достанется файл:
 * «Программа»/«Расписание» разбираются структурно (план, темы, часы),
 * «Клинрек»/«Контент» режутся на чанки и индексируются. Угадывается
 * по названию папки и файла, куратор может поправить вручную.
 */
const KIND_OPTIONS = ['Программа', 'Клинрек', 'Контент', 'Расписание']
const KIND_RULES = [
  [/расписан|график\s|график\.|calendar|schedule/i, 'Расписание'],
  [/клинич.*рекоменд|клинрек|протокол.*(лечен|диагност)|guideline/i, 'Клинрек'],
  [/фгос|проф\S*\s*стандарт|учебн\S*\s*план|рабоч\S*\s*программ|силлабус|программа/i, 'Программа'],
]
const guessKind = (path) => {
  for (const [re, kind] of KIND_RULES) if (re.test(path)) return kind
  return 'Контент'
}
const kindClass = (kind) =>
  ({ Программа: 'prog', Клинрек: 'rec', Контент: 'content', Расписание: 'sched' }[kind] || 'content')

const addFiles = (list, { silent } = {}) => {
  let added = 0
  for (const f of list) {
    const rel = f.webkitRelativePath || f.name
    const folder = folderOf(rel, f.name)
    const pptx = isPptx(f)
    const fileId = stableFileId({ path: rel, size: f.size })
    // Блоб живёт только в памяти вкладки (localStorage не хранит бинарные
    // данные) — но этого достаточно и для распаковки .pptx на занятие,
    // и для реальной отправки файла в контент-банк по «Отправить в
    // генерацию» позже в этой же сессии куратора. Раньше держали блоб
    // только для .pptx — для остальных типов к моменту реальной отправки
    // содержимого уже не было, теперь держим для всех.
    registerFileBlob(fileId, f)
    files.value.push({
      name: f.name, size: f.size || 0, date: new Date().toISOString(),
      path: rel, folder, fileId, isPptx: pptx,
      kind: guessKind(rel), selected: true,
    })
    // свежепоявившуюся папку сразу разворачиваем — куратор должен увидеть,
    // что реально загрузилось, не разворачивая аккордеон вручную
    if (folder) openGroups[folder] = true
    added++
    if (!silent) toast(`«${f.name}» добавлен в контент-банк`)
  }
  if (added) saveFiles()
  return added
}

const onPick = (e) => {
  addFiles([...(e.target.files || [])])
  e.target.value = ''
}

/**
 * Перетащенные папки читаем через DataTransferItem.webkitGetAsEntry —
 * обычный e.dataTransfer.files отдаёт только файлы верхнего уровня и не
 * умеет спускаться внутрь папки. Так можно бросить сразу несколько папок
 * одним жестом, и каждая разберётся рекурсивно.
 */
const readEntry = (entry, files, prefix = '') => new Promise((resolve) => {
  if (entry.isFile) {
    entry.file((file) => {
      Object.defineProperty(file, 'webkitRelativePath', {
        value: prefix + entry.name, writable: false,
      })
      files.push(file)
      resolve()
    }, resolve)
  } else if (entry.isDirectory) {
    const reader = entry.createReader()
    const readBatch = () => {
      reader.readEntries((entries) => {
        if (!entries.length) return resolve()
        Promise.all(entries.map((e) => readEntry(e, files, prefix + entry.name + '/')))
          .then(readBatch)                         // readEntries отдаёт максимум 100 за раз
      }, resolve)
    }
    readBatch()
  } else {
    resolve()
  }
})

const onDrop = async (e) => {
  isDragOver.value = false
  const items = e.dataTransfer?.items
  const collected = []
  if (items && items.length && items[0].webkitGetAsEntry) {
    const entries = [...items].map((it) => it.webkitGetAsEntry()).filter(Boolean)
    const folderCount = entries.filter((en) => en.isDirectory).length
    await Promise.all(entries.map((en) => readEntry(en, collected)))
    uploadNote.value = folderCount
      ? `Разобрано папок: ${folderCount}, файлов найдено: ${collected.length}`
      : ''
  } else {
    collected.push(...(e.dataTransfer?.files || []))   // старые браузеры без Entry API
  }
  const added = addFiles(collected, { silent: collected.length > 5 })
  if (collected.length > 5) toast(`Добавлено файлов: ${added}`)
}

/**
 * Убираем файл из списка сразу (не ждём сеть), но параллельно чистим его
 * векторные чанки на сервере — иначе после удаления файла в контент-банке
 * оставались бы «осиротевшие» эмбеддинги, которых больше не за что показать.
 * Файл мог никогда не индексироваться (ещё не жали «Отправить в генерацию») —
 * тогда delete на сервере просто ничего не находит, это не ошибка.
 */
const removeFile = (i) => {
  const [removed] = files.value.splice(i, 1)
  saveFiles()
  if (removed?.fileId) {
    deleteContentFile(removed.fileId).catch((e) => {
      console.warn('не удалось вычистить векторные данные файла', removed.fileId, e)
    })
  }
}
const formatSize = (bytes) => {
  if (bytes > 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' МБ'
  if (bytes > 1024) return Math.round(bytes / 1024) + ' КБ'
  return bytes + ' Б'
}

// правки типа/выбора идут напрямую в объекты files.value (v-model) —
// сохраняем список при любом таком изменении, а не только при добавлении
watch(files, saveFiles, { deep: true })

/**
 * Список группируется по НЕПОСРЕДСТВЕННОЙ родительской папке файла (f.folder
 * уже хранит полный путь до неё, включая вложенность), а не по верхней папке
 * загрузки. Если выбрать одну корневую папку целиком через системный диалог,
 * он отдаёт путь относительно неё — у всех файлов, из какой бы подпапки они
 * ни были, первый сегмент пути одинаков. Группировка только по нему схлопнула
 * бы «1. Нормативная база», «2. Действующие документы» и так далее в одну
 * секцию; полный путь родителя различает их правильно.
 */
const leafName = (folder) => (folder ? folder.split('/').pop() : '')
const breadcrumbOf = (folder) => {
  const leaf = leafName(folder)
  return folder.length > leaf.length ? folder.slice(0, folder.length - leaf.length - 1) : ''
}

const groupedFiles = computed(() => {
  const order = []
  const map = new Map()
  files.value.forEach((f, i) => {
    const folder = f.folder || null
    const key = folder || ' loose'
    if (!map.has(key)) { map.set(key, { key, folder, items: [] }); order.push(key) }
    map.get(key).items.push({ f, i })
  })
  return order.map((key) => {
    const g = map.get(key)
    return {
      ...g,
      label: g.folder ? leafName(g.folder) : 'Без папки',
      breadcrumb: g.folder ? breadcrumbOf(g.folder) : '',
      allSelected: g.items.every(({ f }) => f.selected),
      open: !!openGroups[g.key],
    }
  })
})

const allOpen = computed(() => groupedFiles.value.length > 0 && groupedFiles.value.every((g) => g.open))
const toggleAllGroups = () => {
  const next = !allOpen.value
  groupedFiles.value.forEach((g) => { openGroups[g.key] = next })
}
const toggleGroupOpen = (key) => { openGroups[key] = !openGroups[key] }

const toggleGroup = (group, checked) => {
  group.items.forEach(({ f }) => { f.selected = checked })
}
const setGroupKind = (group, kind) => {
  if (!kind) return
  group.items.forEach(({ f }) => { f.kind = kind })
}

const selectedCounts = computed(() => {
  const counts = {}
  for (const f of files.value) if (f.selected) counts[f.kind] = (counts[f.kind] || 0) + 1
  return counts
})
const selectedTotal = computed(() => files.value.filter((f) => f.selected).length)

/**
 * Демо-действие: реально запускать конвейер пока некому — домен и API
 * подключаются следующим этапом (см. SimFlag content-classify).
 */
const contentGenerating = ref(false)
const contentGenStage = ref(-1)
const contentGenResult = ref(null)

/**
 * Сгенерированные материалы — куратор должен увидеть их так же, как их
 * увидит студент, не дожидаясь решения преподавателя: тот же курс, что
 * откроется у студента (AdaptiveQueue.vue, /Course/:id) — материалы по
 * порядку, потом тест, с той же логикой прогресса и разблокировки шагов,
 * а не изолированный плеер вопросов.
 */
const genQueue = ref([])
const refreshGenQueue = () => { genQueue.value = reviewQueueWithPackages() }

/* ---------- Импорт пакетов настоящего конвейера ---------- */
const importInput = ref(null)
const importedCount = ref(importedPackages().length)
// список тестов для прикрепления к презентации растёт после импорта
const ATTACHABLE = computed(() => (importedCount.value, attachableTests()))
const onImportPackages = async (e) => {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  let payload
  try {
    payload = JSON.parse(await file.text())
  } catch {
    toast('Это не JSON: нужен demo_packages.json из папки 07-demo прогона')
    return
  }
  if (payload?.format !== 'examination-demo-packages/1') {
    toast('Файл не похож на пакеты конвейера (нет format = examination-demo-packages/1)')
    return
  }
  const { added, skipped } = importPackages(payload)
  importedCount.value = importedPackages().length
  if (added.length) {
    toast(`Импортировано пакетов: ${added.length}${skipped.length ? `, отклонено ${skipped.length}` : ''} — нажмите «Отправить в генерацию», чтобы поставить их на проверку`)
  } else {
    toast(skipped.length ? `Ничего не импортировано: ${skipped[0]}` : 'В файле нет пакетов')
  }
  if (skipped.length) console.warn('[import] отклонено:', skipped)
}
const STATUS_LABEL = { pending: 'На проверке', active: 'Одобрено', rejected: 'Отклонено' }
const previewPackage = (pkg) => {
  const preview = buildPreviewCourse(pkg)
  if (!preview) return
  globalStore.currentCourse = preview
  globalStore.currentCourseId = preview.course.id
  globalStore.currentCourseName = preview.course.title
  globalStore.group_id = 1 // демо-группа — превью не пишет реальную статистику
  router.push(`/Course/${preview.course.id}?curatorPreview=1`)
}

/**
 * Прогоняем реальные стадии конвейера (те же имена, что в run_generation.py)
 * на экране, с подробным логом по каждой стадии — куратор должен видеть,
 * что именно происходит, а не просто дождаться спиннера. Лог считается
 * один раз перед анимацией (buildRunLog), чтобы числа были одинаковыми на
 * всех стадиях одного клика. На стадии «Сборка материала» показывается
 * целиком весь текст, который «сгенерировала» модель (тезисы, вопросы,
 * шаги сценария), а на «Автопроверках» — что из этого текста прошло
 * проверки и попадёт в материал.
 */
const runLog = ref(null)
const rawOutputOpen = reactive({})
const toggleRawOutput = (pkgId) => { rawOutputOpen[pkgId] = !rawOutputOpen[pkgId] }
const STAGE_DELAY = [600, 500, 500, 700, 1100, 3200, 1300]

const sendToGeneration = async () => {
  if (contentGenerating.value) return
  const chosen = files.value.filter((f) => f.selected)
  if (!chosen.length) return
  contentGenerating.value = true
  contentGenResult.value = null
  runLog.value = buildRunLog(chosen)

  // Стадии 0-1 (разбор документов + индексация/эмбеддинги) теперь РЕАЛЬНЫЕ:
  // каждый выбранный файл реально уходит в content_bank_ingest.py на сервере
  // (парсинг → чанки → эмбеддинги, накопительно в постоянном хранилище).
  // Стадии 2-6 (дерево тем → сборка курса) — по-прежнему демонстрация,
  // генерация самого курса из проиндексированного материала — следующий этап.
  contentGenStage.value = 0
  const ingest = []
  for (const f of chosen) {
    const blob = getFileBlob(f.fileId)
    if (!blob) {
      ingest.push({ name: f.name, error: 'файл недоступен в памяти (выберите заново)' })
      continue
    }
    try {
      const res = await ingestContentFile(blob, { fileId: f.fileId, name: f.name, kind: f.kind })
      ingest.push({ name: f.name, chunksAdded: res.chunksAdded, totalChunks: res.totalChunks })
    } catch (err) {
      ingest.push({ name: f.name, error: err?.response?.data?.error || err?.message || 'ошибка загрузки' })
    }
  }
  const failed = ingest.filter((r) => r.error)
  if (failed.length) {
    console.warn('Контент-банк: ошибки индексации', failed)
    toast(`Контент-банк: не проиндексировано ${failed.length} из ${chosen.length} файлов`)
  }
  // Перестраиваем лог с настоящими числами от сервера: до этого момента их
  // просто не существовало, а показывать формулу от размера файла рядом с
  // реально выполненной индексацией — враньё.
  runLog.value = buildRunLog(chosen, ingest)
  contentGenStage.value = 1
  await new Promise((r) => setTimeout(r, 400))

  for (let i = 2; i < PIPELINE_STAGES.length; i++) {
    contentGenStage.value = i
    await new Promise((r) => setTimeout(r, STAGE_DELAY[i] ?? 500))
  }
  const summary = KIND_OPTIONS
    .map((k) => `${k.toLowerCase()}: ${chosen.filter((f) => f.kind === k).length}`)
    .filter((s) => !s.endsWith(': 0'))
    .join(', ')
  const added = enqueueForReview(`${chosen.length} файлов (${summary || 'без деления по типам'})`)
  contentGenerating.value = false
  contentGenStage.value = -1
  contentGenResult.value = { filesCount: chosen.length, added }
  refreshGenQueue()
  if (added.length) {
    toast(`Сгенерировано материалов: ${added.length} — отправлены на проверку преподавателю`)
  } else {
    toast('Все доступные в демо темы уже сгенерированы и стоят в очереди на проверку')
  }
}

/* ---------- Чек-лист документов программы ---------- */
const DOCS_KEY = 'curatorDocChecklist:v1'
const DEFAULT_DOCS = [
  { name: 'ФГОС специальности', status: 'pending' },
  { name: 'Профессиональный стандарт', status: 'pending' },
  { name: 'Действующий учебный план', status: 'pending' },
  { name: 'Рабочая программа', status: 'pending' },
  { name: 'Фонд оценочных средств', status: 'pending' },
  { name: 'Формат существующих зачетов', status: 'pending' },
  { name: 'Список преподавателей / список лекций', status: 'pending' },
  { name: 'Пример расписания учреждения', status: 'pending' },
  { name: 'Контент по темам (папки с материалами)', status: 'pending' },
]
const docs = ref([])
const loadDocs = () => {
  try {
    const arr = JSON.parse(localStorage.getItem(DOCS_KEY) || 'null')
    docs.value = Array.isArray(arr) && arr.length ? arr : DEFAULT_DOCS.map((d) => ({ ...d }))
  } catch { docs.value = DEFAULT_DOCS.map((d) => ({ ...d })) }
}
const docAction = (i, status) => {
  docs.value[i].status = status
  try { localStorage.setItem(DOCS_KEY, JSON.stringify(docs.value)) } catch { /* quota */ }
}
const docStats = computed(() => {
  const uploaded = docs.value.filter((d) => d.status === 'uploaded').length
  const skipped = docs.value.filter((d) => d.status === 'skipped').length
  return { uploaded, skipped, left: docs.value.length - uploaded - skipped }
})

/* ---------- Программостроитель ----------
   Реальная генерация: куратор загружает документ(ы) программы (учебный
   план, ФГОС и т.п.), uzd-match-api гоняет build_program_tree.py — один
   запрос в Claude, который читает документ и вытаскивает структуру
   (блок → часы лекций/практики → темы), ничего не досочиняя. Часы — null,
   если в документе не указаны, честно так и показываем. */
const PROGRAM_KEY = 'curatorProgram:v1'
const generating = ref(false)
const genText = ref('')
const genError = ref('')
const blocks = ref([])
const programStatus = ref('')
const programFileInput = ref(null)

// Заголовок карточки специальности («Ультразвуковая диагностика», часы по
// блокам сверху) — статичная демо-шапка, отдельная от результата генерации
// ниже; блоки для неё не выдумываются заново на каждый показ.
const DEMO_BLOCKS = [
  { n: 1, t: 'Физика УЗ', l: 'Онгоев Н.А. · 2 лекции', lectureHours: 8, practiceHours: 8 },
  { n: 2, t: 'Брюшная полость', l: 'Шевякова Е.В. · 12 лекций', lectureHours: 40, practiceHours: 56 },
  { n: 3, t: 'Уронефрология', l: 'Васильева/Феданов · 8', lectureHours: 24, practiceHours: 40 },
  { n: 4, t: 'Гинекология', l: 'Романовская О.А. · 10', lectureHours: 32, practiceHours: 48 },
  { n: 5, t: 'Щитовидная/молочные железы', l: 'Зорина Н.А. · 10', lectureHours: 32, practiceHours: 48 },
  { n: 6, t: 'Эхокардиография', l: 'Едигарова/Яковлев · 23', lectureHours: 72, practiceHours: 112 },
  { n: 7, t: 'Акушерство (ДОТ)', l: 'Скворцова М.Ю. · 20', lectureHours: 160, practiceHours: 0 },
  { n: 8, t: 'Сосуды', l: 'Онгоев/Шевякова · 8', lectureHours: 24, practiceHours: 40 },
]

/**
 * Клик по плашке блока разворачивает темы этого блока — теперь это ровно
 * то, что вернула модель для конкретного блока (blocks.value[i].topics),
 * а не отдельный захардкоженный источник данных.
 */
const expandedBlock = ref(null)
const toggleBlock = (n) => { expandedBlock.value = expandedBlock.value === n ? null : n }
const topicsForBlock = (n) => blocks.value.find((b) => b.n === n)?.topics || []

const persistProgram = () => {
  try {
    localStorage.setItem(PROGRAM_KEY, JSON.stringify({ blocks: blocks.value, status: programStatus.value }))
  } catch { /* приватный режим */ }
}

const onProgramFilePick = async (e) => {
  const files = [...(e.target.files || [])]
  e.target.value = ''
  if (!files.length) return
  generating.value = true
  genError.value = ''
  genText.value = 'Читаю документы и разбираю структуру программы…'
  blocks.value = []
  expandedBlock.value = null
  try {
    const result = await generateProgramTree(files)
    const mapped = (result.blocks || []).map((b) => ({
      n: b.n,
      t: b.title,
      l: b.lecturerLabel || '—',
      lectureHours: b.lectureHours,
      practiceHours: b.practiceHours,
      topics: b.topics || [],
    }))
    blocks.value = mapped
    const totalLectures = mapped.reduce((s, b) => s + (b.lectureHours || 0), 0)
    programStatus.value = `Сформирована · ${result.specialty || 'специальность не определена'} · ${mapped.length} блок(ов)${totalLectures ? ` · ${totalLectures}ч лекций` : ''}`
    genText.value = programStatus.value
    persistProgram()
    toast('Программа сформирована из документов')
  } catch (err) {
    genError.value = err?.response?.data?.error || err?.message || 'Не удалось сформировать программу'
    genText.value = ''
    toast('Ошибка генерации — см. подробности под кнопкой')
  } finally {
    generating.value = false
  }
}

/* ---------- Матчинг загруженной программы с банком тестов (реально) ----------
   В отличие от generateProgram() выше — это настоящий сетевой вызов:
   файл уходит на uzd-match-api, та гоняет конвейер/uzd/match_program.py
   (Claude разбирает программу на темы, гибридный BM25+вектор ищет похожие
   кейсы в банке). Результат не подставляется — ровно то, что вернул скрипт. */
const matchFileInput = ref(null)
const matching = ref(false)
const matchError = ref('')
const matchResult = ref(null) // { requirements, matches }

const matchCovered = computed(() => {
  if (!matchResult.value) return 0
  return matchResult.value.requirements.filter((r) => {
    const found = matchResult.value.matches[r.topic] || []
    return found.some((m) => m.score >= 0.6)
  }).length
})

const onMatchFilePick = async (e) => {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  matching.value = true
  matchError.value = ''
  matchResult.value = null
  try {
    matchResult.value = await matchProgram(file)
    toast(`Матчинг готов: закрыто банком ${matchCovered.value} из ${matchResult.value.requirements.length}`)
  } catch (err) {
    matchError.value = err?.response?.data?.error || err?.message || 'Не удалось получить ответ от сервиса матчинга'
    toast('Ошибка матчинга — см. подробности под кнопкой')
  } finally {
    matching.value = false
  }
}

const matchesFor = (topic) => (matchResult.value?.matches[topic] || []).filter((m) => m.score >= 0.6)

/* ---------- Расписание: собирается по кнопке из программы и календаря ----------
   Флаг общий для всех кабинетов (utils/cabinetSchedule.js): пока куратор не
   построил расписание, преподаватель и студент видят пустое состояние. */
const scheduleReady = ref(false)
const buildingSchedule = ref(false)
const schedText = ref('')
let schedTimers = []

const SCHEDULE_GEN_STEPS = [
  'Беру блоки и лекции из программы…',
  'Сопоставляю лекторов, их отпуска и праздники…',
  'Раскладываю по шаблону недели учреждения…',
  'Развожу группы по кабинетам и добавляю резервные дни…',
]

const generateSchedule = () => {
  schedTimers.forEach(clearTimeout)
  schedTimers = []
  scheduleReady.value = false
  buildingSchedule.value = true
  SCHEDULE_GEN_STEPS.forEach((text, i) => {
    schedTimers.push(setTimeout(() => { schedText.value = text }, i * 380))
  })
  schedTimers.push(setTimeout(() => {
    buildingSchedule.value = false
    schedText.value = ''
    scheduleReady.value = true
    setScheduleBuilt(true)
    toast('Расписание построено')
  }, SCHEDULE_GEN_STEPS.length * 380 + 260))
}

const resetSchedule = () => {
  scheduleReady.value = false
  setScheduleBuilt(false)
}

/* ---------- Программа: вкладки Программа / Группы / Расписание ----------
   Раньше это были два отдельных пункта сайдбара («Программостроитель» и
   «Расписание») — свели в один экран специальности, как в uzd-platform-mockup:
   меньше переходов, та же логика построения программы/расписания внутри. */
const PROGRAM_TABS = [
  { key: 'program', label: 'Программа' },
  { key: 'groups', label: 'Группы' },
  { key: 'sched', label: 'Расписание' },
]
const programTab = ref(typeof route.query.tab === 'string' ? route.query.tab : 'program')
const setProgramTab = (key) => {
  programTab.value = key
  router.replace({ path: '/cab/curator/program', query: key === 'program' ? {} : { tab: key } })
}
watch(() => route.query.tab, (t) => { if (page.value === 'program') programTab.value = typeof t === 'string' ? t : 'program' })

const PROGRAM_TYPE_LABEL = { res2: 'Ординатура · 2 года', res3: 'Ординатура · 3 года', retrain: 'Переподготовка' }
// Цвет карточки группы по типу программы — ординатура и переподготовка
// читаются с одного взгляда, не только по подписи в пилюле.
const PROGRAM_TYPE_VARIANT = { res2: 'accent', res3: 'accent', retrain: 'warn' }
const groupTypeVariant = (g) => PROGRAM_TYPE_VARIANT[g.programType] || 'accent'

/**
 * Группы специальности с датами, реально посчитанными от старта и
 * длительности (utils/programCalc.js), а не текстом. Что не связано —
 * см. SimFlag «group-track-link» на карточке.
 */
const DEMO_GROUPS_RAW = [
  { id: 'g1', name: 'Ординатура УЗД 2026, поток 1', programType: 'res2', durationMonths: 24, startISO: '2026-09-01', studentsCount: 9 },
  { id: 'g2', name: 'Ординатура УЗД 2026, поток 2 (веч.)', programType: 'res3', durationMonths: 36, startISO: '2026-09-01', studentsCount: 6 },
  { id: 'g3', name: 'Переподготовка УЗД, осень 2026', programType: 'retrain', durationMonths: 6, startISO: '2026-10-05', studentsCount: 4 },
]
const specialtyGroups = computed(() => DEMO_GROUPS_RAW.map((g) => ({
  ...g,
  ...computeProgramDates(parseISODate(g.startISO), g.durationMonths),
})))

/* ---------- Презентации к лекциям: реальный .pptx, разобранный в браузере ---------- */
const pptxFiles = computed(() => files.value.filter((f) => f.isPptx))
const lectureRows = computed(() => DEMO_SCHEDULE.filter((r) => r.mod === 'Л' || r.mod === 'Л·Л'))

// attachedPresentation() читает localStorage напрямую — attachTrigger форсирует
// пересчёт attachmentFor() после attach/detach в этой же сессии.
const attachTrigger = ref(0)
const attachmentFor = (row) => { void attachTrigger.value; return attachedPresentation(lessonId(row)) }

const onPickPresentation = (row, fileId) => {
  if (!fileId) return
  const file = pptxFiles.value.find((f) => f.fileId === fileId)
  if (!file) return
  attachPresentation(lessonId(row), fileId, file.name)
  attachTrigger.value += 1
  toast(`«${file.name}» прикреплена к лекции «${row.topic}»`)
}
const removeAttachment = (row) => {
  detachPresentation(lessonId(row))
  attachTrigger.value += 1
}

const viewingPresentation = ref(null)
const openPresentation = (fileId, fileName) => {
  const promise = getParsedSlides(fileId)
  if (!promise) {
    toast('Файл презентации недоступен в этой сессии — переоткройте после повторной загрузки')
    return
  }
  viewingPresentation.value = { fileName, promise }
}

/**
 * Курс «презентация → тест»: материал — реальные слайды прикреплённого
 * .pptx, дальше тест, выбранный куратором из уже существующих в системе;
 * если провалил порог — та же доработка (remedial_test_ids), что и в
 * обычных курсах, а не что-то отдельное для презентаций.
 */
const testChoice = reactive({})
const remedialChoice = reactive({})
const buildAndPreviewCourse = async (row) => {
  const lid = lessonId(row)
  const attachment = attachmentFor(row)
  const testId = Number(testChoice[lid])
  const remedialTestId = remedialChoice[lid] ? Number(remedialChoice[lid]) : null
  if (!attachment || !testId) return
  if (!hasFileBlob(attachment.fileId)) {
    toast('Файл презентации недоступен в этой сессии — переоткройте после повторной загрузки')
    return
  }
  attachTest(lid, testId, remedialTestId)
  const parsed = await getParsedSlides(attachment.fileId)
  const preview = buildCourseFromPresentation({
    lessonId: lid, title: row.topic, program: 'Лекция', slides: parsed?.slides || [], testId, remedialTestId,
  })
  if (!preview) {
    toast('Не удалось собрать курс из презентации')
    return
  }
  globalStore.currentCourse = preview
  globalStore.currentCourseId = preview.course.id
  globalStore.currentCourseName = preview.course.title
  globalStore.group_id = 1
  router.push(`/Course/${preview.course.id}?curatorPreview=1`)
}

/* ---------- Сигналы (реальные данные — если у куратора есть reporter-роль) ---------- */
const SIGNAL_THRESHOLD = 70
const loadingSignals = ref(false)
const signals = ref([])

const loadSignals = async () => {
  if (!loginInfo.isReporter) return
  loadingSignals.value = true
  try {
    const isDivision = loginInfo.isReporter === 'division-reporter'
    const resp = isDivision ? await statistics.getDivisionsStats() : await statistics.getGroupsStats()
    const raw = resp.data.data || {}
    const unitList = Object.values((isDivision ? raw.divisions : raw.groups) || {})
    const names = {}
    Object.values(raw.courses || {}).forEach((c) => { names[c.id != null ? c.id : c.course_id] = c.name })
    const rawReport = (isDivision ? raw.divisions_report : raw.groups_report) || []
    const out = []
    for (const r of rawReport) {
      const unitId = isDivision ? r.division_id : r.group_id
      const unitName = unitList.find((u) => u.id == unitId)?.name || `#${unitId}`
      for (const c of Object.values(r.courses || {})) {
        const total = (c.right_answers || 0) + (c.wrong_answers || 0)
        if (!total) continue
        const success = Math.round(((c.right_answers || 0) / total) * 100)
        if (success < SIGNAL_THRESHOLD) {
          out.push({ unitName, courseName: names[c.course_id] || `Курс №${c.course_id}`, success })
        }
      }
    }
    signals.value = out.sort((a, b) => a.success - b.success)
  } catch {
    signals.value = []
  } finally {
    loadingSignals.value = false
  }
}

/* ---------- Виджет расписания ---------- */
const upcoming = computed(() => upcomingRows(DEMO_SCHEDULE, 3))

watch(page, (p) => { if (p === 'content') refreshGenQueue() })

onMounted(() => {
  loadFiles()
  loadDocs()
  loadSignals()
  refreshGenQueue()
  // Сгенерированная программа переживает переходы между разделами.
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRAM_KEY) || 'null')
    if (saved?.blocks?.length) {
      blocks.value = saved.blocks
      genText.value = saved.status
      programStatus.value = saved.status
    }
    scheduleReady.value = isScheduleBuilt()
  } catch { /* приватный режим или старый формат записи */ }
  // восстановить ранее выбранные тесты по занятиям — куратор не должен
  // выбирать заново при каждом заходе на страницу расписания
  for (const row of lectureRows.value) {
    const saved = attachedTest(lessonId(row))
    if (saved) {
      testChoice[lessonId(row)] = saved.testId
      if (saved.remedialTestId) remedialChoice[lessonId(row)] = saved.remedialTestId
    }
  }
})
</script>
