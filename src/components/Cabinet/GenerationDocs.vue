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

          <h3>Контент-банк: что где хранится</h3>
          <p>
            На стенде контент-банк — список файлов в <code>localStorage</code>
            (<code>curatorContentBank:v1</code>), не серверное хранилище. У каждой
            строки: имя, размер, дата, путь с папкой, тип, отметка «выбран».
            Содержимое файла в этом списке не лежит — только карточка о нём.
          </p>
          <p>
            Само содержимое <code>.pptx</code> живёт отдельно, в памяти вкладки
            (не в <code>localStorage</code> — бинарные данные он не хранит): это то,
            что реально разбирает <code>utils/pptxParser.js</code> и показывает
            в просмотре слайдов. Закрыли вкладку — содержимое пропало, карточка
            в списке осталась с пояснением «загрузите заново».
          </p>

          <h3>Что значит «векторное представление»</h3>
          <p>
            Вектор (эмбеддинг) — это текст фрагмента, превращённый моделью в набор
            из нескольких сотен чисел так, что близкие по смыслу фрагменты дают
            близкие наборы чисел. По ним ищут не по совпадению слов, а по смыслу:
            запрос «толщина стенки желчного пузыря» находит абзац, где то же самое
            сказано другими словами.
          </p>
          <div class="gd-tbl">
            <table>
              <thead><tr><th></th><th>На стенде (эта кнопка)</th><th>В боевом конвейере (терминал)</th></tr></thead>
              <tbody>
                <tr>
                  <td>Векторы</td>
                  <td>не считаются — число «векторов» в логе это <code>seededChunkCount</code>,
                    формула от размера файла, для правдоподобия названа тем же именем модели</td>
                  <td>считаются по-настоящему, локально, моделью
                    <code>paraphrase-multilingual-MiniLM-L12-v2</code> (384 числа на фрагмент),
                    ничего не уходит наружу</td>
                </tr>
                <tr>
                  <td>Поиск</td>
                  <td>набор тем-пробелов фиксирован, поиск не выполняется</td>
                  <td>гибридный: BM25 по терминам (аббревиатуры вроде ТИ-RADS) +
                    косинус по векторам (смысл), сумма нормированных оценок</td>
                </tr>
                <tr>
                  <td>Где посмотреть</td>
                  <td>лог стадии «Индексация» в этом окне</td>
                  <td><code>runs/run-NNN/02-index/chunks.json</code> и <code>embeddings.npy</code></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="gd-note">
            Импортировали результат настоящего прогона кнопкой «Импортировать пакеты
            конвейера» — лог здесь показывает уже его подлинные числа (чанков,
            моделей, потраченных рублей), а не формулу.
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
            Раньше «Программостроитель» и «Расписание» были двумя разными пунктами сайдбара
            куратора. Теперь это один экран «Программа»: шапка специальности с чипами часов
            по блокам, три вкладки — Программа / Группы / Расписание. Пунктов в сайдбаре стало
            4 вместо 5, механизмы внутри не изменились.
          </p>

          <h3>Вкладка «Программа»</h3>
          <p>Собирает дерево «блок → тема → компетенция» из того, что лежит в контент-банке.</p>
          <ol class="gd-ol">
            <li v-for="s in PROGRAM_STEPS" :key="s">{{ s }}</li>
          </ol>
          <p class="gd-note">Результат в демо: {{ PROGRAM_RESULT }}.</p>
          <p>
            Плашка блока кликабельна: разворачивает список настоящих тем этого блока —
            дата, день недели, лектор, из того же расписания, что рисует календарь на
            вкладке «Расписание», не выдумка. Для блоков без лекций в расписании (4–8 из 8) —
            честное «В расписании лекций этого блока пока нет», а не пустая панель.
          </p>

          <h3>Вкладка «Группы»</h3>
          <p>
            Карточки групп специальности (2 ординатуры + 1 переподготовка) с датами:
            начало, окончание, промежуточная и итоговая аттестация. Даты не текст —
            считаются функцией <code>computeProgramDates</code>
            (<code>utils/programCalc.js</code>) от даты старта и длительности программы.
          </p>
          <p class="gd-note">
            «Создать группу» — заглушка: настоящий визард (специальность → тип программы →
            авторасчёт дат → таблица модулей с часами) не перенесён. Список из трёх групп
            зафиксирован.
          </p>

          <h3>Вкладка «Расписание»</h3>
          <p>Берёт готовую программу и раскладывает её по календарю учреждения.</p>
          <ol class="gd-ol">
            <li v-for="s in SCHEDULE_STEPS" :key="s">{{ s }}</li>
          </ol>
          <p class="gd-note">
            Пока расписание не построено, у преподавателя и студента соответствующие
            разделы пустые — это общий флаг на все три кабинета. После построения здесь же —
            прикрепление .pptx к лекции и сборка курса из презентации (не переехали никуда,
            просто оказались во вкладке вместо отдельной страницы).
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

        <!-- ─────────── Банк контента ─────────── -->
        <section v-if="active === 'bank'">
          <p class="gd-lead">
            Весь наш банк кейсов как он есть — обе площадки, все разделы, без фильтров
            и округлений. Числа сняты живым опросом серверов {{ CONTENT_BANK.measured }},
            не взяты из дампа. Отдельной колонкой видно, сколько из каждого раздела реально
            дошло до колледжей: банк и выдача колледжам — разные величины, и путать их нельзя.
          </p>

          <div class="gd-bank-tot">
            <div class="gd-bank-num"><b>{{ CONTENT_BANK.totals.all }}</b> кейсов всего в банке</div>
            <div class="gd-bank-sub">
              dev2 {{ CONTENT_BANK.totals.dev2 }} + tech2 {{ CONTENT_BANK.totals.tech2 }};
              колледжам из них поставляется <b>{{ CONTENT_BANK.totals.toColleges }}</b> уникальных
            </div>
            <div class="gd-bank-note">{{ CONTENT_BANK.totals.note }}</div>
          </div>
          <h4 class="gd-bank-h">Весь банк по разделам</h4>
          <p class="gd-bank-lead">
            Все {{ CONTENT_BANK.totals.all }} кейсов с обоих серверов. Рубрика берётся той же
            функцией, что и в конвейере, поэтому числа здесь и там сходятся. Вторая колонка —
            сколько из раздела реально назначено курсам колледжей; ноль там означает ноль.
          </p>
          <table class="gd-bank">
            <thead>
              <tr><th>Раздел</th><th class="gd-num">Всего</th><th class="gd-num">Колледжам</th></tr>
            </thead>
            <tbody>
              <template v-for="s in CONTENT_BANK.sections" :key="s.name">
                <tr class="gd-bank-row" @click="toggleSection(s.name)">
                  <td>
                    <span class="gd-caret" :class="{ open: openSections[s.name] }">▸</span>
                    {{ s.name }}
                  </td>
                  <td class="gd-num"><b>{{ s.total }}</b></td>
                  <td class="gd-num" :class="{ 'gd-zero': s.colleges === 0 }">{{ s.colleges }}</td>
                </tr>
                <tr v-if="openSections[s.name]" class="gd-bank-detail">
                  <td colspan="3">
                    <div class="gd-tests">
                      <div v-for="t in BANK_TESTS[s.name] || []" :key="t.host + t.id" class="gd-test">
                        <code class="gd-test-id">{{ t.host }} · {{ t.id }}</code>
                        <span class="gd-test-name">{{ t.name }}</span>
                        <span v-if="t.college" class="gd-test-flag">колледжам</span>
                      </div>
                      <p v-if="!(BANK_TESTS[s.name] || []).length" class="gd-note">
                        Состав этого раздела не выгружен.
                      </p>
                    </div>
                  </td>
                </tr>
              </template>
              <tr class="gd-bank-sum">
                <td>Итого</td>
                <td class="gd-num"><b>{{ CONTENT_BANK.totals.all }}</b></td>
                <td class="gd-num"><b>{{ CONTENT_BANK.totals.toColleges }}</b></td>
              </tr>
            </tbody>
          </table>

          <h4 class="gd-bank-h">Как это выдано колледжам курсами</h4>
          <p class="gd-bank-lead">
            Те же кейсы, но сгруппированные не по рубрике, а по курсу на платформе —
            поэтому разбивка отличается от таблицы выше.
          </p>
          <table class="gd-bank">
            <thead>
              <tr><th>Курс</th><th class="gd-num">Кейсов</th><th class="gd-num">Колледжей</th><th>Из каких курсов</th></tr>
            </thead>
            <tbody>
              <tr v-for="s in CONTENT_BANK.collegeCourses" :key="s.name">
                <td>{{ s.name }}</td>
                <td class="gd-num"><b>{{ s.cases }}</b></td>
                <td class="gd-num">{{ s.colleges }}</td>
                <td class="gd-bank-src">{{ s.courses }}</td>
              </tr>
            </tbody>
          </table>

          <h4 class="gd-bank-h">Кто что получает</h4>
          <table class="gd-bank">
            <thead>
              <tr><th>Колледж</th><th>Сервер</th><th class="gd-num">Курсов</th><th class="gd-num">Кейсов</th></tr>
            </thead>
            <tbody>
              <tr v-for="c in CONTENT_BANK.colleges" :key="c.host + c.id">
                <td>{{ c.name }}</td>
                <td><code>{{ c.host }}</code></td>
                <td class="gd-num">{{ c.courses }}</td>
                <td class="gd-num">{{ c.cases }}</td>
              </tr>
            </tbody>
          </table>

          <h4 class="gd-bank-h">Что важно знать про эти числа</h4>
          <ul class="gd-list">
            <li v-for="c in CONTENT_BANK.caveats" :key="c">{{ c }}</li>
          </ul>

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

          <h3>Известные дефекты</h3>
          <p>
            Найдено сплошным аудитом кода. Это не ограничения замысла, а то, что
            может привести к потере или подмене данных. Исправленное отсюда убирается.
          </p>
          <div v-for="d in DEFECTS" :key="d.area" class="gd-gap">
            <div class="gd-gap-head">{{ d.area }} — {{ d.severity }}</div>
            <div class="gd-gap-files"><code>{{ d.files }}</code></div>
            <div class="gd-gap-note">{{ d.note }}</div>
          </div>

          <h3>Мёртвый код</h3>
          <p>Найдено при разборе: файлы есть, но их никто не использует.</p>
          <div v-for="d in DEAD_CODE" :key="d.files" class="gd-gap">
            <div class="gd-gap-files"><code>{{ d.files }}</code></div>
            <div class="gd-gap-note">{{ d.note }}</div>
          </div>

          <h3>Контекст стенда</h3>
          <ul class="gd-list">
            <li><b>Ветка</b> — <code>{{ CONTEXT.branch }}</code></li>
            <li>{{ CONTEXT.size }}</li>
            <li>{{ CONTEXT.mode }}</li>
            <li>{{ CONTEXT.backend }}</li>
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
import { reactive, ref } from 'vue'
import { PIPELINE_STAGES } from '@/utils/generatedContent'
import { NOTE_KINDS } from '@/utils/lessonNotes'
import { CAPABILITIES, CONTENT_BANK, CONTEXT, DEAD_CODE, DEFECTS, NEXT, NOT_REVIEWED, STATUS } from '@/docs/projectState'
import { BANK_TESTS } from '@/docs/contentBankTests'

