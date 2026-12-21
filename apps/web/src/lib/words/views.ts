// A company's own records and simple rules: sorting, importing, renaming, archiving, and a rule read top to bottom.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075, ADR-078).
import type { Phrases } from '../text';

export const VIEWS: Phrases = {
  // Archiving and renaming a type
  'Archived types ({count})': {
    uz: 'Arxivdagi reyestrlar ({count})',
    ru: 'Реестры в архиве ({count})',
  },
  'They take no new records. The records they have can still be read.': {
    uz: 'Ularga yangi yozuv qóşilmaydi. Bor yozuvlarni óqiş mumkin.',
    ru: 'Новые записи в них не добавляются. Уже сделанные можно читать.',
  },
  'Restore it before you change its fields.': {
    uz: 'Maydonlarini ózgartirişdan oldin reyestrni arxivdan qaytaring.',
    ru: 'Чтобы изменить поля, сначала верните реестр из архива.',
  },
  'The type of this record is archived, so the record can be read but not changed.': {
    uz: 'Bu yozuvning reyestri arxivda. Yozuvni óqiş mumkin, ózgartirib bólmaydi.',
    ru: 'Реестр этой записи в архиве: её можно читать, но нельзя менять.',
  },
  'This type is archived. Its records can be read, but not added or changed.': {
    uz: 'Bu reyestr arxivda. Yozuvlarini óqiş mumkin, lekin qóşib yoki ózgartirib bólmaydi.',
    ru: 'Этот реестр в архиве. Записи можно читать, но нельзя добавлять и менять.',
  },
  'Restore this type': { uz: 'Reyestrni qaytariş', ru: 'Вернуть реестр' },
  'This type': { uz: 'Reyestr', ru: 'Реестр' },
  'Rename this type': { uz: 'Nomini ózgartiriş', ru: 'Переименовать реестр' },
  'Archive this type': { uz: 'Reyestrni arxivlaş', ru: 'Перенести реестр в архив' },
  'It takes no new records and leaves the list. Nothing is deleted, and it can be restored.': {
    uz: 'Yangi yozuv qóşilmaydi va reyestr róyxatdan çiqadi. Heç narsa óçmaydi, keyin qaytariş mumkin.',
    ru: 'Новые записи не добавляются, реестр уходит из списка. Ничего не удаляется, его можно вернуть.',
  },

  // Sorting
  'Sort records': { uz: 'Yozuvlarni saralaş', ru: 'Сортировать записи' },
  'Name, A to Z': { uz: 'Nomi: A dan Z gaça', ru: 'Название: от А до Я' },
  'Name, Z to A': { uz: 'Nomi: Z dan A gaça', ru: 'Название: от Я до А' },
  'Oldest first': { uz: 'Avval eskilari', ru: 'Сначала старые' },
  'Recently changed': { uz: 'Yaqinda ózgarganlari', ru: 'Недавно изменённые' },
  '{field}, ascending': { uz: '{field}: ósiş tartibida', ru: '{field}: по возрастанию' },
  '{field}, descending': { uz: '{field}: kamayiş tartibida', ru: '{field}: по убыванию' },
  'Date created': { uz: 'Yaratilgan sana', ru: 'Дата создания' },

  // Importing a CSV file
  'Import CSV': { uz: 'CSV import qiliş', ru: 'Импорт CSV' },
  'Import records': { uz: 'Yozuvlarni import qiliş', ru: 'Импорт записей' },
  'Import records: {name}': {
    uz: 'Yozuvlarni import qiliş: {name}',
    ru: 'Импорт записей: {name}',
  },
  'Add many records at once from a CSV file.': {
    uz: 'CSV fayldan birdaniga kóp yozuv qóşing.',
    ru: 'Добавьте сразу много записей из файла CSV.',
  },
  '{count} records were imported.': {
    uz: '{count} ta yozuv import qilindi.',
    ru: {
      one: 'Импортирована {count} запись.',
      few: 'Импортированы {count} записи.',
      many: 'Импортировано {count} записей.',
    },
  },
  'Choose a file first.': { uz: 'Avval faylni tanlang.', ru: 'Сначала выберите файл.' },
  'That file is larger than 2 MB. Split it into smaller ones.': {
    uz: 'Fayl 2 MB dan katta. Uni kiçikroq fayllarga bóling.',
    ru: 'Файл больше 2 МБ. Разделите его на несколько.',
  },
  'That file cannot be read. In Excel, choose “Save as”, then “CSV UTF-8”.': {
    uz: 'Fayl óqilmadi. Excelda “Saqlaş turi” sifatida “CSV UTF-8” ni tanlang.',
    ru: 'Файл не читается. В Excel выберите «Сохранить как», затем «CSV UTF-8».',
  },
  'The first row has to hold the column names.': {
    uz: 'Birinçi qatorda ustun nomlari bólişi kerak.',
    ru: 'В первой строке должны быть названия столбцов.',
  },
  'There are no rows under the column names.': {
    uz: 'Ustun nomlari ostida qator yóq.',
    ru: 'Под названиями столбцов нет ни одной строки.',
  },
  'That file has more than 1,000 rows. Split it into smaller ones.': {
    uz: 'Faylda 1 000 tadan kóp qator bor. Uni kiçikroq fayllarga bóling.',
    ru: 'В файле больше 1 000 строк. Разделите его на несколько.',
  },
  'That file has more than 100 columns. Remove the ones you do not need.': {
    uz: 'Faylda 100 tadan kóp ustun bor. Keraksizlarini olib taşlang.',
    ru: 'В файле больше 100 столбцов. Удалите лишние.',
  },
  'A quotation mark in that file is never closed, so its rows cannot be told apart.': {
    uz: 'Faylda bitta qóştirnoq yopilmagan, şuning uçun qatorlarni ajratib bólmadi.',
    ru: 'В файле есть незакрытая кавычка, поэтому строки не разделить.',
  },
  '{field} has characters that cannot be kept': {
    uz: '{field}: saqlab bólmaydigan belgi bor',
    ru: '{field}: есть символы, которые нельзя сохранить',
  },
  '{field} needs a number, such as 1500.5': {
    uz: '{field}: son kerak, masalan 1500.5',
    ru: '{field}: нужно число, например 1500.5',
  },
  '{field} needs true or false': {
    uz: '{field}: true yoki false kerak',
    ru: '{field}: нужно true или false',
  },
  '{field} needs a date, such as 2026-03-31': {
    uz: '{field}: sana kerak, masalan 2026-03-31',
    ru: '{field}: нужна дата, например 2026-03-31',
  },
  '{field} is not one of the choices': {
    uz: '{field}: bunday variant yóq',
    ru: '{field}: такого варианта нет',
  },
  '{field} needs a whole email address': {
    uz: '{field}: tóliq email manzil kerak',
    ru: '{field}: нужен полный адрес почты',
  },
  '{field} needs a web address that starts with http': {
    uz: '{field}: http bilan boşlanadigan havola kerak',
    ru: '{field}: нужна ссылка, которая начинается с http',
  },
  'The record has no name': { uz: 'Yozuvning nomi yóq', ru: 'У записи нет названия' },
  'The name is longer than 120 characters': {
    uz: 'Nomi 120 belgidan uzun',
    ru: 'Название длиннее 120 символов',
  },
  'It has more values than there are columns': {
    uz: 'Qiymatlar ustunlardan kóp',
    ru: 'Значений больше, чем столбцов',
  },
  'It holds too much text': { uz: 'Matn juda kóp', ru: 'Слишком много текста' },
  '{field} is required, and it is empty': {
    uz: '{field}: tóldiriş şart, lekin bóş',
    ru: '{field}: обязательное поле не заполнено',
  },
  '{field} is too long': { uz: '{field}: juda uzun', ru: '{field}: слишком длинное значение' },
  'Column {number}': { uz: '{number}-ustun', ru: 'Столбец {number}' },
  '{count} rows found. Nothing is imported yet.': {
    uz: '{count} ta qator topildi. Hali heç narsa import qilinmadi.',
    ru: {
      one: 'Найдена {count} строка. Пока ничего не импортировано.',
      few: 'Найдены {count} строки. Пока ничего не импортировано.',
      many: 'Найдено {count} строк. Пока ничего не импортировано.',
    },
  },
  'Nothing was imported. {count} rows have a problem, listed below.': {
    uz: 'Heç narsa import qilinmadi. {count} ta qatorda xato bor, róyxati quyida.',
    ru: {
      one: 'Ничего не импортировано. Ошибка в {count} строке, она указана ниже.',
      few: 'Ничего не импортировано. Ошибки в {count} строках, список ниже.',
      many: 'Ничего не импортировано. Ошибки в {count} строках, список ниже.',
    },
  },
  'Rows with a problem': { uz: 'Xatosi bor qatorlar', ru: 'Строки с ошибками' },
  'Row in the file': { uz: 'Fayldagi qator', ru: 'Строка в файле' },
  'What to fix': { uz: 'Nimani tuzatiş kerak', ru: 'Что исправить' },
  'Match the columns': { uz: 'Ustunlarni moslang', ru: 'Сопоставьте столбцы' },
  'Leave empty': { uz: 'Bóş qoldiriş', ru: 'Оставить пустым' },
  'The first rows of your file': { uz: 'Faylning birinçi qatorlari', ru: 'Первые строки файла' },
  'Who can see these records': {
    uz: 'Bu yozuvlarni kim kóradi',
    ru: 'Кто увидит эти записи',
  },
  Importing: { uz: 'Import qilinmoqda', ru: 'Импортируем' },
  'Import {count} records': {
    uz: '{count} ta yozuvni import qiliş',
    ru: {
      one: 'Импортировать {count} запись',
      few: 'Импортировать {count} записи',
      many: 'Импортировать {count} записей',
    },
  },
  'Import the other {count} rows': {
    uz: 'Qolgan {count} ta qatorni import qiliş',
    ru: {
      one: 'Импортировать остальную {count} строку',
      few: 'Импортировать остальные {count} строки',
      many: 'Импортировать остальные {count} строк',
    },
  },
  'Choose another file': { uz: 'Boşqa fayl tanlaş', ru: 'Выбрать другой файл' },
  'CSV file': { uz: 'CSV fayl', ru: 'Файл CSV' },
  'Up to 1,000 rows and 2 MB, with column names in the first row.': {
    uz: '1 000 qator va 2 MB gaça. Birinçi qatorda ustun nomlari bólsin.',
    ru: 'До 1 000 строк и 2 МБ, в первой строке названия столбцов.',
  },
  'Reading the file': { uz: 'Fayl óqilmoqda', ru: 'Читаем файл' },
  'Show what it holds': { uz: 'Içini kórsatiş', ru: 'Показать содержимое' },
  'Only CSV files can be imported. Excel and Google Sheets can save one. Each row becomes a record of yours, checked like one you type in.':
    {
      uz: 'Faqat CSV fayl import qilinadi. Uni Excel va Google jadvallari saqlay oladi. Har bir qator sizning yozuvingiz bóladi va qólda kiritilgandek tekşiriladi.',
      ru: 'Импортируются только файлы CSV. Их умеют сохранять Excel и Google Таблицы. Каждая строка станет вашей записью и проверяется так же, как введённая вручную.',
    },

  // A rule, read from top to bottom
  'When this happens': { uz: 'Qaçon', ru: 'Когда' },
  'Do this': { uz: 'Nima qilinsin', ru: 'Что сделать' },
  'Which steps fit together': { uz: 'Qaysi qadamlar mos keladi', ru: 'Какие шаги сочетаются' },
  'Ask me first': { uz: 'Avval mendan sóralsin', ru: 'Сначала спросить меня' },
  'Yes, ask me first': { uz: 'Ha, avval mendan sóralsin', ru: 'Да, сначала спросить меня' },
  'It is saved paused, and does nothing until you turn it on.': {
    uz: 'Qoida tóxtatilgan holda saqlanadi. Siz yoqmaguningizça heç narsa qilmaydi.',
    ru: 'Правило сохранится на паузе и ничего не сделает, пока вы его не включите.',
  },
  'No, start it now': { uz: 'Yóq, hozir işga tuşsin', ru: 'Нет, запустить сейчас' },
  'It starts within a minute.': {
    uz: 'Bir daqiqa içida işga tuşadi.',
    ru: 'Запустится в течение минуты.',
  },
  'Once it is on, it acts as you, and does not ask each time.': {
    uz: 'Yoqilgandan keyin sizning nomingizdan işlaydi va har safar sóramaydi.',
    ru: 'Включённое правило действует от вашего имени и не спрашивает каждый раз.',
  },
  'Saved, and paused until you turn it on below. Once it is on, a POST to this address sets it off. It is shown only now: keep it secret, like a password.':
    {
      uz: 'Saqlandi. Quyida yoqmaguningizça tóxtab turadi. Yoqilgaç, şu manzilga POST yuborilsa işga tuşadi. Manzil faqat hozir kórsatiladi: uni parol kabi sir saqlang.',
      ru: 'Сохранено и стоит на паузе, пока вы не включите его ниже. После этого правило сработает от POST-запроса на этот адрес. Адрес показан только сейчас: храните его в секрете, как пароль.',
    },
  'Saved, and paused. Read it below, then press “Turn on”.': {
    uz: 'Saqlandi va tóxtatib turilibdi. Quyida óqib çiqing, keyin “Yoqiş” tugmasini bosing.',
    ru: 'Сохранено и стоит на паузе. Прочитайте правило ниже и нажмите «Включить».',
  },
  'Or write it as a sentence': { uz: 'Yoki bir gap bilan yozing', ru: 'Или опишите одной фразой' },
  contains: { uz: 'içida bor', ru: 'содержит' },
  is: { uz: 'teng', ru: 'равно' },
  'is not': { uz: 'teng emas', ru: 'не равно' },
  'is more than, or after': { uz: 'katta yoki keyin', ru: 'больше или позже' },
  'is less than, or before': { uz: 'kiçik yoki oldin', ru: 'меньше или раньше' },
  'is empty': { uz: 'bóş', ru: 'пусто' },
  'is filled in': { uz: 'tóldirilgan', ru: 'заполнено' },
  'Who ordered what, for how much, and where it stands.': {
    uz: 'Kim nima buyurtma qilgan, qança turadi va hozir qaysi bosqiçda.',
    ru: 'Кто что заказал, на какую сумму и на каком этапе заказ.',
  },
  Customer: { uz: 'Mijoz', ru: 'Клиент' },
  'New order': { uz: 'Yangi buyurtma', ru: 'Новый заказ' },
  'Deliver on': { uz: 'Yetkaziş sanasi', ru: 'Дата доставки' },
  Materials: { uz: 'Materiallar', ru: 'Материалы' },
  'What is in stock, what it costs, and when to order more.': {
    uz: 'Omborda nima bor, narxi qança va qaçon yana buyurtma beriş kerak.',
    ru: 'Что есть на складе, сколько стоит и когда заказать ещё.',
  },
  'In stock': { uz: 'Omborda', ru: 'На складе' },
  Unit: { uz: 'Ólçov birligi', ru: 'Единица измерения' },
  'Order more below': { uz: 'Şundan kamaysa, buyurtma beriş', ru: 'Заказать, если меньше' },
  'Price for one': { uz: 'Bir dona narxi', ru: 'Цена за единицу' },
  Supplier: { uz: 'Yetkazib beruvçi', ru: 'Поставщик' },
  'Income and expenses': { uz: 'Kirim va çiqim', ru: 'Доходы и расходы' },
  'Every payment in and out, with its date and reason.': {
    uz: 'Barça kirim va çiqimlar, sanasi va sababi bilan.',
    ru: 'Все поступления и платежи с датой и причиной.',
  },
  'Income or expense': { uz: 'Kirim yoki çiqim', ru: 'Доход или расход' },
  Income: { uz: 'Kirim', ru: 'Доход' },
  Expense: { uz: 'Çiqim', ru: 'Расход' },
  'Filter, group and hide columns ({count} chosen)': {
    uz: 'Filtr, guruhlaş va ustunlar (tanlangan: {count})',
    ru: 'Отбор, группы и столбцы (выбрано: {count})',
  },
  'Filter, group and hide columns': {
    uz: 'Filtr, guruhlaş va ustunlarni yaşiriş',
    ru: 'Отбор, группы и скрытие столбцов',
  },
  'A filter was left out, because it does not fit its column. Check its value below.': {
    uz: 'Bitta şart hisobga olinmadi: qiymati ustunga tóǵri kelmaydi. Uni quyida tekşiring.',
    ru: 'Одно условие не учтено: значение не подходит к столбцу. Проверьте его ниже.',
  },
  'Show only records where': {
    uz: 'Faqat şu şartlarga mos yozuvlar',
    ru: 'Показать только записи, где',
  },
  'Column, line {number}': { uz: 'Ustun, {number}-qator', ru: 'Столбец, строка {number}' },
  'Choose a column': { uz: 'Ustunni tanlang', ru: 'Выберите столбец' },
  'Question, line {number}': { uz: 'Şart, {number}-qator', ru: 'Условие, строка {number}' },
  'Value, line {number}': { uz: 'Qiymat, {number}-qator', ru: 'Значение, строка {number}' },
  'Write a date as 2026-03-31. For a yes or no column, write true or false.': {
    uz: 'Sanani 2026-03-31 kórinişida yozing. Ha yoki yóq ustuni uçun true yoki false deb yozing.',
    ru: 'Дату пишите так: 2026-03-31. Для столбца «да или нет» напишите true или false.',
  },
  'Split into groups by': { uz: 'Guruhlarga ajratiş', ru: 'Разбить на группы по столбцу' },
  'No groups': { uz: 'Guruhlarsiz', ru: 'Без групп' },
  'Columns to hide': { uz: 'Yaşiriladigan ustunlar', ru: 'Какие столбцы скрыть' },
  'Show these records': { uz: 'Yozuvlarni kórsatiş', ru: 'Показать записи' },
  'Show everything again': { uz: 'Hammasini qayta kórsatiş', ru: 'Снова показать всё' },
  'It was not saved. Check your connection and try again.': {
    uz: 'Saqlanmadi. Internet aloqasini tekşirib, qayta urinib kóring.',
    ru: 'Не сохранилось. Проверьте подключение и попробуйте ещё раз.',
  },
  'Change {column} of {record}: {value}': {
    uz: '{record}, {column}: {value}. Ózgartiriş',
    ru: '{record}, {column}: {value}. Изменить',
  },
  'Open {address} in a new tab': {
    uz: '{address} havolasini yangi oynada oçiş',
    ru: 'Открыть {address} в новой вкладке',
  },
  'Saved: {what}.': { uz: 'Saqlandi: {what}.', ru: 'Сохранено: {what}.' },
  Undo: { uz: 'Bekor qiliş', ru: 'Отменить' },
  'Put back as it was.': { uz: 'Avvalgi holiga qaytarildi.', ru: 'Возвращено как было.' },
  'Start from a ready-made table': {
    uz: 'Tayyor jadvaldan boşlang',
    ru: 'Начните с готовой таблицы',
  },
  'It becomes your own: rename it, and add, change or remove its columns.': {
    uz: 'U sizniki bóladi: nomini ózgartiring, ustunlarini qóşing, ózgartiring yoki olib taşlang.',
    ru: 'Она станет вашей: переименуйте её, добавьте, измените или уберите столбцы.',
  },
  'Make the table {name}': { uz: '{name} jadvalini yaratiş', ru: 'Создать таблицу «{name}»' },
  'Make this table': { uz: 'Şu jadvalni yaratiş', ru: 'Создать эту таблицу' },
  'Total of {count}': { uz: 'Jami: {count}', ru: 'Итого: {count}' },
  'Press a cell to change it, or a name to open the whole record.': {
    uz: 'Katakni ózgartiriş uçun uni bosing. Yozuvni tóliq oçiş uçun nomini bosing.',
    ru: 'Нажмите на ячейку, чтобы изменить её, или на название, чтобы открыть запись целиком.',
  },
  'Show all {count} in this group': {
    uz: 'Guruhdagi barça yozuvlar: {count}',
    ru: 'Показать всю группу: {count}',
  },
  'Add a row': { uz: 'Qator qóşiş', ru: 'Добавить строку' },
  'Name of the new record': { uz: 'Yangi yozuv nomi', ru: 'Название новой записи' },
  'Who can see it: {level}. To choose another level, use Create record.': {
    uz: 'Kim kóra oladi: {level}. Boşqa darajani tanlaş uçun “Yozuv qóşiş” tugmasidan foydalaning.',
    ru: 'Кто видит: {level}. Чтобы выбрать другой уровень, нажмите «Добавить запись».',
  },
};
