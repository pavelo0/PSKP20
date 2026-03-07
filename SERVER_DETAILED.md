# Детальный разбор файла сервера (app.js)

Построчное и поблочное объяснение: что делает каждая строка, какие методы Express за что отвечают и как всё связано.

---

## 1. Подключение модулей (строки 1–5)

```javascript
const express = require('express');
const { engine } = require('express-handlebars');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
```

### require('express')

- **require()** — в Node.js загружает модуль (файл или пакет из `node_modules`) и возвращает то, что модуль экспортирует через `module.exports`.
- **express** — пакет из `npm`, даёт функцию. Обычно её вызывают: `const app = express()`. Эта функция создаёт объект приложения Express — «сервер в виде приложения», к которому мы вешаем маршруты и настройки.

### require('express-handlebars') и { engine }

- Пакет **express-handlebars** подключает Handlebars к Express.
- Экспортирует объект, у которого есть свойство **engine** — функция, которая возвращает движок шаблонов для Express.
- **Деструктуризация** `const { engine } = require('express-handlebars')` — то же, что `const hbs = require('express-handlebars'); const engine = hbs.engine;`.

### require('body-parser')

- **body-parser** — middleware, который разбирает тело HTTP-запроса (например, данные формы) и кладёт результат в **req.body**.
- Без него при `POST` с формой `req.body` будет `undefined`.

### require('fs') и require('path')

- **fs** — встроенный модуль Node.js для работы с файловой системой (чтение/запись файлов).
- **path** — встроенный модуль для работы с путями (склеивание путей, нормализация, чтобы код работал и на Windows, и на Linux/macOS).

---

## 2. Создание приложения и константы (строки 7–9)

```javascript
const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
```

### const app = express()

- Вызов **express()** создаёт объект приложения (Application).
- У этого объекта есть методы:
  - **app.get()**, **app.post()** — регистрация маршрутов;
  - **app.use()** — подключение middleware;
  - **app.set()** — настройки;
  - **app.engine()** — регистрация движка шаблонов;
  - **app.listen()** — запуск сервера на порту.
- Весь наш сервер — это настройка и использование этого объекта **app**.

### const PORT = 3000

- Порт, на котором сервер будет слушать. Адрес будет вида `http://localhost:3000`.
- На Heroku порт задаётся переменной окружения `process.env.PORT`; в коде можно написать: `const PORT = process.env.PORT || 3000`.

### const DATA_FILE = path.join(__dirname, 'data.json')

- **__dirname** — глобальная переменная в Node.js: абсолютный путь к папке, в которой лежит **текущий файл** (здесь — папка с `app.js`). Не зависит от того, из какой директории был запущен `node app.js`.
- **path.join(__dirname, 'data.json')** — склеивает путь к папке и имя файла. Результат — полный путь к `data.json` в корне проекта, например `/Users/.../Lab20/data.json`.
- Так мы всегда обращаемся к одному и тому же файлу данных, где бы ни находилась текущая рабочая директория процесса.

---

## 3. Регистрация движка шаблонов (строки 11–23)

```javascript
app.engine(
  'handlebars',
  engine({
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    defaultLayout: 'main',
    helpers: {
      cancelButton() {
        return '<a href="/" class="btn btn-cancel">Отказаться</a>';
      }
    }
  })
);
```

### app.engine(name, callback)

- **app.engine(name, callback)** — регистрирует в Express **движок шаблонов** под именем **name**.
- **name** — строка, с которой мы потом связываем расширение файлов. Мы указываем `'handlebars'`, дальше в `app.set('view engine', 'handlebars')` говорим: «движок по умолчанию — handlebars».
- **callback** — функция, которую Express вызывает при рендере: он передаёт путь к файлу шаблона и данные (контекст), движок возвращает HTML. Эту функцию как раз возвращает **engine()** из express-handlebars.

То есть: «для расширения/имени handlebars используй этот движок».

### engine({ ... }) — опции express-handlebars

В объект опций передаётся:

- **layoutsDir** — папка, где лежат макеты (layout). Макет — общая обёртка страницы (например, `main.handlebars`), внутрь которой подставляется содержимое конкретной страницы.
- **partialsDir** — папка с частичными шаблонами (partial). Partial — кусок разметки, который вставляется в другой шаблон через `{{> name}}`.
- **defaultLayout: 'main'** — по умолчанию при вызове `res.render('index', data)` страница `index` будет вставлена в макет `main` (файл `main.handlebars` из `layoutsDir`).
- **helpers** — объект с функциями-хелперами. В шаблоне можно написать `{{{cancelButton}}}` — Handlebars вызовет эту функцию и подставит возвращённую строку (HTML). Тройные скобки `{{{ }}}` нужны, чтобы HTML не экранировался.

