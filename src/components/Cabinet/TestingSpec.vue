<template>
  <div class="cab gd-overlay" @click.self="$emit('close')">
    <div class="gd-panel" role="dialog" aria-label="ТЗ тестировщику">
      <header class="gd-head">
        <div>
          <div class="gd-kicker">Служебная панель · Q + W + D</div>
          <h2>ТЗ тестировщику</h2>
        </div>
        <button class="gd-close" title="Закрыть" @click="$emit('close')">✕</button>
      </header>

      <nav class="gd-nav">
        <button
          class="gd-nav-item"
          :class="{ active: active === 'intro' }"
          @click="active = 'intro'"
        >С чего начать</button>
        <button
          v-for="s in SUITES"
          :key="s.id"
          class="gd-nav-item"
          :class="{ active: active === s.id }"
          @click="active = s.id"
        >{{ s.role }}</button>
        <button
          class="gd-nav-item"
          :class="{ active: active === 'known' }"
          @click="active = 'known'"
        >Не баги</button>
        <button
          class="gd-nav-item"
          :class="{ active: active === 'recheck' }"
          @click="active = 'recheck'"
        >Перепроверить</button>
      </nav>

      <div class="gd-body">
        <!-- ─────────── С чего начать ─────────── -->
        <section v-if="active === 'intro'">
          <p class="gd-lead">{{ INTRO.what }}</p>
          <ul class="gd-list">
            <li>{{ INTRO.where }}</li>
            <li>{{ INTRO.data }}</li>
            <li>{{ INTRO.browsers }}</li>
          </ul>

          <h3>Статус каждого кейса</h3>
          <p>
            У каждого сценария — статус функциональности, которую он проверяет,
            и строка «почему» под заголовком. Без обоснования статус не бывает
            выше «по коду».
          </p>
          <div class="gd-legend">
            <span v-for="st in STATUS_LIST" :key="st.key" class="gd-legend-item">
              <span class="gd-status" :class="'s-' + st.tone">{{ st.label }}</span>
              <span>{{ st.meaning }}</span>
            </span>
          </div>

          <h3>Порядок прогона</h3>
          <p>
            Роли связаны: куратор готовит контент, преподаватель выдаёт задание,
            студент его получает. Поэтому проходить по порядку — куратор, затем
            преподаватель, затем студент — и <b>в одной вкладке, без перезагрузки</b>:
            файлы живут в памяти страницы.
          </p>
          <ol class="gd-ol">
            <li v-for="s in SUITES" :key="s.id"><b>{{ s.role }}</b> — {{ s.goal }}</li>
          </ol>

          <h3>Как сообщать о найденном</h3>
          <ul class="gd-list">
            <li v-for="r in REPORTING" :key="r">{{ r }}</li>
          </ul>

          <p class="gd-note">
            Что именно в проекте работает по-настоящему, а что воспроизводит
            поведение — в соседней панели: зажмите <b>Q + W + E</b>, раздел
            «Состояние проекта». Полезно посмотреть до начала. А раздел
            «Перепроверить» в этой панели — то, что найдено при разборе, но
            не проверено до конца: часть требует боевого бэкенда, часть —
            расхождение, о котором нужно решение человека.
          </p>
        </section>

        <!-- ─────────── Наборы кейсов ─────────── -->
        <section v-for="s in SUITES" v-show="active === s.id" :key="s.id">
          <p class="gd-lead">{{ s.goal }}</p>

          <div v-for="c in s.cases" :key="c.n" class="ts-case">
            <div class="ts-case-head">
              <span class="ts-num">{{ c.n }}</span>
              <h4>{{ c.title }}</h4>
              <span v-if="c.status" class="gd-status" :class="'s-' + STATUS[c.status].tone">{{ STATUS[c.status].label }}</span>
            </div>
            <p v-if="c.basis" class="ts-basis"><b>почему</b> {{ c.basis }}</p>

            <div class="ts-col">
              <div class="ts-label">Шаги</div>
              <ol class="ts-steps">
                <li v-for="(st, i) in c.steps" :key="i">{{ st }}</li>
              </ol>
            </div>

            <div class="ts-col">
              <div class="ts-label">Ожидаемо</div>
              <ul class="ts-expect">
                <li v-for="(ex, i) in c.expect" :key="i">{{ ex }}</li>
              </ul>
            </div>

            <div v-if="c.note" class="ts-note">{{ c.note }}</div>
          </div>
        </section>

        <!-- ─────────── Известные ограничения ─────────── -->
        <section v-if="active === 'known'">
          <p class="gd-lead">
            Это поведение стенда, а не дефекты. Заводить их не нужно — список
            затем и существует, чтобы не тратить на них время.
          </p>
          <div v-for="k in KNOWN" :key="k.t" class="ts-known">
            <div class="ts-known-t">{{ k.t }}</div>
            <div class="ts-known-d">{{ k.d }}</div>
          </div>
        </section>

        <!-- ─────────── Перепроверить ─────────── -->
        <section v-if="active === 'recheck'">
          <p class="gd-lead">
            Здесь — не «так и задумано», а «не удалось убедиться до конца».
            Часть пунктов требует доступа к боевому бэкенду, которого у этого
            стенда нет; часть — расхождение, найденное при разборе, где неясно,
            чей это баг: демо-фикстуры или самого приложения. Заводить дефект
            по каждому пункту не нужно, но перепроверять их отдельно — нужно.
          </p>
          <div v-for="r in RECHECK" :key="r.area" class="ts-recheck">
            <div class="ts-recheck-t">{{ r.area }}</div>
            <div class="ts-recheck-file"><code>{{ r.file }}</code></div>
            <p class="ts-recheck-row"><b>что найдено</b> {{ r.found }}</p>
            <p class="ts-recheck-row"><b>что перепроверить</b> {{ r.question }}</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { INTRO, KNOWN, RECHECK, REPORTING, SUITES } from '@/docs/testPlan'
