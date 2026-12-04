/**
 * Единый источник данных по пакетам Overflow Web.
 *
 * Отсюда берут цифры и формулировки: форма брифа (выбор пакета, условия,
 * экран подтверждения), FAQ, блок пакетов на /brief/ и на главной,
 * Telegram-текст заявки и запасное обращение в WhatsApp.
 *
 * Правила из согласованного оффера (декабрь 2026), менять только с владельцем:
 * - Strona na start — 1 000 zł, 3–5 рабочих дней, 1 страница / до 5 секций,
 * 1 язык, один основной контакт, 1 круг правок, задаток 500 + 500 zł.
 * - Strona firmowa — od 2 490 zł, 8–12 рабочих дней, до 4 страниц всего,
 * стандартная контактная форма, 2 круга правок. Сначала запрос расчёта:
 * точную сумму согласуем до заказа, задаток 50% — только после согласования.
 * - Индивидуально (калькулятор, запись, второй язык, доп. страницы, магазин) —
 * цена/срок/правки по задаче, без оплаты на этапе заявки.
 * - Домен, платный хостинг и внешние сервисы — отдельно в смете, когда нужны.
 */

export type PackageId = 'start' | 'firmowa' | 'custom';
export type PackageLang = 'pl' | 'ru' | 'en' | 'ua';

export interface PackageFacts {
  id: PackageId;
  /** Точная цена в zł; у «od»-пакета — минимальная сумма после расчёта. */
  price: number | null;
  /** true, если цифра — это «od», а точную сумму согласуем до заказа. */
  priceFrom: boolean;
  /** Доля задатка (50/50). */
  depositShare: number;
  revisions: number | null;
  daysMin: number | null;
  daysMax: number | null;
  pages: number | null;
  sectionsMax: number | null;
  languages: number;
  contactForm: boolean;
}

export const PACKAGES: Record<PackageId, PackageFacts> = {
  start: {
    id: 'start',
    price: 1000,
    priceFrom: false,
    depositShare: 0.5,
    revisions: 1,
    daysMin: 3,
    daysMax: 5,
    pages: 1,
    sectionsMax: 5,
    languages: 1,
    contactForm: false,
  },
  firmowa: {
    id: 'firmowa',
    price: 2490,
    priceFrom: true,
    depositShare: 0.5,
    revisions: 2,
    daysMin: 8,
    daysMax: 12,
    pages: 4,
    sectionsMax: null,
    languages: 1,
    contactForm: true,
  },
  custom: {
    id: 'custom',
    price: null,
    priceFrom: false,
    depositShare: 0.5,
    revisions: null,
    daysMin: null,
    daysMax: null,
    pages: null,
    sectionsMax: null,
    languages: 1,
    contactForm: true,
  },
};

export const PACKAGE_ORDER: PackageId[] = ['start', 'firmowa', 'custom'];

/** 1000 → «1 000 zł». Пробелы обычные: сумма одинаково читается и копируется. */
export function formatPLN(amount: number): string {
  const rounded = Math.round(amount);
  const s = String(rounded);
  let out = '';
  for (let i = 0; i < s.length; i += 1) {
    if (i > 0 && (s.length - i) % 3 === 0) out += ' ';
    out += s[i];
  }
  return out + ' zł';
}

/** Задаток 50/50. Для Firmowa и индивидуальных проектов — только после согласования суммы. */
export function depositFor(id: PackageId, agreed?: number | null): number | null {
  const facts = PACKAGES[id];
  if (id !== 'start') return null;
  if (agreed && agreed > 0) return Math.round(agreed * facts.depositShare);
  return facts.price === null ? null : Math.round(facts.price * facts.depositShare);
}