Итог этого блока: движок Handlebars зарегистрирован, заданы папки для layout и partials, макет по умолчанию и один кастомный helper.

---

## 4. Настройки представлений (строки 24–25)

```javascript
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));
```

### app.set(name, value)

- **app.set(name, value)** — сохраняет в настройках приложения пару ключ–значение. Потом к ним можно обращаться через **app.get(name)**.
- Часть ключей Express использует сам: например, **'view engine'** и **'views'** нужны для **res.render()**.

### 'view engine' = 'handlebars'

- Говорит Express: «по умолчанию при рендере используй движок с именем **handlebars**». Тогда при `res.render('index', data)` Express будет искать файл `index.handlebars` и отдавать его движку handlebars.

### 'views' = path.join(__dirname, 'views')

- **'views'** — папка, в которой лежат шаблоны. При `res.render('index', ...)` Express ищет файл в этой папке: `views/index.handlebars`.
- Так мы явно задаём абсолютный путь к папке `views`, чтобы не зависеть от текущей рабочей директории.

---

## 4.1. Как именно подставляется layout и что такое body (важно)

Здесь часто путают: **layout**, **view** (шаблон страницы) и **partial** — разные вещи. Как они связаны.

### Где прописан главный layout

Layout задаётся **не в коде маршрута**, а в настройке движка:

- В `app.engine(..., engine({ defaultLayout: 'main', layoutsDir: path.join(__dirname, 'views/layouts') }))` мы говорим: «по умолчанию используй layout с именем **main**».
- Имя **main** без расширения. Express-handlebars ищет файл в папке **layoutsDir**, то есть в `views/layouts/`. Итоговый файл: **views/layouts/main.handlebars**.

То есть **главный layout прописан один раз** в конфиге движка через `defaultLayout: 'main'` и `layoutsDir`. В маршрутах мы его не указываем — он подставляется автоматически при каждом `res.render()`.

### Что подставляется в layout: не partial, а view

При вызове **res.render('index', { contacts })** происходит следующее:

1. **Шаблон страницы (view)** — первый аргумент: `'index'`. Express ищет файл в папке **views** (из `app.set('views', ...)`): **views/index.handlebars**.
2. Handlebars рендерит **index.handlebars** с данными `{ contacts }`. Получается кусок HTML (например, список контактов и кнопка «Добавить»).
3. Этот HTML — и есть **«тело» страницы**. Он подставляется **не как имя partial**, а как готовый результат рендера view.
4. Express-handlebars берёт **layout** (main.handlebars), находит в нём плейсхолдер **{{{body}}}** и **заменяет его** на тот самый HTML из шага 2.
5. Итоговая страница: весь main.handlebars, а вместо `{{{body}}}` — отрендеренный index.handlebars. Это и уходит в браузер.

То есть:

- **Layout** — обёртка (в нашем проекте один файл: `views/layouts/main.handlebars`). В нём есть только одно «дырка» для контента — **{{{body}}}**.
- **View** — шаблон конкретной страницы (`index`, `add`, `update`). Его мы передаём первым аргументом в **res.render('index', ...)**. Результат рендера этого view и становится содержимым **body** в layout.
- **Partial** — мелкий повторяющийся кусок (например, одна строка контакта). Он подключается **внутри view** через `{{> contact-row}}`, а не в layout. Layout не знает про partials; он знает только про **body**.

### Схема

```
res.render('index', { contacts })
        │
        ▼
┌─────────────────────────────────────────────────────────┐
│  1. Рендер VIEW: views/index.handlebars с { contacts }   │
│     → HTML_страницы (список + кнопка)                    │
└─────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────┐
│  2. Рендер LAYOUT: views/layouts/main.handlebars         │
│     В нём {{{body}}} заменяется на HTML_страницы        │
│     → полная HTML-страница                              │
└─────────────────────────────────────────────────────────┘
        │
        ▼
  Ответ клиенту (res.send этой страницы)
```

В **main.handlebars** мы нигде не пишем имя view (index/add/update). Мы пишем только **{{{body}}}**. Какое именно view подставится в body, решает маршрут: какой первый аргумент передали в **res.render('index', ...)** или **res.render('add', ...)** — такой view и рендерится, и его вывод подставляется в **body**.

### Кратко

