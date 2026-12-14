#include "validation.h"
#include <QApplication>
#include <QFormLayout>
#include <QLabel>
#include <QLineEdit>
#include <QPushButton>
#include <QRadioButton>
#include <QTimer>
#include <QPixmap>

int main(int argc, char **argv) {
    QApplication app(argc, argv);
    QWidget window;
    window.setWindowTitle("Регистрация");
    window.setFixedWidth(560);
    window.setStyleSheet(R"(
        QWidget { background: #f5f8fc; color: #152846; font: 15px 'DejaVu Sans'; }
        QLabel#title { font: bold 24px 'DejaVu Sans'; }
        QLineEdit { background: white; border: 1px solid #b8c7db; padding: 9px; border-radius: 6px; }
        QLineEdit:focus { border: 1px solid #1b61cf; }
        QLineEdit[invalid="true"] { border: 1px solid #b12531; background: #fff5f5; }
        QPushButton { background: #164da2; color: white; padding: 12px; border-radius: 6px; }
        QPushButton:hover { background: #103d88; }
    )");
    auto form = new QFormLayout(&window);
    form->setContentsMargins(28, 24, 28, 24);
    form->setSpacing(14);
    form->setFieldGrowthPolicy(QFormLayout::AllNonFixedFieldsGrow);
    auto title = new QLabel("Регистрация");
    title->setObjectName("title");
    form->addRow(title);
    auto male = new QRadioButton("Мужской");
    auto female = new QRadioButton("Женский");
    auto gender = new QHBoxLayout;
    gender->addWidget(male);
    gender->addWidget(female);
    std::array<QLineEdit *, 6> inputs{};
    auto result = new QLabel;
    result->setWordWrap(true);
    result->setFixedWidth(window.width() - 56);
    result->setAlignment(Qt::AlignTop | Qt::AlignLeft);
    result->setTextFormat(Qt::PlainText);
    for (int i = 0; i < 6; ++i) {
        if (i == 2) form->addRow("Пол", gender);
        auto edit = inputs[i] = new QLineEdit;
        edit->setPlaceholderText(fields[i].example);
        form->addRow(fields[i].label, edit);
        QObject::connect(edit, &QLineEdit::textChanged, [=] {
            result->clear();
            edit->setProperty("invalid", false);
            edit->setStyleSheet("QLineEdit {}");
        });
    }
    QObject::connect(male, &QRadioButton::toggled, result, &QLabel::clear);
    QObject::connect(female, &QRadioButton::toggled, result, &QLabel::clear);
    auto submit = new QPushButton("Зарегистрироваться");
    form->addRow(submit);
    form->addRow(result);
    QObject::connect(submit, &QPushButton::clicked, [&] {
        QStringList values, errors;
        for (int i = 0; i < 6; ++i) {
            const QString value = inputs[i]->text();
            const bool bad = !valid(i, value);
            inputs[i]->setProperty("invalid", bad);
            inputs[i]->setStyleSheet("QLineEdit {}");
            if (bad) errors << fields[i].label + ". " + fields[i].hint;
            values << value;
        }
        if (!male->isChecked() && !female->isChecked()) errors << "Выберите пол.";
        result->setStyleSheet(errors.isEmpty() ? "color: #11644b" : "color: #a32231");
        result->setText(errors.isEmpty()
            ? confirmation(values, male->isChecked() ? "мужской" : "женский")
            : errors.join('\n'));
        result->setFixedHeight(result->heightForWidth(result->width()) + 12);
        form->activate();
        window.resize(window.width(), form->sizeHint().height());
    });
    window.show();
    if (app.arguments().contains("--demo")) {
        QTimer::singleShot(50, [&] {
            male->click();
            for (int i = 0; i < 6; ++i) inputs[i]->setText(fields[i].example);
            submit->click();
            const bool ok = window.grab().save("valid.png");
            inputs[3]->setText("31.02.2005");
            inputs[4]->setText("89000000000");
            submit->click();
            app.exit(ok && window.grab().save("invalid.png") ? 0 : 1);
        });
    }
    return app.exec();
}
