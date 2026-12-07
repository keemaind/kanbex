# Архитектурные требования Kanbex

## 1. Назначение и принципы

Kanbex — учебный цифровой симулятор Kanban-системы для изучения визуализации потока работ, ограничения незавершённой работы (WIP) и управления задачами. ASP.NET Core обслуживает MVC-страницы и HTTP API; React-приложение собирается отдельно и подключается к Razor-хосту как SPA.

Архитектура разделяет отображение, HTTP/API, бизнес-сущности и доступ к данным. Сервер является источником истины для досок. Клиент не обращается к базе напрямую. Учётные записи и защита личных данных реализуются через ASP.NET Core Identity.

В решении пять проектов:

- `src/Kanbex.Backend` — ASP.NET Core host: MVC/Razor, HTTP API, Identity, статика и подключение SPA.
- `src/Kanbex.Frontend` — самостоятельный Vite/React-проект (`@kanbex/frontend`).
- `src/Kanbex.UI` — библиотека общих React-компонентов (`@kanbex/ui`).
- `src/Kanbex.Infrastructure` — EF Core, SQLite, Identity persistence и миграции.
- `src/Kanbex.Tests` — xUnit-интеграционные тесты.

## 2. Технологический стек

- **Backend и веб-хост:** ASP.NET Core MVC на C# / .NET 10.
- **HTTP API:** контроллеры ASP.NET Core Web API в `Kanbex.Backend`.
- **Frontend:** React + TypeScript, сборка Vite, собственный `ViteAssets` без сторонних NuGet-интеграций.
- **UI:** `m3-expressive-react` только через `@kanbex/ui` и `@kanbex/ui/theme`.
- **ORM:** Entity Framework Core 10.
- **Создание модели БД:** Code First — сущности и конфигурация EF Core описывают схему.
- **Версионирование схемы:** EF Core Migrations; миграции хранятся в инфраструктурном проекте.
- **База данных:** SQLite для простого локального запуска и учебного MVP.
- **Аутентификация и авторизация:** ASP.NET Core Identity с хранением пользователей через EF Core и cookie-аутентификацией для same-origin веб-приложения/API.

## 3. Структура решения и репозитория

```text
/
├── architecture.md
├── mvp.md
├── README.md
├── Kanbex.sln
├── Directory.Build.props                      # единая версия 0.1.0
├── docs/
│   ├── kanbex-logo.svg
│   ├── kanbexLogo2.svg
│   └── screenshots/
├── .github/workflows/ci.yml                   # lint/test → build:backend → dotnet test/publish
├── src/
│   ├── Kanbex.Backend/                        # ASP.NET Core host
│   │   ├── Controllers/                       # Razor-хост и API
│   │   ├── Contracts/                         # DTO
│   │   ├── Services/                          # доменные сервисы и ViteAssets
│   │   ├── Data/                              # сиды
│   │   ├── Views/                             # Razor: _Layout, Home/Index, Home/Error
│   │   ├── wwwroot/
│   │   │   ├── favicon.svg
│   │   │   └── app/                           # build frontend (gitignored)
│   │   ├── Program.cs
│   │   ├── appsettings.json
│   │   └── Kanbex.Backend.csproj
│   ├── Kanbex.Frontend/                       # @kanbex/frontend
│   │   ├── src/
│   │   │   ├── app/                           # composition: App, MainMenuLayout, RequireAuth
│   │   │   ├── features/                      # auth, boards, profile, theme
│   │   │   ├── pages/                         # страницы приложения
│   │   │   ├── routes/                        # AppRouter
│   │   │   ├── shared/                        # api, lib, ui, types, styles
│   │   │   ├── styles.css                     # точка входа CSS (@import по слоям)
│   │   │   └── main.tsx
│   │   ├── scripts/copy-to-backend.mjs
│   │   ├── public/favicon.svg
│   │   ├── index.html                         # только dev/standalone
│   │   ├── vite.config.ts
│   │   ├── jest.config.cjs                   # Babel-пресеты заданы inline
│   │   └── eslint.config.js
│   ├── Kanbex.UI/
│   │   ├── src/
│   │   │   ├── components/                    # AppButton, AppDialog, AppLinkButton, …
│   │   │   ├── library/                       # витрина компонентов (registry + секции)
│   │   │   ├── styles/components.css          # токены --kb-color-* и стили
│   │   │   ├── styles/library.css             # стили витрины
│   │   │   ├── theme.ts                       # @kanbex/ui/theme (generateColorScheme)
│   │   │   └── index.ts                       # публичный API
│   │   ├── dev/                               # standalone-запуск витрины (Vite, 5174)
│   │   ├── vite.config.ts
│   │   └── README.md
│   ├── Kanbex.Infrastructure/
│   └── Kanbex.Tests/
├── package.json                               # workspaces: Kanbex.Frontend, Kanbex.UI
└── package-lock.json
```