interface Copy {
  startName: string;
  firmowaName: string;
  customName: string;
  from: string;
  quote: string;
  /** Короткая строка состава для выбора пакета в форме. */
  pickStart: (revisions: number, min: number, max: number) => string;
  pickFirmowa: (revisions: number, min: number, max: number) => string;
  pickCustom: string;
  priceStart: (amount: string) => string;
  priceFirmowa: (from: string) => string;
  priceCustom: string;
  depositStart: (deposit: string) => string;
  depositFirmowa: string;
  depositCustom: string;
  timeStart: (min: number, max: number) => string;
  timeFirmowa: (min: number, max: number) => string;
  timeCustom: string;
  qualityStart: (revisions: number) => string;
  qualityFirmowa: (revisions: number) => string;
  qualityCustom: string;
  stepStart: (deposit: string) => string;
  stepFirmowa: string;
  stepCustom: string;
  stepAmountStart: (deposit: string, total: string) => string;
  stepAmountFirmowa: string;
  stepAmountCustom: string;
  depositSummary: (deposit: string, total: string) => string;
  depositSummaryFirmowa: string;
  depositSummaryCustom: string;
  acceptStart: (total: string, deposit: string) => string;
  acceptFirmowa: string;
  acceptCustom: string;
  checkboxStart: (amount: string) => string;
  checkboxFirmowa: string;
  checkboxCustom: string;
  header: (amount: string) => string;
  headerFirmowa: string;
  stepDescStart: string;
  stepDescFirmowa: string;
  stepDescCustom: string;
  successLeadStart: string;
  successLeadFirmowa: string;
  successLeadCustom: string;
  cardStart: string[];
  cardFirmowa: string[];
  cardCustom: string[];
}

