/**
 * История прохождения темы: из шагов адаптивной последовательности делается
 * плоский список пунктов и подписи к ним.
 *
 * Вынесено из компонента, чтобы это можно было прогнать тестами: логика
 * «что считать текущим и чем закрыта тема» живая и легко ломается.
 */

/**
 * Пункты истории: кейс темы и его доработки, по которым есть попытки, плюс та
 * доработка, которую человеку предстоит пройти прямо сейчас.
 */
export function buildHistoryItems(sequence) {
  const items = []
  for (const step of (sequence || []).filter((s) => s.kind === 'test')) {
    const remedials = step.remedialItems || []
    // Провалив кейс темы, дальше человек идёт по доработке, а не по проваленному
    // тесту. На втором круге — по тому кейсу, что предложен к пересдаче (если это
    // сам кейс темы, текущим остаётся он).
    const activeRemedial = remedials.find((r) => !r.done)
      || (step.retryTestId != null
        ? remedials.find((r) => Number(r.test_id) === Number(step.retryTestId))
        : null)
      || null
    const stepIsCurrent = Boolean(step.unlocked && !step.done && !activeRemedial)

    if (step.firstPercent != null) {
      items.push({ ...step, remedial: false, isCurrent: stepIsCurrent })
    }

    for (const r of remedials) {
      const isActive = Boolean(activeRemedial && activeRemedial.test_id === r.test_id)
      // В историю попадает только то, что человек действительно проходил.
      // Раньше сюда пролезала активная доработка без единой попытки: она висела
      // в «Истории» со статусом «Ожидает» и кнопкой «Пройти», дублируя вкладку
      // «Активный» — да ещё и не тем кейсом, который там на самом деле открыт.
      if (r.firstPercent == null) continue
      items.push({
        ...r,
        index: step.index,
        pass_threshold: step.pass_threshold,
        remedial: true,
        isCurrent: Boolean(isActive && step.unlocked && !step.done),
      })
    }
  }
  return items
}

/** Для доработки «зачтена» — это passed; done у неё значит лишь «уже использована». */
export function isPassed(item) {
  return item.remedial ? Boolean(item.passed) : Boolean(item.done)
}

export function isCurrentStep(item) {
  return Boolean(item.isCurrent)
}

export function itemClass(item) {
  if (isPassed(item)) return 'history-item--done'
  if (isCurrentStep(item)) return 'history-item--current'
  if (!item.unlocked) return 'history-item--locked'
  return ''
}

export function markerIcon(item) {
  if (isPassed(item)) return '✓'
  if (isCurrentStep(item)) return '▶'
  return '◯'
}

export function statusClass(item) {
  if (isPassed(item)) return 'status--done'
  if (isCurrentStep(item)) return 'status--current'
  if (item.firstPercent != null) return 'status--failed'
  return 'status--locked'
}

export function statusText(item) {
  if (isPassed(item)) return 'Пройден'
  if (isCurrentStep(item)) return 'Текущий'
  if (item.firstPercent != null) return 'Не пройден'
  return 'Ожидает'
}

/**
 * «Заново» — только про сданный тест. Если он открыт, но не сдан, человек идёт
 * проходить его, а не перепроходить.
 */
export function retakeLabel(item) {
  return isPassed(item) ? 'Пройти заново' : 'Пройти'
}

export function scoreColor(item) {
  if (item.pass_threshold == null) return 'var(--success)'
  return item.firstPercent >= item.pass_threshold ? 'var(--success)' : 'var(--destructive)'
}

/**
 * Чем закрыт пункт, если первая попытка порог не взяла: другим кейсом темы
 * («по доработке») или собственной пересдачей на втором круге.
 */
export function creditNote(item) {
  if (!isPassed(item) || item.firstPercent == null) return null
  if (item.pass_threshold != null && item.firstPercent >= Number(item.pass_threshold)) return null
  const n = Number(item.passAttempt) || 0
  if (n > 1) return `Зачтён с ${n}-й попытки.`
  if (item.remedial) return null
  return 'Зачтён по доработке.'
}

/**
 * Единое округление процента — до десятых. Раньше «История» округляла до целых,
 * а «Мои результаты» показывали десятые, и одно и то же прохождение выглядело
 * как два разных результата.
 */
export function formatPercent(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return n.toFixed(1)
}

export function itemDescription(item) {
  const thr = item.pass_threshold ?? '—'
  if (item.firstPercent == null) {
    return `Пройдите доработку, чтобы закрыть тему (требуется ${thr}%)`
  }
  const pct = formatPercent(item.firstPercent)
  // Пункт мог закрыться не первой попыткой — тогда «Пройден» при низком проценте
  // не загадка.
  const credit = creditNote(item)
  if (credit) return `${credit} Первая попытка: ${pct}%`
  if (isPassed(item)) return `Первая попытка: ${pct}% (требовалось ${thr}%)`
  // Второй круг: все кейсы темы провалены, и тупика быть не должно — говорим,
  // чем тема закрывается теперь.
  if (item.secondRound && isCurrentStep(item)) {
    return `Пересдайте любой кейс темы выше ${thr}% — тема закроется. Первая попытка: ${pct}%`
  }
  return `Первая попытка: ${pct}% (требуется ${thr}%)`
}

/**
 * Пометка о пересдачах. Показывает лучший результат и номер попытки, на которой
 * он получен, и прямо говорит, что в зачёт идёт первая, — иначе непонятно, почему
 * «100%» не открыли следующий шаг. На втором круге такой оговорки нет: там зачёт
 * даёт любая пересдача выше порога.
 */
export function retryNote(item) {
  const attempts = Number(item.attempts) || 0
  if (attempts < 2 || item.bestPercent == null) return null
  const best = formatPercent(item.bestPercent)
  const first = item.firstPercent != null ? formatPercent(item.firstPercent) : null
  const nth = Number(item.bestAttempt) || attempts
  // Пересдача выше порога, которая не пошла в зачёт, — значит, она была сделана
  // до того, как человек прошёл все кейсы темы. Без этой оговорки экран выглядит
  // сломанным: результат взял порог, а тема не закрылась.
  if (
    item.secondRound &&
    !isPassed(item) &&
    item.pass_threshold != null &&
    best >= Number(item.pass_threshold)
  ) {
    return `С ${nth}-й попытки — ${best}%, но эта пересдача была до конца темы — в зачёт не идёт.`
  }
  const credited = item.secondRound ? '' : ' В зачёт идёт первая попытка.'
  if (first != null && best <= first) {
    return `Ещё ${plural(attempts - 1)}, результат не улучшен.${credited}`
  }
  return `С ${nth}-й попытки — ${best}%.${credited}`
}

export function plural(n) {
  const forms = ['попытка', 'попытки', 'попыток']
  const mod100 = n % 100
  const mod10 = n % 10
  const form = mod100 >= 11 && mod100 <= 14 ? 2 : mod10 === 1 ? 0 : mod10 >= 2 && mod10 <= 4 ? 1 : 2
  return `${n} ${forms[form]}`
}