Frontend не лежит внутри backend: исходники и сборка `Kanbex.Frontend` автономны, backend зависит только от готовых файлов в `wwwroot/app`.

## 4. Проекты и ответственность

### 4.1. Kanbex.Backend — основной хост

**Назначение:** MVC-страницы, Web API, аутентификация/авторизация, композиция зависимостей и подключение React-сборки.

- MVC-контроллеры возвращают Razor-хост SPA; единственный канонический хост — `HomeController` (`/board`, `/boards`, `/share/{id}`, `/login`, `/register`, `/settings` и fallback для неизвестных URL).
- API-контроллеры принимают и проверяют DTO, вызывают серверную логику и возвращают HTTP-ответы.
- ASP.NET Core Identity регистрирует пользователей, создаёт/завершает сессии и предоставляет текущего пользователя.
- `[Authorize]` и проверка владельца защищают личные доски и каждую операцию API.
- `Program.cs` конфигурирует MVC, API, Identity, EF Core SQLite, middleware и `ViteAssets`.
- `Services/ViteAssets.cs` рендерит теги Vite: в Development — preamble React Refresh и модули dev-сервера (`Vite:DevServerUrl`, по умолчанию `http://localhost:5173`), в Production — хешированные JS/CSS из `wwwroot/app/manifest.json` с понятной ошибкой при отсутствии манифеста или entry.

### 4.2. Kanbex.Frontend — React-приложение

Слои внутри `src`:

| Слой | Содержимое | Правило импортов |
|---|---|---|
| `app/` | `App`, `MainMenuLayout`, `RequireAuth` — composition, providers, router-оболочка | импортирует `features/*`, `routes`, `shared/*` |
| `features/` | `auth`, `boards`, `profile`, `theme` | импортирует `shared/*` и `@kanbex/*`; не импортирует `app/*` |
| `pages/` | страницы приложения | импортирует `features/*`, `shared/*`, `@kanbex/*` |
| `routes/` | `AppRouter` с lazy-страницами | импортирует `pages` напрямую (без barrel) |
| `shared/` | `api` (типизированные клиенты), `lib` (avatar), `ui` (icons, expressiveShapes), `types`, `styles` | только внутренние зависимости |

Правила:

- alias `@/*` → `src/*` настроен в `tsconfig.json`, `vite.config.ts` и `jest.config.cjs`;
- межслойные импорты идут через алиас и публичный `index.ts` сегмента (`@/features/boards`, `@/shared/api`), внутри сегмента — относительные пути;
- страницы импортируются напрямую (`@/pages/BoardPage.js`), чтобы lazy-загрузка работала без barrel-файла `pages/index.ts`;
- прямой импорт `m3-expressive-react` запрещён ESLint (`no-restricted-imports`); Material-компоненты доступны через `@kanbex/ui`, генерация темы — через `@kanbex/ui/theme`.

Ключевые модули:

