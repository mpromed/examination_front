/**
 * Служебный аккорд Q + W + E — открывает панель с описанием генераций.
 *
 * Аккорд, а не последовательность: три клавиши должны быть зажаты одновременно,
 * случайно набрать такое в тексте нельзя. Слушаем event.code, а не key —
 * тогда сочетание работает и в русской раскладке (там это Й, Ц, У), и при
 * включённом Caps Lock.
 *
 * Пока фокус в поле ввода, аккорд не срабатывает: куратор набирает названия
 * файлов и заметки, и «qwe» внутри слова не должно ничего открывать.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const CHORD = ['KeyQ', 'KeyW', 'KeyE']

export function useSecretPanel() {
  const open = ref(false)
  const pressed = new Set()

  const isTyping = (el) =>
    el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)

  const onDown = (e) => {
    if (e.repeat || isTyping(e.target)) return
    if (!CHORD.includes(e.code)) return
    pressed.add(e.code)
    if (CHORD.every((c) => pressed.has(c))) {
      open.value = true
      pressed.clear()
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

  return { open }
}
