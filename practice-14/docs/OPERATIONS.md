# Эксплуатация

Задайте POSTGRES_PASSWORD в локальном .env (случайная шестнадцатеричная строка). Порт 5505 привязан к loopback. Команда `docker compose logs --tail 30 api` показывает последние события. При отказе readiness проверьте `docker compose logs db`. Для штатной остановки используйте `docker compose down`. Том pgdata сохраняется, SQL-скрипты выполняются только на пустом томе.