defineEmits(['close'])

const SECTIONS = [
  { id: 'map', label: 'Обзор' },
  { id: 'docs', label: 'Курс из документов' },
  { id: 'pptx', label: 'Курс из презентации' },
  { id: 'plan', label: 'Программа и расписание' },
  { id: 'markup', label: 'Разметка материала' },
  { id: 'bank', label: 'Банк контента' },
  { id: 'real', label: 'Состояние проекта' },
]
const active = ref('map')

// Раскрытые разделы банка. Состав раздела показываем по клику, а не сразу:
// в самом большом 208 кейсов, развёрнутые списки сделали бы таблицу
// нечитаемой ради данных, которые нужны точечно.
const openSections = reactive({})
const toggleSection = (name) => { openSections[name] = !openSections[name] }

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
    id: 'program', title: 'Программа',
    what: 'Строит дерево «блок → тема → компетенция» и раскладывает темы по блокам и лекторам. '
      + 'На одном экране с этим — группы (даты по-настоящему считаются) и расписание.',
    input: 'контент-банк', output: 'программа из блоков и лекций',
  },
  {
    id: 'schedule', title: 'Построение расписания',
    what: 'Раскладывает программу по календарю: лекторы, отпуска, шаблон недели, кабинеты, резервные дни. '
      + 'Вкладка внутри экрана «Программа», не отдельная страница.',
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
.gd-flow{display:grid; gap:12px;}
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
.gd-chip{display:inline-block; padding:2px 9px; border-radius:999px; font-size:11.5px; font-weight:600;}
.gd-chip.k-prog{background:var(--accent-soft); color:var(--accent-ink);}
.gd-chip.k-rec{background:var(--ok-soft); color:var(--ok-ink);}
.gd-chip.k-sched{background:var(--warn-soft); color:var(--warn-ink);}
.gd-chip.k-content{background:var(--pending-soft); color:var(--ink-soft);}
.gd-h-ok{color:var(--ok-ink) !important;}
.gd-h-warn{color:var(--warn-ink) !important;}
.gd-ok li::marker{color:var(--ok);}
.gd-warn li::marker{color:var(--warn);}
.gd-legend{display:flex; flex-direction:column; gap:8px; margin-bottom:18px;
  padding:14px 16px; border-radius:var(--r-md); background:var(--surface-2); border:1px solid var(--line);}
.gd-legend-item{display:flex; align-items:baseline; gap:10px; font-size:12.5px; color:var(--ink-soft); line-height:1.5;}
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

/* Банк контента: сводка и две таблицы. Числа моноширинные и выровнены по
   правому краю — их сравнивают между строками, а не читают как текст. */
.gd-bank-tot{
  margin:10px 0 14px; padding:12px 14px; border-radius:10px;
  background:var(--surface-2); border:1px solid var(--line);
}
.gd-bank-num{font-size:15px; color:var(--ink);}
.gd-bank-num b{font-size:22px; font-variant-numeric:tabular-nums;}
.gd-bank-sub{margin-top:4px; font-size:13px; color:var(--ink-2); font-variant-numeric:tabular-nums;}
.gd-bank-note{margin-top:8px; font-size:12.5px; line-height:1.55; color:var(--ink-2);}
.gd-bank-h{margin:18px 0 6px; font-size:14px; color:var(--ink);}
table.gd-bank{
  width:100%; border-collapse:collapse; margin:6px 0 4px;
  font-size:13px; display:block; overflow-x:auto;
}
table.gd-bank th, table.gd-bank td{
  padding:7px 10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top;
}
table.gd-bank th{font-size:12px; color:var(--ink-2); font-weight:600; white-space:nowrap;}
table.gd-bank td.gd-num, table.gd-bank th.gd-num{text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap;}
.gd-bank-src{font-size:12px; color:var(--ink-2); line-height:1.5;}
.gd-bank-lead{margin:2px 0 6px; font-size:12.5px; line-height:1.55; color:var(--ink-2);}
/* Ноль «колледжам» приглушён: это не ошибка и не пробел, а нормальное
   состояние — раздел принадлежит другому заказчику. */
table.gd-bank td.gd-zero{color:var(--ink-3, var(--ink-2)); opacity:.55;}
table.gd-bank tr.gd-bank-sum td{border-top:2px solid var(--line); border-bottom:none; font-weight:600;}

/* Раскрытие состава раздела */
tr.gd-bank-row{cursor:pointer;}
tr.gd-bank-row:hover td{background:var(--surface-2);}
.gd-caret{
  display:inline-block; width:12px; margin-right:6px; color:var(--ink-2);
  transition:transform .12s ease;
}
.gd-caret.open{transform:rotate(90deg);}
tr.gd-bank-detail td{background:var(--surface-2); padding:0;}
.gd-tests{max-height:320px; overflow-y:auto; padding:8px 10px 10px 28px;}
.gd-test{
  display:flex; gap:10px; align-items:baseline;
  padding:4px 0; border-bottom:1px solid var(--line); font-size:12.5px;
}
.gd-test:last-child{border-bottom:none;}
.gd-test-id{
  flex:0 0 auto; min-width:84px; font-size:11.5px; color:var(--ink-2);
  font-variant-numeric:tabular-nums;
}
.gd-test-name{flex:1 1 auto; line-height:1.45;}
.gd-test-flag{
  flex:0 0 auto; padding:1px 7px; border-radius:999px; font-size:11px;
  background:var(--ok-soft, var(--surface)); color:var(--ok-ink, var(--ink-2));
  border:1px solid var(--line);
}
</style>