const copy: Record<PackageLang, Copy> = {
  pl: {
    startName: 'Strona na start',
    firmowaName: 'Strona firmowa',
    customName: 'Wycena indywidualna',
    from: 'od',
    quote: 'wycena indywidualna',
    pickStart: (rev, min, max) => `1 strona · do 5 sekcji · ${rev} runda poprawek · ${min}–${max} dni roboczych`,
    pickFirmowa: (rev, min, max) => `Do 4 stron · formularz kontaktowy · ${rev} rundy poprawek · ${min}–${max} dni roboczych`,
    pickCustom: 'Kalkulator, rezerwacje, drugi język lub rozbudowany formularz',
    priceStart: (amount) => `Cena kompletna: ${amount} (bez ukrytych kosztów ani miesięcznych abonamentów za stronę).`,
    priceFirmowa: (from) => `Cena: ${from}. Dokładną kwotę podaję po wycenie zakresu — przed zamówieniem (bez ukrytych kosztów ani miesięcznych abonamentów).`,
    priceCustom: 'Wycena indywidualna — kwotę podaję po ustaleniu zakresu zadania.',
    depositStart: (deposit) => `Zadatek 50/50: ${deposit} na start prac i ${deposit} po pełnym wdrożeniu i akceptacji strony na Twoim telefonie.`,
    depositFirmowa: 'Płatność 50/50 po uzgodnieniu kwoty: 50% przed startem i 50% po pełnym wdrożeniu. Na etapie wyceny nic nie płacisz.',
    depositCustom: 'Płatność 50/50 uzgadniamy razem z kwotą i terminem — po ustaleniu zakresu.',
    timeStart: (min, max) => `Czas realizacji: orientacyjnie ${min}–${max} dni roboczych od przekazania materiałów.`,
    timeFirmowa: (min, max) => `Czas realizacji: orientacyjnie ${min}–${max} dni roboczych od przekazania materiałów.`,
    timeCustom: 'Termin ustalam po ustaleniu zakresu i otrzymaniu materiałów.',
    qualityStart: (rev) => `W cenie: wersja na telefon i komputer, podstawowe ustawienia SEO, publikacja i ${rev} runda poprawek. Formularz z przekazaniem danych, domena, płatny hosting i zewnętrzne serwisy — osobno w wycenie, gdy są potrzebne.`,
    qualityFirmowa: (rev) => `W cenie: do 4 stron łącznie ze stroną główną i kontaktem, jedna standardowa forma kontaktowa, wersja na telefon i komputer, podstawowe SEO, publikacja i ${rev} rundy poprawek. Domena, płatny hosting i zewnętrzne serwisy — osobno w wycenie.`,
    qualityCustom: 'Zakres: kalkulator, rezerwacje, drugi język, dodatkowe strony, formularz z przekazaniem danych, sklep. Liczba poprawek — pod zakres zadania.',
    stepStart: (deposit) => `Kolejny krok — wpłata zadatku (50% = ${deposit}):`,
    stepFirmowa: 'Kolejny krok — wycena zakresu:',
    stepCustom: 'Kolejny krok — wycena i termin:',
    stepAmountStart: (deposit, total) => `Zadatek: ${deposit} teraz i ${deposit} po odbiorze (50/50 od ${total}).`,
    stepAmountFirmowa: 'Bez płatności na tym etapie: najpierw wycena zakresu i uzgodnienie kwoty. Zadatek 50% — dopiero po uzgodnieniu.',
    stepAmountCustom: 'Kwotę i termin podaję po ustaleniu zakresu — na tym etapie nie ma płatności.',
    depositSummary: (deposit, total) => `${deposit} + ${deposit} (50/50 od ${total})`,
    depositSummaryFirmowa: 'brak płatności na tym etapie',
    depositSummaryCustom: 'brak płatności na tym etapie',
    acceptStart: (total, deposit) => `Zaakceptowano: ${total}, zadatek ${deposit}, rozliczenie 50/50.`,
    acceptFirmowa: 'Zaakceptowano: prośba o wycenę strony firmowej (bez płatności na tym etapie).',
    acceptCustom: 'Zaakceptowano: prośba o indywidualną wycenę zadania (bez płatności na tym etapie).',
    checkboxStart: (amount) => `Akceptuję powyższe warunki i zamawiam wdrożenie strony na kwotę ${amount} (rozliczenie 50/50).`,
    checkboxFirmowa: 'Akceptuję powyższe warunki i proszę o wycenę strony firmowej (bez płatności na tym etapie).',
    checkboxCustom: 'Akceptuję powyższe warunki i proszę o indywidualną wycenę zadania.',
    header: (amount) => `BRIEF (${amount})`,
    headerFirmowa: 'BRIEF (od 2 490 zł)',
    stepDescStart: 'Abyśmy mogli zarezerwować termin i rozpocząć składanie strony, prosimy o wpłatę zadatku:',
    stepDescFirmowa: 'Najpierw spokojnie wyceniam zakres i wracam z dokładną kwotą i terminem. Na tym etapie nie ma płatności.',
    stepDescCustom: 'Bez płatności: opisujesz zadanie, ja potwierdzam zakres i podaję kwotę oraz termin.',
    successLeadStart: 'Dziękujemy za złożenie zamówienia. Dane zostały zarejestrowane w Overflow Web.',
    successLeadFirmowa: 'Dziękujemy! Zgłoszenie przyjęte — przygotowuję wycenę zakresu i wrócę z dokładną kwotą oraz terminem. Płatność 50/50 dopiero po uzgodnieniu.',
    successLeadCustom: 'Dziękujemy! Zgłoszenie przyjęte — przygotowuję indywidualną wycenę i wrócę z kwotą oraz terminem.',
    cardStart: [
      'Jedna strona, do 5 sekcji i jeden główny sposób kontaktu.',
      'Wersja mobilna, podstawowe ustawienia SEO i publikacja.',
      '1 runda poprawek. Orientacyjnie 3–5 dni roboczych.',
      '50/50: 500 zł przed startem i 500 zł po odbiorze.',
    ],
    cardFirmowa: [
      'Do 4 stron łącznie ze stroną główną i kontaktem.',
      'Wersja mobilna, formularz kontaktowy, podstawowe SEO i publikacja.',
      '2 rundy poprawek. Orientacyjnie 8–12 dni roboczych.',
      'Najpierw wycena zakresu. Płatność 50/50 po uzgodnieniu kwoty.',
    ],
    cardCustom: [
      'Kalkulator, rezerwacje, dodatkowy język lub rozbudowany formularz.',
      'Cenę i termin określam po ustaleniu zakresu. Bez płatności na etapie wyceny.',
    ],
  },
  ru: {
    startName: 'Страница на старт',
    firmowaName: 'Страница фирменная',
    customName: 'Индивидуальная оценка',
    from: 'от',
    quote: 'индивидуальная оценка',
    pickStart: (rev, min, max) => `1 страница · до 5 секций · ${rev} круг правок · ${min}–${max} рабочих дней`,
    pickFirmowa: (rev, min, max) => `До 4 страниц · контактная форма · ${rev} круга правок · ${min}–${max} рабочих дней`,
    pickCustom: 'Калькулятор, запись, второй язык или расширенная форма',
    priceStart: (amount) => `Полная стоимость: ${amount} (без скрытых платежей и без ежемесячных абонентских плат за сайт).`,
    priceFirmowa: (from) => `Стоимость: ${from}. Точную сумму называю после расчёта объёма — до заказа (без скрытых платежей и без ежемесячных абонентских плат).`,
    priceCustom: 'Индивидуальная оценка — сумму называю после согласования объёма задачи.',
    depositStart: (deposit) => `Оплата 50/50: ${deposit} на старт работ и ${deposit} после полной сдачи и проверки сайта на вашем телефоне.`,
    depositFirmowa: 'Оплата 50/50 после согласования суммы: 50% перед стартом и 50% после полной сдачи. На этапе расчёта оплаты нет.',
    depositCustom: 'Оплату 50/50 согласуем вместе с суммой и сроком — после согласования объёма.',
    timeStart: (min, max) => `Срок: ориентировочно ${min}–${max} рабочих дней с момента получения материалов.`,
    timeFirmowa: (min, max) => `Срок: ориентировочно ${min}–${max} рабочих дней с момента получения материалов.`,
    timeCustom: 'Срок определяю после согласования объёма и получения материалов.',
    qualityStart: (rev) => `Входит: мобильная версия, базовые настройки SEO, публикация и ${rev} круг правок. Форма с передачей данных, домен, платный хостинг и внешние сервисы — отдельно в смете, когда нужны.`,
    qualityFirmowa: (rev) => `Входит: до 4 страниц всего, включая главную и контакт, одна стандартная контактная форма, мобильная версия, базовое SEO, публикация и ${rev} круга правок. Домен, платный хостинг и внешние сервисы — отдельно в смете.`,
    qualityCustom: 'Объём: калькулятор, запись, второй язык, дополнительные страницы, форма с передачей данных, магазин. Число правок — по задаче.',
    stepStart: (deposit) => `Следующий шаг — оплата задатка (50% = ${deposit}):`,
    stepFirmowa: 'Следующий шаг — расчёт объёма:',
    stepCustom: 'Следующий шаг — оценка и срок:',
    stepAmountStart: (deposit, total) => `Задаток: ${deposit} сейчас и ${deposit} после приёмки (50/50 от ${total}).`,
    stepAmountFirmowa: 'На этом этапе оплаты нет: сначала расчёт объёма и согласование суммы. Задаток 50% — только после согласования.',
    stepAmountCustom: 'Сумму и срок называю после согласования объёма — на этом этапе оплаты нет.',
    depositSummary: (deposit, total) => `${deposit} + ${deposit} (50/50 от ${total})`,
    depositSummaryFirmowa: 'на этом этапе оплаты нет',
    depositSummaryCustom: 'на этом этапе оплаты нет',
    acceptStart: (total, deposit) => `Условия приняты: ${total}, задаток ${deposit}, расчёт 50/50.`,
    acceptFirmowa: 'Условия приняты: запрос на расчёт фирменной страницы (на этом этапе оплаты нет).',
    acceptCustom: 'Условия приняты: запрос на индивидуальную оценку (на этом этапе оплаты нет).',
    checkboxStart: (amount) => `Принимаю условия заказа и заказываю разработку сайта на сумму ${amount} (расчёт 50/50).`,
    checkboxFirmowa: 'Принимаю условия заказа и прошу расчёт фирменной страницы (на этом этапе оплаты нет).',
    checkboxCustom: 'Принимаю условия заказа и прошу индивидуальную оценку задачи.',
    header: (amount) => `BRIEF (${amount})`,
    headerFirmowa: 'BRIEF (от 2 490 zł)',
    stepDescStart: 'Чтобы мы могли зарезервировать срок и начать сборку сайта, переведите задаток:',
    stepDescFirmowa: 'Сначала спокойно считаю объём и возвращаюсь с точной суммой и сроком. На этом этапе оплаты нет.',
    stepDescCustom: 'Без оплаты: вы описываете задачу, я подтверждаю объём и называю сумму и срок.',
    successLeadStart: 'Спасибо за заказ. Данные зарегистрированы в Overflow Web.',
    successLeadFirmowa: 'Спасибо! Заявка принята — готовлю расчёт объёма и вернусь с точной суммой и сроком. Оплата 50/50 только после согласования.',
    successLeadCustom: 'Спасибо! Заявка принята — готовлю индивидуальную оценку и вернусь с суммой и сроком.',
    cardStart: [
      'Одна страница, до 5 секций и один основной способ связи.',
      'Мобильная версия, базовые настройки SEO, публикация.',
      '1 круг правок. Ориентировочно 3–5 рабочих дней.',
      '50/50: 500 zł перед стартом и 500 zł после приёмки.',
    ],
    cardFirmowa: [
      'До 4 страниц всего, включая главную и контакт.',
      'Мобильная версия, контактная форма, базовое SEO и публикация.',
      '2 круга правок. Ориентировочно 8–12 рабочих дней.',
      'Сначала расчёт объёма. Оплата 50/50 после согласования суммы.',
    ],
    cardCustom: [
      'Калькулятор, запись, второй язык или расширенная форма.',
      'Цену и срок определяю после согласования объёма. На этапе расчёта оплаты нет.',
    ],
  },
  en: {
    startName: 'Starter site',
    firmowaName: 'Business site',
    customName: 'Custom quote',
    from: 'from',
    quote: 'custom quote',
    pickStart: (rev, min, max) => `1 page · up to 5 sections · ${rev} revision round · ${min}–${max} business days`,
    pickFirmowa: (rev, min, max) => `Up to 4 pages · contact form · ${rev} revision rounds · ${min}–${max} business days`,
    pickCustom: 'Calculator, bookings, a second language or an extended form',
    priceStart: (amount) => `Total price: ${amount} (no hidden fees and no monthly subscription for the site).`,
    priceFirmowa: (from) => `Price: ${from}. I give the exact amount after reviewing the scope — before the order (no hidden fees and no monthly subscription).`,
    priceCustom: 'Custom quote — I name the amount once the scope is agreed.',
    depositStart: (deposit) => `50/50 payment: ${deposit} to start and ${deposit} after full delivery and approval on your phone.`,
    depositFirmowa: '50/50 payment after the amount is agreed: 50% before the start and 50% after full delivery. Nothing is paid at the quote stage.',
    depositCustom: 'We agree the 50/50 payment together with the amount and timeline — after the scope is fixed.',
    timeStart: (min, max) => `Timeline: roughly ${min}–${max} business days from receiving the materials.`,
    timeFirmowa: (min, max) => `Timeline: roughly ${min}–${max} business days from receiving the materials.`,
    timeCustom: 'I set the timeline after we agree the scope and I receive the materials.',
    qualityStart: (rev) => `Included: mobile version, basic SEO settings, publication and ${rev} revision round. A form that sends data, domain, paid hosting and external services are quoted separately when needed.`,
    qualityFirmowa: (rev) => `Included: up to 4 pages in total, including home and contact, one standard contact form, mobile version, basic SEO, publication and ${rev} revision rounds. Domain, paid hosting and external services are quoted separately.`,
    qualityCustom: 'Scope: calculator, bookings, a second language, extra pages, a form that sends data, a shop. Revision count — by task.',
    stepStart: (deposit) => `Next step — deposit payment (50% = ${deposit}):`,
    stepFirmowa: 'Next step — scope review:',
    stepCustom: 'Next step — quote and timeline:',
    stepAmountStart: (deposit, total) => `Deposit: ${deposit} now and ${deposit} after approval (50/50 of ${total}).`,
    stepAmountFirmowa: 'No payment at this stage: first a scope review and an agreed amount. The 50% deposit comes only after we agree.',
    stepAmountCustom: 'I name the amount and timeline once the scope is agreed — no payment at this stage.',
    depositSummary: (deposit, total) => `${deposit} + ${deposit} (50/50 of ${total})`,
    depositSummaryFirmowa: 'no payment at this stage',
    depositSummaryCustom: 'no payment at this stage',
    acceptStart: (total, deposit) => `Terms accepted: ${total}, deposit ${deposit}, 50/50 split.`,
    acceptFirmowa: 'Terms accepted: request for a business site quote (no payment at this stage).',
    acceptCustom: 'Terms accepted: request for a custom quote (no payment at this stage).',
    checkboxStart: (amount) => `I accept the order terms and request website implementation for ${amount} (50/50 payment).`,
    checkboxFirmowa: 'I accept the order terms and request a business site quote (no payment at this stage).',
    checkboxCustom: 'I accept the order terms and ask for an individual quote.',
    header: (amount) => `BRIEF (${amount})`,
    headerFirmowa: 'BRIEF (from 2 490 zł)',
    stepDescStart: 'To reserve your slot and start building the site, please transfer the deposit:',
    stepDescFirmowa: 'First I calmly review the scope and come back with the exact amount and timeline. No payment at this stage.',
    stepDescCustom: 'No payment: you describe the task, I confirm the scope and name the amount and timeline.',
    successLeadStart: 'Thank you. Your project brief has been registered with Overflow Web.',
    successLeadFirmowa: 'Thank you! Request received — I am preparing the scope review and will come back with the exact amount and timeline. The 50/50 payment starts only after we agree.',
    successLeadCustom: 'Thank you! Request received — I am preparing an individual quote and will come back with the amount and timeline.',
    cardStart: [
      'One page, up to 5 sections and one main way to get in touch.',
      'Mobile version, basic SEO settings and publication.',
      '1 revision round. Roughly 3–5 business days.',
      '50/50: 500 zł before the start and 500 zł after approval.',
    ],
    cardFirmowa: [
      'Up to 4 pages in total, including home and contact.',
      'Mobile version, contact form, basic SEO and publication.',
      '2 revision rounds. Roughly 8–12 business days.',
      'Scope review first. 50/50 payment after the amount is agreed.',
    ],
    cardCustom: [
      'Calculator, bookings, a second language or an extended form.',
      'I set the price and timeline after we agree the scope. No payment at the quote stage.',
    ],
  },
  ua: {
    startName: 'Сайт на старт',
    firmowaName: 'Сайт для компанії',
    customName: 'Індивідуальна оцінка',
    from: 'від',
    quote: 'індивідуальна оцінка',
    pickStart: (rev, min, max) => `1 сторінка · до 5 секцій · ${rev} раунд правок · ${min}–${max} робочих днів`,
    pickFirmowa: (rev, min, max) => `До 4 сторінок · контактна форма · ${rev} раунди правок · ${min}–${max} робочих днів`,
    pickCustom: 'Калькулятор, запис, друга мова або розширена форма',
    priceStart: (amount) => `Повна вартість: ${amount} (без прихованих витрат і без щомісячної абонплати за сайт).`,
    priceFirmowa: (from) => `Вартість: ${from}. Точну суму називаю після оцінки обсягу — до замовлення (без прихованих витрат і без щомісячної абонплати).`,
    priceCustom: 'Індивідуальна оцінка — суму називаю після узгодження обсягу задачі.',
    depositStart: (deposit) => `Оплата 50/50: ${deposit} на старт робіт і ${deposit} після повної здачі та перевірки сайту на вашому телефоні.`,
    depositFirmowa: 'Оплата 50/50 після узгодження суми: 50% перед стартом і 50% після повної здачі. На етапі оцінки оплати немає.',
    depositCustom: 'Оплату 50/50 узгоджуємо разом із сумою та терміном — після узгодження обсягу.',
    timeStart: (min, max) => `Термін: орієнтовно ${min}–${max} робочих днів з моменту отримання матеріалів.`,
    timeFirmowa: (min, max) => `Термін: орієнтовно ${min}–${max} робочих днів з моменту отримання матеріалів.`,
    timeCustom: 'Термін визначаю після узгодження обсягу та отримання матеріалів.',
    qualityStart: (rev) => `Входить: мобільна версія, базові налаштування SEO, публікація та ${rev} раунд правок. Форма з передаванням даних, домен, платний хостинг і зовнішні сервіси — окремо у кошторисі, коли потрібні.`,
    qualityFirmowa: (rev) => `Входить: до 4 сторінок загалом, включно з головною та контактом, одна стандартна контактна форма, мобільна версія, базове SEO, публікація та ${rev} раунди правок. Домен, платний хостинг і зовнішні сервіси — окремо у кошторисі.`,
    qualityCustom: 'Обсяг: калькулятор, запис, друга мова, додаткові сторінки, форма з передаванням даних, магазин. Кількість правок — за задачею.',
    stepStart: (deposit) => `Наступний крок — внесення завдатку (50% = ${deposit}):`,
    stepFirmowa: 'Наступний крок — оцінка обсягу:',
    stepCustom: 'Наступний крок — оцінка та термін:',
    stepAmountStart: (deposit, total) => `Завдаток: ${deposit} зараз і ${deposit} після приймання (50/50 від ${total}).`,
    stepAmountFirmowa: 'На цьому етапі оплати немає: спочатку оцінка обсягу й узгодження суми. Завдаток 50% — лише після узгодження.',
    stepAmountCustom: 'Суму й термін називаю після узгодження обсягу — на цьому етапі оплати немає.',
    depositSummary: (deposit, total) => `${deposit} + ${deposit} (50/50 від ${total})`,
    depositSummaryFirmowa: 'на цьому етапі оплати немає',
    depositSummaryCustom: 'на цьому етапі оплати немає',
    acceptStart: (total, deposit) => `Умови прийнято: ${total}, завдаток ${deposit}, розрахунок 50/50.`,
    acceptFirmowa: 'Умови прийнято: запит на оцінку сайту для компанії (на цьому етапі оплати немає).',
    acceptCustom: 'Умови прийнято: запит на індивідуальну оцінку (на цьому етапі оплати немає).',
    checkboxStart: (amount) => `Приймаю умови замовлення та замовляю розробку сайту на суму ${amount} (розрахунок 50/50).`,
    checkboxFirmowa: 'Приймаю умови замовлення та прошу оцінку сайту для компанії (на цьому етапі оплати немає).',
    checkboxCustom: 'Приймаю умови замовлення та прошу індивідуальну оцінку задачі.',
    header: (amount) => `BRIEF (${amount})`,
    headerFirmowa: 'BRIEF (від 2 490 zł)',
    stepDescStart: 'Щоб ми могли зарезервувати строк і почати збирання сайту, перекажіть завдаток:',
    stepDescFirmowa: 'Спочатку спокійно оцінюю обсяг і повертаюся з точною сумою та строком. На цьому етапі оплати немає.',
    stepDescCustom: 'Без оплати: ви описуєте задачу, я підтверджую обсяг і називаю суму та строк.',
    successLeadStart: 'Дякуємо за замовлення. Дані зареєстровано в Overflow Web.',
    successLeadFirmowa: 'Дякуємо! Заявку прийнято — готую оцінку обсягу й повернуся з точною сумою та строком. Оплата 50/50 лише після узгодження.',
    successLeadCustom: 'Дякуємо! Заявку прийнято — готую індивідуальну оцінку й повернуся із сумою та строком.',
    cardStart: [
      'Одна сторінка, до 5 секцій і один основний спосіб зв’язку.',
      'Мобільна версія, базові налаштування SEO і публікація.',
      '1 раунд правок. Орієнтовно 3–5 робочих днів.',
      '50/50: 500 zł до старту і 500 zł після приймання.',
    ],
    cardFirmowa: [
      'До 4 сторінок загалом, включно з головною та контактом.',
      'Мобільна версія, контактна форма, базове SEO і публікація.',
      '2 раунди правок. Орієнтовно 8–12 робочих днів.',
      'Спочатку оцінка обсягу. Оплата 50/50 після узгодження суми.',
    ],
    cardCustom: [
      'Калькулятор, запис, друга мова або розширена форма.',
      'Ціну й термін визначаю після узгодження обсягу. На етапі оцінки оплати немає.',
    ],
  },
};

