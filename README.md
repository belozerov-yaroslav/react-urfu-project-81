# Генератор форм на TypeScript

[![hexlet-check](https://github.com/belozerov-yaroslav/react-urfu-project-81/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/belozerov-yaroslav/react-urfu-project-81/actions)
[![Quality](https://github.com/belozerov-yaroslav/react-urfu-project-81/actions/workflows/quality.yml/badge.svg)](https://github.com/belozerov-yaroslav/react-urfu-project-81/actions/workflows/quality.yml)

Библиотека, с помощью которой удобно создавать формы в шаблонах сайтов. Она заметно сокращает код описания формы за счет автоматической обработки ошибок и различных контролов.

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/100lcl

## Стек

- TypeScript
- Oxlint и Oxfmt
- Vitest

## Установка

Готовый пакет можно использовать в Node.js 20. Для разработки используйте Node.js 24 и Make, как в GitHub Actions.

```bash
git clone https://github.com/belozerov-yaroslav/react-urfu-project-81.git
cd react-urfu-project-81
npm ci
npm run build
```

## Использование

```ts
import HexletCode, { Tag } from '@hexlet/code';

const template = { name: 'rob', job: 'hexlet', gender: 'm' };
const form = HexletCode.formFor(template, { method: 'post', url: '/users' }, (f) => {
  f.input('name');
  f.input('job', { as: 'textarea' });
  f.submit('Wow');
});

console.log(form);
console.log(new Tag('label', { for: 'email' }, 'Email').toString());
```

`Tag` экранирует значения атрибутов. Третий аргумент принимает готовый HTML для содержимого парного тега.
`formFor` также экранирует значения полей формы. По умолчанию форма использует `action="#"` и `method="get"`.

Чтобы использовать пакет в другом проекте, выполните `npm pack` и установите созданный архив командой `npm install /путь/к/hexlet-code-1.0.0.tgz`.

## Проверки

```bash
make lint
make test
make test-coverage
```

`make lint` проверяет код и форматирование. Чтобы применить форматирование, запустите `make format`.
`make test-coverage` запускает тесты, сохраняет HTML-отчёт в `coverage/index.html` и завершает работу с ошибкой, если покрытие строк, ветвей, функций или инструкций ниже 80%.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
