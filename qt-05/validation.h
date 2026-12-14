#pragma once
#include <QDate>
#include <QLocale>
#include <QRegularExpression>
#include <QStringList>
#include <array>

struct Field {
    QString label, example, pattern, hint;
};

inline const std::array<Field, 6> fields{{
    {"Логин", "student15", R"([A-Za-z0-9]{1,15})",
     "Введите от 1 до 15 латинских букв или цифр."},
    {"ФИО", "Иванов Иван Иванович", R"(\p{Lu}\p{L}{0,14}(?: \p{Lu}\p{L}{0,14}){2})",
     "Три слова с заглавной буквы, до 15 букв каждое. Между словами один пробел."},
    {"Паспорт", "0000 000000", R"([0-9]{4} [0-9]{6})",
     "Введите серию из четырёх цифр и номер из шести через пробел."},
    {"Дата рождения", "01.08.2005", R"((?:0[1-9]|[12][0-9]|3[01])\.(?:0[1-9]|1[0-2])\.[0-9]{4})",
     "Укажите существующую дату рождения в формате ДД.ММ.ГГГГ."},
    {"Телефон", "+7-900-000-00-00", R"(\+7-[0-9]{3}-[0-9]{3}-[0-9]{2}-[0-9]{2})",
     "Введите телефон в формате +7-XXX-XXX-XX-XX."},
    {"E-mail", "user@example.org",
     R"((?=.{1,20}\z)[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,})",
     "Проверьте адрес и его длину. Допускается до 20 символов."}
}};

inline bool valid(int i, const QString &value) {
    const QRegularExpression re(QRegularExpression::anchoredPattern(fields.at(i).pattern));
    if (!re.match(value).hasMatch()) return false;
    if (i != 3) return true;
    const QDate date = QDate::fromString(value, "dd.MM.yyyy");
    return date.isValid() && date <= QDate::currentDate();
}

inline QString confirmation(const QStringList &values, const QString &gender) {
    const auto name = values.at(1).split(' ');
    const auto passport = values.at(2).split(' ');
    const auto date = QDate::fromString(values.at(3), "dd.MM.yyyy");
    const auto birth = QLocale(QLocale::Russian).toString(date, "d MMMM yyyy");
    const auto phone = "8" + values.at(4).mid(2).remove('-');
    return QString("Вы успешно зарегистрировали аккаунт %1.\n"
                   "Ваше имя: %2, ваша фамилия: %3, ваше отчество: %4.\n"
                   "Ваш пол: %5. Серия Вашего паспорта: %6, номер: %7.\n"
                   "Вы родились %8. Ваш номер телефона: %9.\n")
        .arg(values.at(0), name[1], name[0], name[2], gender,
             passport[0], passport[1], birth, phone)
        + "Ваш e-mail: " + values.at(5) + ". Спасибо за регистрацию!";
}