export function packageCopy(lang: PackageLang): Copy {
  return copy[lang] ?? copy.pl;
}

export function packageName(id: PackageId, lang: PackageLang): string {
  const t = packageCopy(lang);
  if (id === 'start') return t.startName;
  if (id === 'firmowa') return t.firmowaName;
  return t.customName;
}

export interface PackageCard {
  id: PackageId;
  name: string;
  price: string;
  lines: string[];
}

/** Три карточки пакетов для /brief/ и главной. Цифры — только из PACKAGES. */
export function packageCards(lang: PackageLang): PackageCard[] {
  const t = packageCopy(lang);
  return PACKAGE_ORDER.map((id) => ({
    id,
    name: packageName(id, lang),
    price: priceLabel(id, lang),
    lines: id === 'start' ? t.cardStart : id === 'firmowa' ? t.cardFirmowa : t.cardCustom,
  }));
}

/** Подпись под выбором пакета в форме: срок, объём и число правок. */
export function packagePickNote(id: PackageId, lang: PackageLang): string {
  const t = packageCopy(lang);
  const facts = PACKAGES[id];
  if (id === 'start') return t.pickStart(facts.revisions as number, facts.daysMin as number, facts.daysMax as number);
  if (id === 'firmowa') return t.pickFirmowa(facts.revisions as number, facts.daysMin as number, facts.daysMax as number);
  return t.pickCustom;
}