- `shared/api` — `api.ts` (ошибки `ProblemDetails`), `antiforgery.ts` (единый кеш токена со сбросом при login/logout и 400), `authApi.ts`, `boardsApi.ts`;
- `features/boards` — логика доски (`boardLogic`, `pluralize`, `projectSummary`, `taskDates`), `useBoard`, `useBoardMembers`, `useBoardDialogs`, `useBoardActions`, компоненты доски и диалогов;
- `features/auth` — `AuthProvider`, формы входа/регистрации;
- `features/profile` — `useProfileSettings` (аватар, имя, пароль);
- `features/theme` — `ThemeSettingsProvider`, палитры и `PersonalizationCard`;
- `pages` — страницы приложения; витрина компонентов живёт в `@kanbex/ui` (`src/library`) и запускается отдельно.

### 4.3. Kanbex.Infrastructure — EF Core и Identity persistence

- `KanbexDbContext` наследуется от `IdentityDbContext<ApplicationUser>` и содержит доменные `DbSet`.
- Конфигурации сущностей задаются Fluent API в `Persistence/Configurations/`.
- EF Core Code First migrations создают и обновляют схему SQLite; изменения схемы в обход миграций запрещены.
- Connection string задаётся конфигурацией `Kanbex.Backend`: `ConnectionStrings:Kanbex` (`Data Source=kanbex.db`), относительный путь якорится на content root.
- `KanbexDbContextFactory` позволяет запускать `dotnet ef` с инфраструктурным проектом и использует ту же базу `src/Kanbex.Backend/kanbex.db`.
- Identity настраивается через `AddIdentity<ApplicationUser, IdentityRole>` с same-origin cookie `Kanbex.Auth`. Для `/api/*` неаутентифицированный запрос получает `401`, недостаток прав — `403`, без HTML-редиректа. Изменяющие запросы проверяются antiforgery с заголовком `X-CSRF-TOKEN`.

### 4.4. Kanbex.UI — библиотека общих компонентов

**Назначение:** повторно используемые и доступные визуальные компоненты без доменной логики, API, Identity и зависимости от роутера.

- `AppButton`, `AppLinkButton`, `AppDialog` (portal, `useId`, `aria-describedby`, focus trap и возврат фокуса), `EmptyState`, `LoadingState`, `StatusBadge`, `KanbexLogo`, `KanbexMark`;
- алиасы Material-компонентов: `AppTextField`, `AppSelect`, `AppOption`, `AppSearchBar`, `AppDatePickerField`, `AppIconButton`, `AppLinearProgress`, `AppMenu`, `AppMenuItem`, `AppCarousel`, `AppCarouselItem`, `AppNavigationRail`, `AppNavigationRailItem`, `AppNavigationRailAction`, `AppSwitch`, `AppThemeProvider`;
- публичный API — `src/index.ts`, тема — `src/theme.ts` (`@kanbex/ui/theme`), стили — `@kanbex/ui/styles.css`;
- бренд-токены `--kb-color-*` объявлены только в `styles/components.css` и не дублируются в приложении.

Библиотека не выполняет fetch, не обращается к Identity/хранилищу и не содержит правил Kanban. `BoardColumn` и `TaskCard` остаются в `features/boards` приложения. Для каждого компонента есть unit-тест; порог покрытия — 70%.

## 5. API и взаимодействие

API размещается в `Kanbex.Backend` под префиксом `/api`. Контроллеры работают с DTO, валидируют входные данные, применяют правила доступа и используют EF Core. Серверная авторизация обязательна даже при наличии клиентских проверок маршрутов.

