# Лабораторная работа 20 - Телефонный справочник

## Описание

Веб-приложение для управления телефонным справочником на **Express** с шаблонизатором **Express-Handlebars**. Интерфейс оформлен в виде окна браузера (по заданию).

### Быстрый старт
```bash
npm install
npm start
```
Откройте `http://localhost:3000` в браузере.

## Структура проекта

```
Lab20/
├── app.js                    # Express-сервер
├── package.json
├── data.json                 # Данные справочника
├── views/
│   ├── layouts/
│   │   └── main.handlebars   # Общий макет (layout)
│   ├── partials/
│   │   └── contact-row.handlebars  # Partial-view для строки контакта
│   ├── index.handlebars      # GET:/
│   ├── add.handlebars        # GET:/Add
│   └── update.handlebars     # GET:/Update
└── public/
    ├── css/style.css
    └── js/script.js
```

## Запуск

```bash
npm install
npm start
```
Или в режиме разработки: `npm run dev` (nodemon).

Приложение доступно по адресу: `http://localhost:3000`

## Функциональность

- **GET:/** — главная: список контактов (кнопки-строки `<a>`), кнопка «Добавить».
- **GET:/Add** — форма добавления: строки-кнопки заблокированы, форма с полями Имя/Телефон, кнопки «Добавить» и «Отказаться» (helper).
- **GET:/Update** — форма редактирования: строки заблокированы, форма с кнопками «Изменить», «Удалить», «Отказаться». При вводе в поле кнопка «Удалить» блокируется (JS).
- **POST:/Add**, **POST:/Update**, **POST:/Delete** — сохранение в `data.json`, редирект на GET:/.

## Технические детали

### Использованные технологии
- **Express** — HTTP-сервер и маршрутизация
- **Express-Handlebars** — шаблоны (layout, partials, helpers)
- **body-parser** — разбор тела POST-запросов
- **express.static** — раздача статических файлов (CSS, JS)

### Соответствие заданию
- Модуль **EXPRESS**
- Модуль **EXPRESS-HANDLEBARS**
- Общий **макет** (layout) для всех форм
- **Partial-view** для кнопок-строк (`contact-row.handlebars`)
- **Helper** для кнопки «Отказаться» (`cancelButton`)
- Теги `<a>` для кнопок-строк и «Отказаться»
- Теги `<form>/<input>/<button>` для форм
- Данные в JSON-файле в корне приложения

## HTTP-запросы

| Метод | Путь | Описание |
|-------|------|----------|
| GET | / | Форма GET:/ (список + Добавить) |
| GET | /Add | Форма GET:/Add |
| GET | /Update?id={id} | Форма GET:/Update |
| POST | /Add | Добавить контакт, ответ — форма GET:/ |
| POST | /Update | Изменить контакт, ответ — форма GET:/ |
| POST | /Delete | Удалить контакт, ответ — форма GET:/ |

## Структура данных (data.json)

```json
{
  "contacts": [
    { "id": "1", "name": "Петров В.В.", "phone": "22233344" }
  ]
}
```
# PSKP20
