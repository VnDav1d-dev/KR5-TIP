# Демонстрация

Выполните команды из [корневой инструкции](../../README.md). Сопоставьте X-Request-Id ответа и requestId события http. При остановке db маршрут /health/ready вернёт 503, а /health/live продолжит возвращать 200. Верните базу командой `docker compose start db`.
