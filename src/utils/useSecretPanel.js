/**
 * Служебные аккорды: несколько сочетаний на один слушатель.
 *
 *   Q + W + E — как устроены генерации и состояние проекта
 *   Q + W + D — ТЗ тестировщику
 *
 * Аккорд, а не последовательность: клавиши должны быть зажаты одновременно,
 * случайно набрать такое в тексте нельзя. Слушаем event.code, а не key —
 * тогда сочетания работают и в русской раскладке (там это Й, Ц, У и В),
 * и при включённом Caps Lock.
 *
 * Пока фокус в поле ввода, аккорды не срабатывают: куратор набирает названия
 * файлов и тексты заданий, и «qwe» внутри слова не должно ничего открывать.
 *
 * Сочетания делят префикс Q+W, поэтому проверяем их по полному совпадению
 * набора зажатых клавиш — иначе Q+W+E+D открыло бы обе панели сразу.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const CHORDS = {
  docs: ['KeyQ', 'KeyW', 'KeyE'],
  tests: ['KeyQ', 'KeyW', 'KeyD'],
}
const ALL_KEYS = [...new Set(Object.values(CHORDS).flat())]

export function useSecretPanels() {
  const active = ref(null) // null | 'docs' | 'tests'
  const pressed = new Set()

  const isTyping = (el) =>
    el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)

  const onDown = (e) => {
    if (e.repeat || isTyping(e.target)) return
    if (!ALL_KEYS.includes(e.code)) return
    pressed.add(e.code)
    for (const [name, chord] of Object.entries(CHORDS)) {
      if (chord.length === pressed.size && chord.every((c) => pressed.has(c))) {
        active.value = name
        pressed.clear()
        return
      }
    }
  }
  const onUp = (e) => pressed.delete(e.code)
  // Уходя со вкладки, клавиши «залипли» бы в зажатом состоянии.
  const reset = () => pressed.clear()

  onMounted(() => {
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', reset)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onDown)
    window.removeEventListener('keyup', onUp)
    window.removeEventListener('blur', reset)
  })

  return { active }
}