| Метод и маршрут | Запрос | Успешный ответ | Основные ошибки |
|---|---|---|---|
| `GET /api/auth/antiforgery-token` | — | `200 { requestToken }`; также устанавливается antiforgery-cookie | — |
| `POST /api/auth/register` | `{ displayName, email, password }` | `201 CurrentUser`; установить cookie-сессию | `400`, `409` email занят |
| `POST /api/auth/login` | `{ email, password }` | `200 CurrentUser`; установить cookie-сессию | `400`, `401` |
| `POST /api/auth/logout` | antiforgery-заголовок | `204`; удалить cookie-сессию | `401`, `400` |
| `GET /api/auth/me` | — | `200 CurrentUser` | `401` |
| `POST /api/auth/display-name` | `{ displayName }` | `200 CurrentUser` | `400`, `401` |
| `POST /api/auth/change-password` | `{ currentPassword, newPassword }` | `200 CurrentUser` | `400`, `401` |
| `POST /api/auth/avatar` | multipart `file` | `200 CurrentUser` | `400`, `401` |
| `DELETE /api/auth/avatar` | antiforgery-заголовок | `200 CurrentUser` | `400`, `401` |
| `GET /api/boards` | — | `200 BoardSummary[]` | `401` |
| `POST /api/boards` | `{ title, description }` | `201 Board`; `Location` | `400`, `401` |
| `POST /api/boards/template/{templateKey}` | — | `201 Board` | `401`, `404` |
| `GET /api/boards/{boardId}` | — | `200 Board` | `401`, `404` |
| `PUT /api/boards/{boardId}` | `{ title, description, version, columns }` | `200 Board` | `400`, `401`, `404`, `409` |
| `POST /api/boards/{boardId}/reset` | antiforgery | `200 Board` | `401`, `404` |
| `DELETE /api/boards/{boardId}` | antiforgery | `204` | `401`, `404` |
| `GET /api/boards/{boardId}/members` | — | `200 BoardMember[]` | `401`, `404` |
| `POST /api/boards/{boardId}/members` | `{ email }` | `201 BoardMember` | `400`, `401`, `403`, `404` |
| `DELETE /api/boards/{boardId}/members/{userId}` | antiforgery | `204` | `401`, `403`, `404` |
| `GET /api/boards/{boardId}/tasks/{taskId}/history` | — | `200 TaskHistoryEntry[]` | `401`, `404` |
| `GET/POST /api/boards/{boardId}/tasks/{taskId}/comments` | `{ content }` | `200/201 Comment` | `400`, `401`, `404` |
| `DELETE /api/boards/{boardId}/tasks/{taskId}/comments/{id}` | antiforgery | `204` | `401`, `403`, `404` |
| `GET/POST/PUT/DELETE /api/boards/{boardId}/tags…` | `{ name, color }` | `200/201 Tag` | `400`, `401`, `403`, `404`, `409` |
| `PUT /api/boards/{boardId}/tasks/{taskId}/tags` | `{ tagIds }` | `200 Tag[]` | `400`, `401`, `404` |
| `GET /api/public/boards/{boardId}` | — | `200 PublicBoard` | `404` |

JSON использует `camelCase`, приоритеты — строки `low|medium|high|critical`, идентификаторы — GUID, ошибки — `ProblemDetails`. Все изменяющие запросы под `/api/*` проверяются общим `ApiAntiforgeryFilter`; токен привязан к identity, поэтому после входа/выхода клиент получает новый. DTO и коды покрыты интеграционными тестами `Kanbex.Tests/AuthApiTests.cs` и `BoardApiTests.cs`.

## 6. Интеграция React, Razor и Vite

- `Kanbex.Frontend/vite.config.ts` собирает в `dist` с `base: '/app/'` и `manifest: 'manifest.json'`, entry — `src/main.tsx`; в dev `base` — `/`, запросы `/api` и `/uploads` проксируются на `http://localhost:5130`.
- `npm run build:backend --workspace @kanbex/frontend` выполняет `tsc -b && vite build` и копирует `dist` в `Kanbex.Backend/wwwroot/app` (`scripts/copy-to-backend.mjs`, каталог предварительно очищается).
- `_Layout.cshtml` подключает `@inject Kanbex.Backend.Services.ViteAssets ViteAssets` и `@Html.Raw(ViteAssets.Render())`.
- Development: `ViteAssets` рендерит preamble React Refresh и `<script type="module">` dev-сервера (`@vite/client` и `src/main.tsx`); HMR работает при открытии `http://localhost:5173` или через backend-хост.
- Production: `ViteAssets` читает `wwwroot/app/manifest.json`, находит entry `src/main.tsx` и рендерит хешированные JS и CSS; при отсутствии манифеста или entry бросается понятная ошибка.
- React управляет DOM внутри `<div id="root">`; MVC/Razor остаётся серверным хостом страницы. `index.html` frontend нужен только для dev/standalone.
- Dev-сценарии: (1) `dotnet run --project src/Kanbex.Backend --launch-profile http` + `npm run dev --workspace @kanbex/frontend`, открывать `http://localhost:5130`; (2) только Vite — `http://localhost:5173` с проксированием API на backend.

