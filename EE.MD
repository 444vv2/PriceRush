
покращити ui -- 2 ( 
Логування: 1)переробити cторінки реєстрації і логування
Загалом: 1)додати кнопку сривання оверлею на телефон 
)

добавити можливість записувати витрати на продукти?? обдумати 

авир срапінг ?? 


Чого не вистачає для завершення Фази 6:
GraphQL API для алертів цін (apps/api):
У apps/api взагалі відсутній модуль PriceAlerts / Alerts:
Немає моделі PriceAlert.
Немає Query: myAlerts: [PriceAlert!]!.
Немає Mutation: createPriceAlert(productId: ID!, targetPrice: Decimal, notifyOnAnyDrop: Boolean = true): PriceAlert!.
Немає Mutation: deletePriceAlert(id: ID!): Boolean!.
Kafka Consumer у мікросервісі apps/notifier:
У apps/notifier зараз немає консюмера Kafka. Сервіс запускається як HTTP-сервер для бота, але не слухає топік price-events.
Потрібно запустити KafkaConsumer для топіка price-events (група notifier-group).
Логіка фільтрації сповіщень за порогами цін (apps/notifier):
Зараз 
ProductNotificationService
 шле сповіщення просто всім, у кого товар у favorites.
Потрібно: при отриманні події з price-events (price_dropped або зміна ціни) шукати записи з таблиці price_alerts:
Чи встановлено notifyOnAnyDrop == true?
Або якщо вказано targetPrice: чи поточна price <= targetPrice?
Чи підключений у користувача Telegram (telegram_chat_id != null).
Якщо так — відправляти форматовану картку знижки через бота.
UI створення та перегляду алертів (apps/web):
Кнопка "Створити алерт 🔔" на картці/сторінці товару з модальним вікном: вибір цільової ціни (targetPrice) або прапорець "Сповіщати про будь-яке падіння ціни".
Сторінка або розділ "Мої сповіщення" (/alerts або в особистому кабінеті), де користувач бачить список своїх підписок на товари та може їх скасувати (deletePriceAlert).