- **Где layout:** задаётся в конфиге движка: `defaultLayout: 'main'`, файл — `views/layouts/main.handlebars`.
- **Где «внутренняя страница»:** первый аргумент **res.render('index', data)** — это имя **view** (файл `views/index.handlebars`). Его вывод и подставляется в **{{{body}}}** внутри layout. Отдельно прописывать это в layout не нужно — это делает express-handlebars по договорённости: вывод view = body.

### Зачем тогда partial

**Partial** — не «страница внутри layout», а **повторяющийся кусок разметки**. У нас один и тот же фрагмент (строка контакта: имя + телефон) нужен на всех трёх страницах, причём то как ссылка, то как заблокированный блок. Вместо копирования одного и того же HTML в каждый view мы вынесли его в **views/partials/contact-row.handlebars** и вставляем в view через `{{> contact-row this}}`. Layout к partials не обращается; partial вызывается из view (index, add, update).

### Почему кнопка «Отказаться» через helper

В задании явно сказано: «При реализации кнопки Отказаться используйте helper». Поэтому в конфиге движка задаётся функция **cancelButton()**, которая возвращает готовый HTML этой кнопки, а в шаблонах add и update пишется `{{{cancelButton}}}`. Так мы выполняем требование и заодно не дублируем разметку кнопки в двух местах.

---

## 5. Middleware (строки 26–27)

```javascript
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
```

### app.use([path,] middleware)

- **app.use()** — подключает **middleware** (промежуточную функцию) ко всем маршрутам (или к указанному префиксу пути, если первый аргумент — строка).
- Middleware — функция с сигнатурой **(req, res, next)**. Она вызывается для каждого запроса по очереди. Может:
  - изменить **req** или **res**;
  - вызвать **next()**, чтобы передать управление следующему middleware или маршруту;
  - отправить ответ (**res.send**, **res.redirect** и т.д.) и не вызывать **next()** (цепочка на этом прекращается).

Порядок вызова **app.use()** важен: запрос сначала проходит через bodyParser, потом через static.

### bodyParser.urlencoded({ extended: true })

- **body-parser** разбирает тело запроса. У него два основных метода:
  - **urlencoded()** — для данных формы с типом `application/x-www-form-urlencoded` (стандарт для HTML-форм без `enctype="multipart/form-data"`). Строка вида `name=Иван&phone=123` превращается в объект `{ name: 'Иван', phone: '123' }` и записывается в **req.body**.
  - **json()** — для JSON в теле запроса.
- **extended: true** — использовать библиотеку `qs` для разбора, что позволяет вложенные объекты. Для простых форм можно и `false`, но `true` чаще используют по умолчанию.

Без этого middleware при `POST /Add` или `POST /Update` поле **req.body** было бы пустым или undefined.

### express.static(root)

- **express.static(root)** — встроенный middleware Express. Он раздаёт **статические файлы** из папки **root**.
- Логика: для запроса, например, `GET /css/style.css` middleware проверяет, есть ли файл `public/css/style.css`. Если есть — отдаёт его (с правильным Content-Type и т.д.) и не вызывает **next()**. Если нет — вызывает **next()**, и запрос уходит дальше к маршрутам.

В результате файлы из папки `public` доступны по путям вида `/css/style.css`, `/js/script.js` и т.д. В layout мы подключаем их как `<link href="/css/style.css">` и `<script src="/js/script.js">`.

---

## 6. Функции работы с data.json (строки 29–36)

```javascript
function readData() {
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}
```

### readData()

- **fs.readFileSync(DATA_FILE, 'utf8')** — синхронно читает файл по пути **DATA_FILE** и возвращает строку (кодировка **utf8**).
- **JSON.parse(data)** — превращает строку с JSON в объект JavaScript. Ожидаемая структура: `{ contacts: [ { id, name, phone }, ... ] }`.
- Возвращаемое значение используется в маршрутах: `const data = readData(); data.contacts` — массив контактов.

### writeData(data)

- **JSON.stringify(data, null, 2)** — превращает объект в строку JSON. Второй аргумент (null) — замена при сериализации (не используем). Третий аргумент (2) — отступ в 2 пробела для читаемости файла.
- **fs.writeFileSync(DATA_FILE, ..., 'utf8')** — синхронно записывает строку в файл **DATA_FILE** в кодировке utf8.

В учебном проекте синхронные вызовы допустимы. В реальных приложениях часто используют асинхронные версии (**fs.promises** или **fs.readFile** / **fs.writeFile**) или базу данных.

---

## 7. Маршруты (routes)

Маршрут в Express — это привязка обработчика к конкретной паре **метод HTTP + путь**. Обработчик — функция **(req, res) => { ... }**.