## 7. Библиотеки и версии

Версии зафиксированы в `package-lock.json` и `.csproj`. Не использовать плавающий `latest`; при обновлении прогонять `lint`, `test`, `test:coverage`, `build:backend` и `dotnet test`.

| Библиотека / платформа | Версия | Проект | Назначение |
|---|---:|---|---|
| .NET / ASP.NET Core | 10.0 | `Kanbex.Backend` | MVC, Razor, Web API, Identity и серверная часть. |
| Entity Framework Core | 10.0.9 | `Kanbex.Infrastructure` | ORM, SQLite provider, Code First и миграции. |
| ASP.NET Core Identity | 10.0.x | `Kanbex.Backend`, `Kanbex.Infrastructure` | Пользователи, пароли, cookie-сессии и авторизация. |
| Node.js | 24+ | frontend | Запуск npm и инструментов сборки. |
| React / React DOM | 19.3.1 | `Kanbex.Frontend`, `Kanbex.UI` | Компонентный UI и монтирование в DOM. |
| TypeScript | 5.9.3 | frontend | Типизация клиентского кода. |
| Vite | 8.3.8 | `Kanbex.Frontend` | Dev server, HMR и production-сборка. |
| `m3-expressive-react` | 1.8.2 | `Kanbex.UI` (peer) | Material 3 Expressive; в приложении доступен только через `@kanbex/ui`. |
| `react-router` | 7.18.5 | `Kanbex.Frontend` | Клиентская маршрутизация. |
| `@dnd-kit/core`, `@dnd-kit/sortable` | 6.3.1 / 10.0.0 | `Kanbex.Frontend` | Drag-and-drop карточек. |
| Jest, babel-jest, Testing Library | 30.5.2 / 30.5.2 / 16.3.3 | frontend, UI | Тесты и coverage. |
| ESLint, typescript-eslint | 9.39.5 / 8.72+ | frontend, UI | Стиль и типизированные правила. |
| `eslint-plugin-import` | 2.32.0 | frontend, UI | Порядок импортов. |
| `eslint-plugin-jsx-a11y` | 6.10.2 | frontend, UI | Доступность JSX (aria, label, control). |
| `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | 7.37.5 / 7.1.1 / 0.5.8 | frontend, UI | React-правила, правила хуков и Fast Refresh. |
| xUnit, Microsoft.AspNetCore.Mvc.Testing | актуальные | `Kanbex.Tests` | Интеграционные тесты MVC/API и `ViteAssets`. |

`Kanbex.UI` использует React и `m3-expressive-react` как peer-зависимости, чтобы не включать дубли React.

## 8. Роутинг и авторизация

### 8.1. MVC-маршруты

| URL | MVC-действие | Назначение |
|---|---|---|
| `/` | `HomeController.Index` | Вводная страница. |
| `/login`, `/register`, `/settings` | `HomeController.Spa` | Razor-хост клиентских страниц. |
| `/board`, `/boards` и вложенные | `HomeController.BoardSpa` | Хост списка проектов и доски без 404. |
| `/share/{boardId:guid}` | `HomeController.ShareSpa` | Публичная read-only ссылка. |
| любой URL без расширения | `HomeController.SpaFallback` | Хост SPA; `/api/*` получает `404`. |
| `/Identity/Account/{Login,Register,Logout}` | `HomeController.Identity*` | Совместимые редиректы на клиентские страницы. |

### 8.2. React Router

```text
/                         -> redirect на /home
/login                    -> LoginPage (открытый)
/register                 -> RegisterPage (открытый)
/share/:boardId           -> PublicBoardPage (lazy, открытый)
RequireAuth + MainMenuLayout
  /home                   -> HomePage
  /boards                 -> BoardsPage (lazy)
  /board                  -> BoardsPage (lazy, алиас)
  /boards/:boardId        -> BoardPage (lazy)
  /board/:boardId         -> BoardPage (lazy, алиас)
  /about                  -> AboutPage
  /settings               -> SettingsPage (lazy)
  /profile                -> ProfilePage (lazy)
*                         -> NotFoundPage
```

`RequireAuth` перенаправляет неаутентифицированного пользователя на `/login` и сохраняет исходный путь в `state.from`. `boardId` проверяется по формату GUID на клиенте; авторитетный ответ о существовании и доступе возвращает API. Клиентский guard не заменяет серверную авторизацию. `AuthProvider` при старте вызывает `GET /api/auth/me`; пока ответ не получен, `RequireAuth` показывает состояние загрузки.

## 9. Витрина компонентов `@kanbex/ui`

- Витрина живёт внутри библиотеки: `Kanbex.UI/src/library` (`LibraryPage`, `registry`, `sections`), стили — `Kanbex.UI/src/styles/library.css`.
- Запуск отдельно от приложения: `npm run dev --workspace @kanbex/ui` (или `npm run dev:library` из корня) поднимает standalone-витрину на `http://localhost:5174`; точка входа — `Kanbex.UI/dev/main.tsx` с `AppThemeProvider`.
- В меню и маршрутах приложения витрины нет: `/library` не является клиентским маршрутом и не отображается в рейле.
- Реестр описывает каждый публичный компонент: `name`, `title`, `description`, `status` (`stable`/`structural`), `source`, `section`.
- `registry.test.ts` сверяет реестр с рантайм-экспортами `index.ts` в обе стороны: новый экспорт без записи в реестре ломает тест.
- Секции: кнопки, поля и выбор, обратная связь, навигация, бренд и тема, токены и состояния.
- Диалоги приложения и витрины портируются в контейнер `#kb-dialog-root` внутри `ThemeProvider`: в `document.body` scheme-переменные `--md-sys-color-*` недоступны, и диалог теряет фон.

## 10. Качество кода, lint и тесты

| Команда | `Kanbex.Frontend` | `Kanbex.UI` |
|---|---|---|
| `npm run dev` | Vite dev server (5173) | Vite showcase (5174) |
| `npm run dev:typecheck` | — | `tsc --noEmit --watch` |
| `npm run build` | `tsc -b && vite build` | `tsc --noEmit` |
| `npm run build:backend` | `tsc -b && vite build && node scripts/copy-to-backend.mjs` | — |
| `npm run lint` | `eslint .` | `eslint .` |
| `npm test` | `jest` | `jest` |
| `npm run test:coverage` | `jest --coverage` | `jest --coverage` |

ESLint настроен на 2 пробела, запрет `;`, пустых строк, `any`, прямых импортов `m3-expressive-react`, а также правила `jsx-a11y` для контролов, подписей и aria и правила `react-hooks`/`react-refresh`. Coverage `@kanbex/ui` — порог 70% в `jest.config.cjs`; фактическое покрытие компонентов выше.

## 11. Сборка и CI

Единый сценарий (локально и в CI):

```bash
npm ci
npm run lint
npm test
npm run build:backend --workspace @kanbex/frontend
dotnet test Kanbex.sln
dotnet publish src/Kanbex.Backend/Kanbex.Backend.csproj -c Release
```

CI-пайплайн `.github/workflows/ci.yml` выполняет те же шаги и проверяет, что в `publish` попадает `wwwroot/app` с манифестом. `wwwroot/app` и `Kanbex.Frontend/dist` исключены через `.gitignore`.

Сгенерированные каталоги `node_modules`, `coverage`, `dist`, `wwwroot/app`, локальные БД и артефакты сборки не попадают в исходный контроль версий.