/** «1 000 zł» / «od 2 490 zł» / «wycena indywidualna». */
export function priceLabel(id: PackageId, lang: PackageLang, agreed?: number | null): string {
  const t = packageCopy(lang);
  const facts = PACKAGES[id];
  if (facts.price === null) return t.quote;
  if (id === 'firmowa') {
    const total = agreed && agreed > 0 ? agreed : facts.price;
    return `${t.from} ${formatPLN(total)}`;
  }
  return formatPLN(facts.price);
}

/** Строка суммы для заголовков/Telegram. */
export function amountLabel(id: PackageId, lang: PackageLang, agreed?: number | null): string {
  return priceLabel(id, lang, agreed);
}

export interface TermsView {
  id: PackageId;
  name: string;
  price: string;
  amount: string;
  total: number | null;
  deposit: number | null;
  depositLabel: string;
  lines: { price: string; deposit: string; time: string; quality: string };
  stepTitle: string;
  stepDesc: string;
  stepAmount: string;
  checkbox: string;
  header: string;
  successLead: string;
  depositSummary: string;
  acceptLabel: string;
  payBox: boolean;
}

/**
 * Все тексты условий для выбранного пакета. Одна точка правды для формы,
 * экрана подтверждения, Telegram и WhatsApp.
 *
 * Для Firmowa и индивидуальных проектов сумма не подставляется: сначала
 * запрос расчёта, оплата — только после согласования суммы.
 */
