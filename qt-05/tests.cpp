#include "validation.h"
#include <QDebug>
int main() {
    int checks = 0;
    auto check = [&](bool condition) {
        if (!condition) qFatal("Failed check %d", checks + 1);
        ++checks;
    };
    QStringList values;
    for (int i = 0; i < 6; ++i) {
        values << fields[i].example;
        check(valid(i, values[i]));
        check(!valid(i, ""));
        check(!valid(i, values[i] + "\n"));
    }
    check(valid(0, QString(15, 'a')));
    check(!valid(0, QString(16, 'a')));
    check(!valid(0, "логин"));
    check(!valid(1, "Иванов иван Иванович"));
    check(!valid(1, "Иванов  Иван Иванович"));
    check(!valid(1, "Иванов Иван Иванович1"));
    check(!valid(1, "А" + QString(15,'a') + " Б В"));
    check(!valid(2, "0000000000"));
    check(valid(3, "29.02.2004"));
    check(!valid(3, "29.02.2005"));
    check(!valid(3, "1.08.2005"));
    check(!valid(3, "01.01.9999"));
    check(!valid(4, "89000000000"));
    check(valid(5, "123456789012345@a.ru"));
    check(!valid(5, "1234567890123456@a.ru"));
    check(!valid(5, "x..x@a.ru"));
    check(!valid(5, "x@-a.ru"));
    auto message = confirmation(values, "мужской");
    check(message.contains("89000000000"));
    check(message.contains("1 августа 2005"));
    qInfo() << checks << "checks passed";
}