- **req (request)** — объект запроса: URL, query-параметры, body, заголовки и т.д.
- **res (response)** — объект ответа: методы для отправки HTML, редиректа, статус-кода и т.д.

Ниже разобраны все шесть маршрутов приложения.

---

### 7.1. GET / — главная страница (строки 38–41)

```javascript
app.get('/', (req, res) => {
  const data = readData();
  res.render('index', { contacts: data.contacts });
});
```

#### app.get(path, handler)

- **app.get(path, handler)** — регистрирует обработчик только для запросов с **методом GET** и путём, совпадающим с **path**. Путь `'/'` — корень сайта.
- При совпадении вызывается **handler(req, res)**.

#### req (в этом маршруте)

- Для GET тела обычно нет. Могут быть полезны:
  - **req.url** — путь и query (например, `/` или `/Update?id=1`);
  - **req.query** — разобранные query-параметры (для `/Update?id=1` будет `req.query.id === '1'`).

#### res.render(view, [locals])

- **res.render(view, locals)** — вызывает зарегистрированный движок шаблонов (handlebars), передаёт ему:
  - имя шаблона **view** — `'index'` → файл `views/index.handlebars`;
  - объект **locals** — контекст для шаблона: `{ contacts: data.contacts }`.
- Движок подставляет контекст в шаблон, вставляет результат в макет (layout) и отправляет готовый HTML клиенту. Статус по умолчанию — 200.

Итого: при запросе `GET /` мы читаем контакты из JSON и отдаём страницу со списком (шаблон `index` с массивом `contacts`).

---

### 7.2. GET /Add — форма добавления (строки 43–46)

```javascript
app.get('/Add', (req, res) => {
  const data = readData();
  res.render('add', { contacts: data.contacts, disabled: true });
});
```

- Путь — **/Add** (регистр важен: это не `/add`).
- Рендерим шаблон **add** с данными: **contacts** — список контактов (для отображения списка на странице), **disabled: true** — чтобы в partial строки контактов отображались как заблокированные (не ссылки), как требует задание.

---

### 7.3. POST /Add — добавление контакта (строки 47–57)

```javascript
app.post('/Add', (req, res) => {
  const data = readData();
  const newContact = {
    id: String(Date.now()),
    name: req.body.name,
    phone: req.body.phone
  };
  data.contacts.push(newContact);
  writeData(data);
  res.redirect('/');
});
```

#### app.post(path, handler)

- Обработчик вызывается только для запросов **POST** на путь **/Add**. Обычно такие запросы отправляет форма со страницы GET /Add (method="POST", action="/Add").

#### req.body

- **req.body** — объект с полями формы. Появляется благодаря **bodyParser.urlencoded()**. Поля `<input name="name">` и `<input name="phone">` дают **req.body.name** и **req.body.phone**.

#### newContact и id

- **id: String(Date.now())** — уникальный идентификатор на основе текущего времени (миллисекунды). В учебном проекте достаточно; в реальных часто используют UUID или id из БД.

#### writeData(data)

- Добавляем новый контакт в **data.contacts** и перезаписываем файл **data.json**.

#### res.redirect([status,] path)

- **res.redirect(path)** — отправляет ответ с кодом **302** (по умолчанию) и заголовком **Location: path**. Браузер делает новый запрос на указанный URL.
- **res.redirect('/')** — перенаправление на главную. После добавления контакта пользователь снова видит список (GET /).

---

### 7.4. GET /Update — форма редактирования (строки 59–70)

```javascript
app.get('/Update', (req, res) => {
  const data = readData();
  const contactId = req.query.id;
  const contact = data.contacts.find(c => c.id === contactId);
  if (!contact) return res.redirect('/');
  res.render('update', {
    contacts: data.contacts,
    selectedContact: contact,
    disabled: true
  });
});
```

#### req.query

- **req.query** — объект с query-параметрами из URL. Для запроса **GET /Update?id=3** будет **req.query.id === '3'**. Так мы понимаем, какой контакт редактировать.

#### data.contacts.find()

- **find(c => c.id === contactId)** — находит первый элемент массива, для которого условие истинно. Если контакт с таким **id** не найден, **contact** будет **undefined**.

#### Защита от неверного id

- **if (!contact) return res.redirect('/');** — если id нет в справочнике, не рендерим форму обновления, а сразу перенаправляем на главную.

#### res.render('update', { ... })

- Шаблон **update** получает:
  - **contacts** — список (для отображения заблокированных строк);
  - **selectedContact** — контакт, который редактируем (поля формы заполняются из него);
  - **disabled: true** — строки списка снова отображаются как заблокированные.