import { STATUS } from '@/docs/projectState'

defineEmits(['close'])
const active = ref('intro')
const STATUS_LIST = Object.values(STATUS)
</script>

<style scoped>
.ts-case{
  padding:16px 18px; margin-bottom:12px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line);
}
.ts-case-head{display:flex; align-items:center; gap:10px; margin-bottom:12px;}
.ts-case-head h4{margin:0; font-size:14.5px; font-weight:600; color:var(--ink);}
.ts-num{
  flex:0 0 auto; padding:2px 9px; border-radius:6px;
  background:var(--accent-soft); color:var(--accent-ink);
  font-family:var(--mono); font-size:11px; font-weight:700;
}
.ts-col{margin-bottom:10px;}
.ts-col:last-of-type{margin-bottom:0;}
.ts-label{
  font-family:var(--mono); font-size:9.5px; letter-spacing:.09em; text-transform:uppercase;
  color:var(--ink-faint); font-weight:600; margin-bottom:5px;
}
.ts-steps, .ts-expect{margin:0; padding-left:20px; display:flex; flex-direction:column; gap:5px;}
.ts-steps li, .ts-expect li{font-size:13px; line-height:1.55; color:var(--ink-soft);}
.ts-steps li::marker{color:var(--ink-faint);}
.ts-expect{list-style:none; padding-left:0;}
.ts-expect li{position:relative; padding-left:20px;}
.ts-expect li::before{
  content:"✓"; position:absolute; left:2px; top:0;
  color:var(--ok); font-size:12px; font-weight:700;
}
.ts-note{
  margin-top:10px; padding:10px 12px; border-radius:var(--r-md);
  background:var(--warn-soft); border:1px solid var(--warn-line);
  font-size:12.5px; line-height:1.55; color:var(--warn-ink);
}
.ts-known{
  padding:14px 16px; margin-bottom:10px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line); border-left:3px solid var(--pending);
}
.ts-known-t{font-size:14px; font-weight:600; color:var(--ink); margin-bottom:5px;}
.ts-known-d{font-size:13px; line-height:1.6; color:var(--ink-soft);}

.gd-legend{display:flex; flex-direction:column; gap:8px; margin-bottom:18px;
  padding:14px 16px; border-radius:var(--r-md); background:var(--surface-2); border:1px solid var(--line);}
.gd-legend-item{display:flex; align-items:baseline; gap:10px; font-size:12.5px; color:var(--ink-soft); line-height:1.5;}

.ts-case-head h4{flex:0 1 auto;}
.ts-basis{
  margin:0 0 12px; font-size:12.5px; line-height:1.55; color:var(--ink-soft);
}
.ts-basis b{color:var(--ink); font-weight:600;}

.ts-recheck{
  padding:14px 16px; margin-bottom:10px; border-radius:var(--r-md);
  background:var(--surface); border:1px solid var(--line); border-left:3px solid var(--warn);
}
.ts-recheck-t{font-size:14px; font-weight:600; color:var(--ink); margin-bottom:5px;}
.ts-recheck-file{margin-bottom:8px;}
.ts-recheck-file code{
  font-family:var(--mono); font-size:11.5px; color:var(--ink-faint);
}
.ts-recheck-row{margin:0 0 6px; font-size:13px; line-height:1.6; color:var(--ink-soft);}
.ts-recheck-row:last-child{margin-bottom:0;}
.ts-recheck-row b{color:var(--ink); font-weight:600;}
</style>
