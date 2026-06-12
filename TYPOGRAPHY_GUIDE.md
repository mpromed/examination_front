# 📝 Типографический Гайд — Адаптивное Обучение

Обновлён весь типографический стек платформы для максимальной читаемости, иерархии и современного вида.

## 🎯 Основные улучшения

### 1. **Google Fonts Integration**
- **Inter** — основной шрифт UI (300–800 вес)
- **JetBrains Mono** — монопространный шрифт для кода
- Оба подключены через Google Fonts CDN (безопасно и быстро)

### 2. **Расширенная Типографическая Иерархия**

#### Font Sizes (8-уровневая система)
```css
--font-size-xs:   11px  /* labels, badges */
--font-size-sm:   13px  /* small text, captions */
--font-size-base: 14px  /* body baseline */
--font-size-lg:   16px  /* base text */
--font-size-xl:   18px  /* prominent labels */
--font-size-2xl:  20px  /* subheadings */
--font-size-3xl:  24px  /* section titles */
--font-size-4xl:  28px  /* page titles */
--font-size-5xl:  32px  /* main headings */
```

#### Font Weights
```css
--font-weight-light:      300  /* hints, secondary */
--font-weight-normal:     400  /* body text */
--font-weight-medium:     500  /* emphasis */
--font-weight-semibold:   600  /* labels, buttons */
--font-weight-bold:       700  /* headings */
--font-weight-extrabold:  800  /* major headings */
```

#### Line Heights (для читаемости)
```css
--line-height-tight:      1.25  /* headings, dense */
--line-height-normal:     1.5   /* body, UI labels */
--line-height-relaxed:    1.625 /* longer text */
--line-height-loose:      1.75  /* accessibility */
```

#### Letter Spacing (для воздуха в тексте)
```css
--letter-spacing-tight:   -0.01em  /* condensed titles */
--letter-spacing-normal:   0em     /* regular */
--letter-spacing-wide:     0.025em /* UI labels */
--letter-spacing-wider:    0.05em  /* uppercase, badges */
```

### 3. **Компоненты с Обновлённой Типографией**

#### AdaptiveQueue.vue
- **Tab labels** — `semibold 16px` с `letter-spacing-wide`
- **Step numbers** — `uppercase 11px` с `tracking-wider`
- **Empty state** — `xl 16px relaxed`
- **Completion title** — `bold 28px tight`

#### AdaptiveHistory.vue
- **Summary labels** — `semibold 11px uppercase` с монопространным шрифтом
- **Summary values** — `bold 24px` в основном цвете
- **Timeline titles** — `semibold 16px` в primary
- **Timeline descriptions** — `normal 13px relaxed`
- **Status badges** — `semibold 11px uppercase`

#### TopHeader.vue
- **Platform title** — `bold 28px` с `letter-spacing-tight`
- **User name** — `medium 13px`
- **Buttons** — `semibold 13px` с `letter-spacing-wide`
- **Help popover** — `normal 13px relaxed`

### 4. **Улучшенные Тени (Shadow System)**
```css
--shadow-xs:   0 1px 2px rgba(16,24,40,0.05)      /* subtle */
--shadow-sm:   0 1px 4px rgba(16,24,40,0.06)      /* cards */
--shadow-card: 0 2px 8px rgba(16,24,40,0.08)      /* raised */
--shadow-md:   0 4px 12px rgba(16,24,40,0.1)      /* interactive */
--shadow-lg:   0 8px 24px rgba(16,24,40,0.12)     /* focus */
```

### 5. **Dark Theme Support**
Все переменные типографии работают с тёмной темой:
```
Light: #111827 (text), #F1F5F9 (bg)
Dark:  #F1F5F9 (text), #0F172A (bg)
```

## 📐 Иерархия элементов

### Заголовки (h1–h6)
```vue
<h1>Main Page Title (32px, bold, tight)</h1>
<h2>Section Heading (28px, bold, tight)</h2>
<h3>Subsection (24px, semibold, tight)</h3>
<h4>Component Title (20px, semibold)</h4>
```

### Body Text
```vue
<p>Regular paragraph (14px, normal, relaxed)</p>
<small>Smaller text (13px, normal)</small>
<code>Code snippet (11px, mono)</code>
```

### UI Labels
```vue
<span class="label">Small Label (12px, semibold, wider)</span>
<span class="badge">Status Badge (11px, bold, uppercase)</span>
```

## 🎨 Практические примеры

### ✅ Правильно
```scss
.step-title {
  font-family: var(--font-display);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-normal);
  letter-spacing: var(--letter-spacing-normal);
}
```

### ❌ Неправильно
```scss
.step-title {
  font-family: 'Arial', sans-serif;  /* Custom font */
  font-size: 18px;                   /* Hardcoded */
  font-weight: 600;                  /* Magic number */
  line-height: 1.5;                  /* Hardcoded */
}
```

## 🧪 Быстрая Проверка

После применения изменений:

1. **Откройте страницу адаптивного обучения**
2. **Проверьте вкладку "Активный":**
   - Текст заголовков должен быть **чётким и разборчивым**
   - Размеры текста должны **плавно масштабироваться**
   - Тени должны быть **лёгкими и элегантными**

3. **Проверьте вкладку "История":**
   - Числовые значения должны быть **выделены жирным**
   - Временная шкала должна иметь **хорошую читаемость**

4. **Проверьте мобильную версию (< 768px):**
   - Все текст должен оставаться **разборчивым**
   - Spacing должно **автоматически уменьшаться**

## 📱 Breakpoints & Responsive

```css
--bp-mobile:  768px   /* max-width for mobile */
--bp-tablet:  1024px  /* tablet devices */
```

Все компоненты адаптированы и используют медиа-запросы для:
- Уменьшения размеров заголовков на мобильных
- Подгонки spacing и padding
- Сохранения читаемости на всех устройствах

## 🎯 Utility Classes

Используйте готовые классы в Vue шаблонах:

```vue
<!-- Размеры -->
<span class="text-xs">Extra small</span>
<span class="text-lg">Large</span>

<!-- Вес -->
<span class="font-bold">Bold text</span>
<span class="font-light">Light text</span>

<!-- Высота строки -->
<p class="leading-relaxed">Better readability</p>

<!-- Расстояние между буквами -->
<span class="tracking-wide">Spaced out</span>
```

## 🚀 Производительность

- **Google Fonts CDN** — максимально быстрая загрузка
- **Система переменных** — минимальный CSS размер
- **Font weights optimized** — только нужные веса загружены
- **WOFF2 format** — лучшее сжатие

## 🔄 Обновление старых компонентов

При создании новых компонентов:

```scss
<style scoped lang="scss">
@import "@/styles/tokens.css";

.my-component {
  font-family: var(--font-ui);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-normal);
  line-height: var(--line-height-normal);
  letter-spacing: var(--letter-spacing-normal);
}

.my-heading {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}
</style>
```

## 📚 Дополнительные ресурсы

- **Design Tokens:** `/src/styles/tokens.css`
- **JSON Export:** `/src/styles/tokens.json`
- **Figma:** Все токены соответствуют Figma дизайну
- **Accessibility:** Все размеры соответствуют WCAG 2.1

---

**Последнее обновление:** 10 июня 2026  
**Версия типографии:** 2.0 (Premium)  
**Стабильность:** ✅ Production-ready
