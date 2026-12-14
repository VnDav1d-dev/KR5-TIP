# КР5 по ТИП

[![Quality](https://github.com/VnDav1d-dev/KR5-TIP/actions/workflows/quality.yml/badge.svg)](https://github.com/VnDav1d-dev/KR5-TIP/actions/workflows/quality.yml)

Основа — [учебные проекты TIP-JS, ПР13 и ПР14](https://github.com/adyshkins/TIP-JS/tree/37fd64e6f09e728e60e6304d50eda07c398bbd1c/practices). Тесты из стартового проекта ПР14 использованы и для проверки ПР13.

## 1–2. Транзакция и API

Нужны Node.js 24, npm и **отдельная пустая тестовая база** PostgreSQL. Тесты сбрасывают таблицы задач и категорий. Во всех командах ниже задана только учебная база.

```sh
cd practice-13
npm ci
createdb tip5_test
export DATABASE_URL="postgresql://localhost:5432/tip5_test"
node tools/prepare-database.mjs
node examples/transaction.js
npm run quality
node --test --test-reporter=spec tests/database/postgres.test.js
```

В [транзакции](practice-13/examples/transaction.js) первая команда меняет статус задачи 4. Приоритет invalid нарушает CHECK. После ROLLBACK статус совпадает с исходным. [Тест](practice-13/tests/database/postgres.test.js) запускает HTTP-сервер на свободном порту и сверяет результат POST с записью PostgreSQL по полученному id.

## 3–4. Запуск из корня с Docker Compose

```sh
cd practice-14
export POSTGRES_PASSWORD="$(openssl rand -hex 20)"
docker compose up --build --wait
docker ps
curl -i http://localhost:5505/api/health
docker compose logs --tail 10 api
docker compose down
```

Сохраните пароль в локальном .env для повторного запуска с тем же томом. [Compose](practice-14/compose.yaml) ждёт готовности PostgreSQL. [Dockerfile](practice-14/Dockerfile) запускает процесс от пользователя node. В [ответе](practice-14/src/health.js) показаны uptimeSec и память RSS в байтах. Сравните X-Request-Id и requestId в [журнале](practice-14/src/logger.js). Команда down сохраняет том.

[GitHub Actions](.github/workflows/quality.yml) проверяет код, запускает тестовую БД и отдельную пару контейнеров приложения. Снимки терминала доступны в артефакте terminal.

## Отдельная практика №5 по Qt

[Форма регистрации на C++ и Qt 6](qt-05) проверяет шесть полей регулярными выражениями. Сборка и тесты вынесены в отдельный workflow Qt.
