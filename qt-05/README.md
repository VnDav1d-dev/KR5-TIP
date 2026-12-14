# Практическая работа 5. Регулярные выражения

Откройте CMakeLists.txt в Qt Creator с комплектом Qt 6 Widgets и выберите цель registration. Для сборки из терминала в каталоге qt-05 выполните следующие команды.

    cmake -S . -B build
    cmake --build build
    ctest --test-dir build --output-on-failure
    ./build/registration

Ключ --demo сохраняет два снимка формы с учебными данными. Приложение не записывает анкеты на диск и не отправляет их по сети. Проверки находятся в validation.h. Для добавления поля расширьте массив fields и массив inputs, обновите границу цикла, тесты и вывод confirmation.
