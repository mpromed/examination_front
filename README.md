# examination_front

## Документация проекта

**Состояние проекта — `src/docs/projectState.js`.** Это единственный источник
правды о том, что и как работает: у каждого механизма указан статус
(`работает` / `с ограничением` / `имитация`), как он устроен и **чем это
проверено**. Правило файла: нечего написать в `verified` — статус не выше
`partial`; формулировки «работает» и «настоящее» без указания проверки
не допускаются.

Тот же файл рендерит служебная панель в приложении: **зажмите Q + W + E**
на любом экране.

**ТЗ для тестировщика — `src/docs/testPlan.js`**, открывается аккордом
**Q + W + D**: кейсы по ролям, что проверять и что должно получиться,
плюс раздел известных ограничений стенда, которые заводить как дефекты
не нужно. Правило то же: сценариев на несуществующую функциональность
в файле быть не должно. Документация и то, что видит человек на экране, не могут
разойтись — источник один.

При изменении поведения правим `projectState.js` в том же коммите, что и код.

---


This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```