---

### 7.5. POST /Update — сохранение изменений (строки 72–82)

```javascript
app.post('/Update', (req, res) => {
  const data = readData();
  const contactId = req.body.id;
  const idx = data.contacts.findIndex(c => c.id === contactId);
  if (idx !== -1) {
    data.contacts[idx].name = req.body.name;
    data.contacts[idx].phone = req.body.phone;
    writeData(data);
  }
  res.redirect('/');
});
```

#### req.body в POST

- В форме редактирования есть скрытое поле `<input type="hidden" name="id" value="...">` и поля **name**, **phone**. После отправки формы в **req.body** попадают **id**, **name**, **phone**.

#### findIndex

- **findIndex(c => c.id === contactId)** — индекс элемента с данным **id**. Если не найден — **-1**.

#### Обновление и запись

- Если контакт найден (**idx !== -1**), обновляем у него **name** и **phone**, затем вызываем **writeData(data)**.
- **res.redirect('/')** выполняется в любом случае — пользователь возвращается на главную (если id не найден, изменения просто не сохранятся).

---

### 7.6. POST /Delete — удаление контакта (строки 84–89)

```javascript
app.post('/Delete', (req, res) => {
  const data = readData();
  data.contacts = data.contacts.filter(c => c.id !== req.body.id);
  writeData(data);
  res.redirect('/');
});
```

#### filter()

- **data.contacts.filter(c => c.id !== req.body.id)** — новый массив без элемента с **id** из **req.body.id**. Остальные контакты сохраняются.
- Затем **writeData(data)** перезаписывает **data.json**, и **res.redirect('/')** возвращает на главную.

Кнопка «Удалить» на форме Update в шаблоне может вызывать JS, который отправляет форму с **method="POST"**, **action="/Delete"** и скрытым полем **id** (или форма на странице собирается скриптом и сабмитится).

---

## 8. Запуск сервера (строки 91–94)

```javascript
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

### app.listen([port,] callback)

- **app.listen(port, callback)** — привязывает приложение к порту и начинает принимать входящие HTTP-запросы. Вызов асинхронный: сервер слушает, пока процесс не завершится.
- **callback** вызывается один раз — когда сервер успешно поднят. Обычно там вывод в консоль, что сервер запущен.
- Внутри Express использует встроенный модуль **http**: создаётся HTTP-сервер, к нему подключается наш **app** как обработчик запросов.

После запуска каждый приходящий запрос проходит цепочку: middleware (bodyParser → static), затем подходящий маршрут (get/post). Тот маршрут, который первым совпал по методу и пути, обрабатывает запрос и отправляет ответ.

---

## 9. Краткая сводка по методам Express в app.js

| Метод / функция        | Назначение |
|------------------------|------------|
| **express()**          | Создать приложение Express. |
| **app.engine(name, fn)** | Зарегистрировать движок шаблонов по имени. |
| **app.set(name, value)** | Сохранить настройку (view engine, views). |
| **app.use(middleware)** | Подключить middleware для всех запросов. |
| **app.get(path, handler)** | Обработчик для GET по пути. |
| **app.post(path, handler)** | Обработчик для POST по пути. |
| **res.render(view, locals)** | Отрендерить шаблон с контекстом и отправить HTML. |
| **res.redirect(path)** | Отправить редирект (302) на указанный URL. |
| **app.listen(port, cb)** | Запустить сервер на порту. |

---

## 10. Поток одного запроса (как всё сходится)

1. Пользователь открывает **http://localhost:3000/** (GET /).
2. Express получает запрос, по очереди вызывает middleware:
   - **bodyParser** — для GET тела нет, просто вызывает **next()**;
   - **express.static** — путь `/` не совпадает с файлом в `public`, вызывается **next()**.
3. Подходит маршрут **app.get('/', ...)**. Выполняется обработчик:
   - **readData()** читает **data.json**;
   - **res.render('index', { contacts })** рендерит **index.handlebars** в макет **main**, отдаёт HTML.
4. Браузер получает HTML, отображает страницу. Подключаются `/css/style.css` и `/js/script.js` — их отдаёт **express.static** из папки **public**.

Аналогично для GET /Add, GET /Update, POST /Add, POST /Update, POST /Delete: каждый запрос проходит middleware, затем обрабатывается соответствующим маршрутом, который читает/пишет **data.json** и либо рендерит шаблон, либо делает редирект.

Вот так устроен и как работает файл сервера **app.js** от начала до конца.