export function termsFor(id: PackageId, lang: PackageLang, _agreed?: number | null): TermsView {
  const t = packageCopy(lang);
  const facts = PACKAGES[id];

  if (id === 'firmowa') {
    return {
      id,
      name: t.firmowaName,
      price: priceLabel(id, lang),
      amount: t.quote,
      total: null,
      deposit: null,
      depositLabel: '—',
      lines: {
        price: t.priceFirmowa(`${t.from} ${formatPLN(facts.price as number)}`),
        deposit: t.depositFirmowa,
        time: t.timeFirmowa(facts.daysMin as number, facts.daysMax as number),
        quality: t.qualityFirmowa(facts.revisions as number),
      },
      stepTitle: t.stepFirmowa,
      stepDesc: t.stepDescFirmowa,
      stepAmount: t.stepAmountFirmowa,
      checkbox: t.checkboxFirmowa,
      header: t.headerFirmowa,
      successLead: t.successLeadFirmowa,
      depositSummary: t.depositSummaryFirmowa,
      acceptLabel: t.acceptFirmowa,
      payBox: false,
    };
  }

  if (id === 'start') {
    const total = facts.price as number;
    const deposit = Math.round(total * facts.depositShare);
    const totalLabel = formatPLN(total);
    const depositLabel = formatPLN(deposit);
    return {
      id,
      name: t.startName,
      price: priceLabel(id, lang),
      amount: totalLabel,
      total,
      deposit,
      depositLabel,
      lines: {
        price: t.priceStart(totalLabel),
        deposit: t.depositStart(depositLabel),
        time: t.timeStart(facts.daysMin as number, facts.daysMax as number),
        quality: t.qualityStart(facts.revisions as number),
      },
      stepTitle: t.stepStart(depositLabel),
      stepDesc: t.stepDescStart,
      stepAmount: t.stepAmountStart(depositLabel, totalLabel),
      checkbox: t.checkboxStart(totalLabel),
      header: t.header(totalLabel),
      successLead: t.successLeadStart,
      depositSummary: t.depositSummary(depositLabel, totalLabel),
      acceptLabel: t.acceptStart(totalLabel, depositLabel),
      payBox: true,
    };
  }

  return {
    id,
    name: t.customName,
    price: priceLabel(id, lang),
    amount: t.quote,
    total: null,
    deposit: null,
    depositLabel: '—',
    lines: {
      price: t.priceCustom,
      deposit: t.depositCustom,
      time: t.timeCustom,
      quality: t.qualityCustom,
    },
    stepTitle: t.stepCustom,
    stepDesc: t.stepDescCustom,
    stepAmount: t.stepAmountCustom,
    checkbox: t.checkboxCustom,
    header: t.header(t.quote),
    successLead: t.successLeadCustom,
    depositSummary: t.depositSummaryCustom,
    acceptLabel: t.acceptCustom,
    payBox: false,
  };
}
