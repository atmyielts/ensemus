// What a message sent outside the app says in Uzbek and Russian: every email, and the alerts on Telegram and phones.
// The English stays where it is used and is its own key, as in the web app (ADR-075). The words follow
// docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to check them.
export const MESSAGE_LANGUAGES = ['en', 'uz', 'ru'] as const;
export type MessageLanguage = (typeof MESSAGE_LANGUAGES)[number];

/** The language someone chose, as the database keeps it. Nothing chosen, or anything unknown, is English. */
export const messageLanguage = (value: unknown): MessageLanguage =>
  (MESSAGE_LANGUAGES as readonly unknown[]).includes(value) ? (value as MessageLanguage) : 'en';

type Words = Readonly<Record<string, { uz: string; ru: string }>>;

export const MESSAGE_WORDS: Words = {
  'The Ensemus team': { uz: 'Ensemus jamoasi', ru: 'Команда Ensemus' },
  'Hello,': { uz: 'Assalomu alaykum!', ru: 'Здравствуйте!' },
  'Hi {name},': { uz: 'Assalomu alaykum, {name}!', ru: 'Здравствуйте, {name}!' },
  Someone: { uz: 'Hamkasbingiz', ru: 'Ваш коллега' },
  'If the button does not work, copy this address into your browser:': {
    uz: 'Tugma işlamasa, bu havolani nusxalab, brauzerda oçing:',
    ru: 'Если кнопка не работает, скопируйте эту ссылку и откройте её в браузере:',
  },

  // A new password.
  'Reset your Ensemus password': {
    uz: 'Ensemus parolini tiklaş',
    ru: 'Восстановление пароля в Ensemus',
  },
  'Someone asked to reset the password for your Ensemus account. If that was you, choose a new password here.':
    {
      uz: 'Ensemus hisobingiz parolini tiklaş sóraldi. Agar buni siz sóragan bólsangiz, yangi parol órnating.',
      ru: 'Мы получили запрос на восстановление пароля к вашему аккаунту Ensemus. Если его отправили вы, задайте новый пароль.',
    },
  'Choose a new password': { uz: 'Yangi parol órnatiş', ru: 'Задать новый пароль' },
  "The link works once, for the next {minutes} minutes. If you didn't ask, you can ignore this email: your password stays as it is.":
    {
      uz: 'Havola {minutes} daqiqa va faqat bir marta işlaydi. Agar siz sóramagan bólsangiz, bu xatga e’tibor bermang: parolingiz ózgarmaydi.',
      ru: 'Ссылка сработает один раз и действует {minutes} мин. Если вы ничего не запрашивали, просто не обращайте внимания на это письмо: пароль останется прежним.',
    },

  // A new account's address.
  'Confirm your email address for Ensemus': {
    uz: 'Ensemus uçun elektron poçta manzilingizni tasdiqlang',
    ru: 'Подтвердите адрес электронной почты для Ensemus',
  },
  'Someone created an Ensemus account that signs in as {account}. If that was you, confirm that this is your email address. It lets us tell you when something needs you, and helps you back in if you ever forget your password.':
    {
      uz: 'Ensemus’da {account} manzili bilan hisob oçildi. Agar uni siz oçgan bólsangiz, bu sizning elektron poçta manzilingiz ekanini tasdiqlang. Şunda sizdan biror narsa kerak bólsa, xabar beramiz. Parolni unutsangiz, qayta kirişga yordam beramiz.',
      ru: 'В Ensemus создан аккаунт, для входа в который используется адрес {account}. Если его создали вы, подтвердите, что это ваша почта. Так мы сможем сообщать вам о важном и помочь со входом, если вы забудете пароль.',
    },
  'Someone created an Ensemus account with this email address. If that was you, confirm that the address is yours.':
    {
      uz: 'Ensemus’da şu elektron poçta manzili bilan hisob oçildi. Agar uni siz oçgan bólsangiz, manzil sizniki ekanini tasdiqlang.',
      ru: 'В Ensemus создан аккаунт с этим адресом электронной почты. Если его создали вы, подтвердите, что адрес ваш.',
    },
  'Confirm my email address': { uz: 'Manzilimni tasdiqlaş', ru: 'Подтвердить адрес' },
  "The link works for the next {hours} hours. Open it where you're signed in to Ensemus, or be ready to choose a password.":
    {
      uz: 'Havola {hours} soat işlaydi. Uni Ensemus’ga kirgan qurilmangizda oçing. Boşqa joyda oçsangiz, parol órnatişingiz kerak bóladi.',
      ru: 'Ссылка действует {hours} ч. Откройте её там, где вы вошли в Ensemus. В другом месте понадобится задать пароль.',
    },
  "If you didn't create this account, don't follow the link. The address stays unconfirmed, and you don't need to do anything else.":
    {
      uz: 'Agar bu hisobni siz oçmagan bólsangiz, havolani bosmang. Manzil tasdiqlanmay qoladi, boşqa iş qiliş şart emas.',
      ru: 'Если вы не создавали этот аккаунт, не переходите по ссылке. Адрес останется неподтверждённым, больше ничего делать не нужно.',
    },

  // Another address.
  'Approve the change to your Ensemus email address': {
    uz: 'Ensemus’dagi elektron poçta manzilingiz almaştirilişini tasdiqlang',
    ru: 'Подтвердите смену адреса электронной почты в Ensemus',
  },
  "Someone asked to move your Ensemus account to {address}. If that was you, approve it here, and we'll send one last link to the new address.":
    {
      uz: 'Ensemus hisobingizning elektron poçta manzilini almaştiriş sóraldi. Yangi manzil: {address}. Agar buni siz sóragan bólsangiz, şu yerda tasdiqlang. Keyin yangi manzilga oxirgi havolani yuboramiz.',
      ru: 'Мы получили запрос на перенос вашего аккаунта Ensemus на адрес {address}. Если его отправили вы, подтвердите смену. После этого мы отправим последнюю ссылку на новый адрес.',
    },
  'Approve the change': { uz: 'Ózgarişni tasdiqlaş', ru: 'Подтвердить смену' },
  "The link works for the next {hours} hours. If you didn't ask for this, don't follow the link, and change your password to be safe.":
    {
      uz: 'Havola {hours} soat işlaydi. Agar buni siz sóramagan bólsangiz, havolani bosmang va ehtiyot uçun parolingizni almaştiring.',
      ru: 'Ссылка действует {hours} ч. Если вы этого не запрашивали, не переходите по ссылке и на всякий случай смените пароль.',
    },
  'Confirm your new email address for Ensemus': {
    uz: 'Ensemus uçun yangi elektron poçta manzilingizni tasdiqlang',
    ru: 'Подтвердите новый адрес электронной почты для Ensemus',
  },
  'Someone asked to move the Ensemus account that signs in as {account} to this email address. If that was you, finish the move here.':
    {
      uz: 'Ensemus hisobining elektron poçta manzilini şu manzilga almaştiriş sóraldi. Hozirgi manzil: {account}. Agar buni siz sóragan bólsangiz, almaştirişni yakunlang.',
      ru: 'Мы получили запрос на перенос аккаунта Ensemus с адреса {account} на этот адрес. Если его отправили вы, завершите перенос.',
    },
  'Someone asked to move an Ensemus account to this email address. If that was you, finish the move here.':
    {
      uz: 'Ensemus hisobining elektron poçta manzilini şu manzilga almaştiriş sóraldi. Agar buni siz sóragan bólsangiz, almaştirişni yakunlang.',
      ru: 'Мы получили запрос на перенос аккаунта Ensemus на этот адрес. Если его отправили вы, завершите перенос.',
    },
  'Use this email address': { uz: 'Şu manzilga ótiş', ru: 'Использовать этот адрес' },
  "The link works for the next {hours} hours, where you're signed in to that account. If it isn't yours, don't follow the link: nothing changes, and you don't need to do anything else.":
    {
      uz: 'Havola {hours} soat, şu hisobga kirgan qurilmangizda işlaydi. Agar hisob sizniki bólmasa, havolani bosmang: heç narsa ózgarmaydi, boşqa iş qiliş şart emas.',
      ru: 'Ссылка действует {hours} ч и работает там, где вы вошли в этот аккаунт. Если он не ваш, не переходите по ссылке: ничего не изменится, больше ничего делать не нужно.',
    },

  // Something about the account changed.
  'Your Ensemus password was changed': {
    uz: 'Ensemus parolingiz ózgartirildi',
    ru: 'Пароль к вашему аккаунту Ensemus изменён',
  },
  'The password for your Ensemus account was just changed, and you were signed out everywhere else. If that was you, there is nothing more to do.':
    {
      uz: 'Ensemus hisobingiz paroli hozirgina ózgartirildi va boşqa hamma qurilmalarda hisobingizdan çiqildi. Agar buni siz qilgan bólsangiz, boşqa iş qiliş şart emas.',
      ru: 'Пароль к вашему аккаунту Ensemus только что изменён, на всех остальных устройствах выполнен выход. Если это сделали вы, больше ничего не нужно.',
    },
  "If it wasn't you, reset your password straight away, and tell whoever looks after Ensemus at your company.":
    {
      uz: 'Agar buni siz qilmagan bólsangiz, darhol parolni tiklang va kompaniyangizda Ensemus’ni boşqaradigan mutaxassisga xabar bering.',
      ru: 'Если это были не вы, сразу восстановите пароль и сообщите тому, кто отвечает за Ensemus в вашей компании.',
    },
  'Reset my password': { uz: 'Parolni tiklaş', ru: 'Восстановить пароль' },
  'Your Ensemus email address was changed': {
    uz: 'Ensemus’dagi elektron poçta manzilingiz almaştirildi',
    ru: 'Адрес электронной почты в Ensemus изменён',
  },
  'Your Ensemus account was just moved away from {account}. It signs in with a different email address now, and was signed out everywhere else. If that was you, there is nothing more to do.':
    {
      uz: 'Ensemus hisobingizning elektron poçta manzili hozirgina almaştirildi. Eski manzil: {account}. Endi hisobga boşqa manzil bilan kiriladi, boşqa hamma qurilmalarda hisobdan çiqildi. Agar buni siz qilgan bólsangiz, boşqa iş qiliş şart emas.',
      ru: 'Ваш аккаунт Ensemus больше не связан с адресом {account}. Теперь для входа используется другой адрес, на всех остальных устройствах выполнен выход. Если это сделали вы, больше ничего не нужно.',
    },
  "If it wasn't you, tell whoever looks after Ensemus at your company straight away. They can stop the account from being used while you get it back.":
    {
      uz: 'Agar buni siz qilmagan bólsangiz, darhol kompaniyangizda Ensemus’ni boşqaradigan mutaxassisga xabar bering. Siz hisobni qaytarib olguningizça, u hisobdan foydalanişni tóxtatib turişi mumkin.',
      ru: 'Если это были не вы, сразу сообщите тому, кто отвечает за Ensemus в вашей компании. Он сможет закрыть доступ к аккаунту, пока вы его возвращаете.',
    },

  // An invitation.
  '{inviter} invited you to {organization} on Ensemus': {
    uz: '{organization}: Ensemus’ga taklif ({inviter})',
    ru: '{organization}: приглашение в Ensemus ({inviter})',
  },
  '{inviter} invited you to join {organization} on Ensemus, where the team keeps its work, approvals and knowledge.':
    {
      uz: '{inviter} sizni Ensemus’dagi “{organization}” taşkilotiga qóşilişga taklif qildi. Jamoaning vazifalari, tasdiq sórovlari va bilimlar bazasi şu yerda.',
      ru: '{inviter} приглашает вас в организацию «{organization}» в Ensemus. Здесь команда ведёт задачи, согласования и базу знаний.',
    },
  'Join {organization}': {
    uz: 'Taklifni qabul qiliş: {organization}',
    ru: 'Принять приглашение: {organization}',
  },
  "The invitation works once, for this email address, and expires in {days} days. If you weren't expecting it, you can ignore this email.":
    {
      uz: 'Taklif faqat şu elektron poçta manzili uçun, bir marta işlaydi. Muddati: {days} kun. Agar uni kutmagan bólsangiz, bu xatga e’tibor bermang.',
      ru: 'Приглашение действует только для этого адреса и сработает один раз. Срок действия, дней: {days}. Если вы его не ждали, просто не обращайте внимания на это письмо.',
    },

  // One thing that happened.
  'Reminder: {title}': { uz: 'Eslatma: {title}', ru: 'Напоминание: {title}' },
  "A reminder from {organization}: {title}. It's still waiting for you.": {
    uz: '“{organization}” taşkilotidan eslatma. {title}. Bu hali ham sizni kutmoqda.',
    ru: 'Напоминание от организации «{organization}». {title}. Это всё ещё ждёт вас.',
  },
  '{title} in {organization}.': {
    uz: '“{organization}” taşkiloti. {title}.',
    ru: 'Организация «{organization}». {title}.',
  },
  'Open it in Ensemus': { uz: 'Ensemus’da oçiş', ru: 'Открыть в Ensemus' },
  "To keep your company's work private, the details are only shown in Ensemus after you sign in.": {
    uz: 'Kompaniyangiz ma’lumotlari maxfiy qolişi uçun tafsilotlar faqat Ensemus’ga kirgandan keyin kórinadi.',
    ru: 'Чтобы рабочие данные вашей компании оставались закрытыми, подробности видны только в Ensemus после входа.',
  },
  "You're getting this because of your email settings for {organization}.": {
    uz: 'Bu xat “{organization}” taşkiloti uçun tanlagan xat sozlamalaringiz bóyiça yuborildi.',
    ru: 'Вы получили это письмо согласно вашим настройкам писем для организации «{organization}».',
  },
  "You're getting this because it's about your company's access to Ensemus, and can't be turned off.":
    {
      uz: 'Bu xat kompaniyangizning Ensemus’dan foydalaniş huquqiga oid, şuning uçun uni óçirib qóyib bólmaydi.',
      ru: 'Это письмо о доступе вашей компании к Ensemus, поэтому отключить такие письма нельзя.',
    },
  'Choose what we email you': {
    uz: 'Qaysi xatlar kelişini tanlaş',
    ru: 'Выбрать, какие письма получать',
  },
  'Stop these emails': { uz: 'Bunday xatlarni tóxtatiş', ru: 'Не получать такие письма' },

  // Once a day.
  'Your daily {topic} summary for {organization}': {
    uz: '{organization}: kunlik xulosa ({topic})',
    ru: '{organization}: сводка за день ({topic})',
  },
  "Here's your {topic} in {organization} since your last summary: {count} update.": {
    uz: '“{organization}” taşkilotida oldingi xulosadan beri yangiliklar soni: {count}. Mavzu: {topic}.',
    ru: 'Что нового в организации «{organization}» с прошлой сводки. Тема: {topic}. Обновлений: {count}.',
  },
  "Here's your {topic} in {organization} since your last summary: {count} updates.": {
    uz: '“{organization}” taşkilotida oldingi xulosadan beri yangiliklar soni: {count}. Mavzu: {topic}.',
    ru: 'Что нового в организации «{organization}» с прошлой сводки. Тема: {topic}. Обновлений: {count}.',
  },
  'Open your inbox': { uz: 'Xabarlarni oçiş', ru: 'Открыть входящие' },
  "You're getting this daily summary of {topic} because of your email settings for {organization}.":
    {
      uz: 'Bu kunlik xulosa “{organization}” taşkiloti uçun tanlagan xat sozlamalaringiz bóyiça yuborildi. Mavzu: {topic}.',
      ru: 'Вы получили эту сводку согласно вашим настройкам писем для организации «{organization}». Тема: {topic}.',
    },
  'approvals and reviews': { uz: 'tasdiq va tekşiruvlar', ru: 'согласования и проверки' },
  'answers and mentions': { uz: 'javoblar va sizga atalgan izohlar', ru: 'ответы и упоминания' },
  billing: { uz: 'tólovlar', ru: 'оплата' },
  support: { uz: 'yordam xizmati', ru: 'поддержка' },
  activity: { uz: 'boşqa yangiliklar', ru: 'другие события' },

  // Alerts on Telegram and phones.
  'Something is waiting for your decision in Ensemus.': {
    uz: 'Ensemus’da qaroringiz kutilmoqda.',
    ru: 'В Ensemus ждут вашего решения.',
  },
  'You have an answer or a mention in Ensemus.': {
    uz: 'Ensemus’da sizga javob berişdi yoki izohda sizni belgilaşdi.',
    ru: 'В Ensemus вам ответили или упомянули вас.',
  },
  'There is billing news for your company in Ensemus.': {
    uz: 'Ensemus’da kompaniyangiz tólovlari bóyiça yangilik bor.',
    ru: 'В Ensemus есть новости об оплате для вашей компании.',
  },
  'Support has replied to you in Ensemus.': {
    uz: 'Ensemus’da yordam xizmati sizga javob berdi.',
    ru: 'В Ensemus вам ответила служба поддержки.',
  },
  'There is something new for you in Ensemus.': {
    uz: 'Ensemus’da siz uçun yangilik bor.',
    ru: 'В Ensemus для вас есть новости.',
  },
  'Something about your company’s access to Ensemus has changed.': {
    uz: 'Kompaniyangizning Ensemus’dan foydalaniş huquqi ózgardi.',
    ru: 'Условия доступа вашей компании к Ensemus изменились.',
  },
};

/** One phrase in a language. Values fill it in one pass, so what a person wrote is never read as a placeholder. */
export function messageText(
  language: MessageLanguage,
  english: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  const known = Object.hasOwn(MESSAGE_WORDS, english) ? MESSAGE_WORDS[english] : undefined;
  const words = language === 'en' ? english : (known?.[language] ?? english);
  return words.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : whole,
  );
}
