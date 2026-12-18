
# AppMonitor

Веб-приложение для мониторинга доступности сайтов и веб-сервисов.

## Технологии

- Frontend: React, Vite, Axios
- Backend: Python, FastAPI, SQLAlchemy
- База данных: SQLite
- Автотесты frontend: Vitest, React Testing Library
- CI: GitHub Actions

## Требования

- Windows 10/11
- Python 3.13
- Node.js 24
- Git

## Установка

Клонировать репозиторий:

```powershell
git clone https://github.com/faisbooc86-jpg/AppMonitor.git
cd AppMonitor
```

### Запуск backend

В первом терминале:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe run.py
```

API: http://127.0.0.1:8000

Swagger: http://127.0.0.1:8000/docs

При первом запуске автоматически создаётся SQLite-база данных.

### Запуск frontend

Во втором терминале, из корня проекта:

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Интерфейс: http://localhost:5173

Для локального первого входа используется учётная запись, создаваемая backend. Стандартный пароль необходимо изменить.

## Автоматические тесты frontend

Из папки web:

```powershell
npm.cmd test
npm.cmd run build
```

Реализовано 24 автоматических теста:
- 5 тестов карточки монитора
- 4 теста авторизации
- 6 тестов списка мониторов
- 9 тестов API-клиента

Тесты используют имитацию ответов сервера.

## Автоматические тесты backend

Из папки backend:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

Тесты проверяют health/root endpoints, авторизацию, смену пароля и CRUD мониторов
с изолированной SQLite-базой данных.

## Нагрузочное тестирование API

При запущенном backend выполните из папки backend:

```powershell
.\.venv\Scripts\python.exe tests\load_test.py --requests 500 --concurrency 20
```

Сценарий авторизуется как `admin`, затем отправляет 500 GET-запросов к
`/monitors/` с заданным уровнем параллельности. Результат содержит количество
успешных запросов, пропускную способность и статистику задержек.

Зафиксированный локальный прогон доступен в
[LOAD_TEST_RESULTS.md](backend/LOAD_TEST_RESULTS.md).

## Проверка безопасности

```powershell
npm.cmd audit --audit-level=high
```

## Функциональность

- Авторизация пользователей
- Создание, редактирование и удаление мониторов
- Ручная и автоматическая проверка доступности
- Просмотр истории проверок
- Уведомления о недоступности и восстановлении
- Статистика мониторинга

## Командная разработка

Разработка ведётся через Git с отдельными ветками frontend и backend, Pull Request и проверками CI.
## Результаты тестирования

Автоматизированные проверки проекта:

- Frontend: 24 теста успешно пройдены.
- Backend: 5 тестов успешно пройдены.
- Production-сборка выполнена успешно.
- Нагрузочное тестирование: 500 запросов, 0 ошибок.


