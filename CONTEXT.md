---
name: overflow-portfolio-source
description: Исходники личного портфолио-сайта overflow (Astro + GSAP, 4 языка); сюда — за правками сайта и кейсов
status: живой
updated: 2026-11-21
---

# Портфолио overflow (исходники) — паспорт проекта

- **Что это:** исходный код личного портфолио-сайта фрилансера-фронтендера (Astro, GSAP + Lenis, 4 языка: PL, RU, EN, UA, 15 кейсов в `src\content\cases\`).
- **Статус:** живой — менялся за последние 14 дней; файлы менялись последний раз 2026-11-17.
- **Где результат:** сайт https://overflow-web.pl (записан в `context_for_claude.md` как целевой домен; деплой через `.github\workflows\deploy-pages.yml`).
- **Кто пишет:** Владелец и нейросети по его команде (брифинг для Claude — `context_for_claude.md`).
- **Команды:** `npm run dev` (разработка), `npm run build` (сборка Astro).
- **Ссылки:** входного AGENTS/README нет, брифинг — `context_for_claude.md`; чек-лист адаптива — `docs\RESPONSIVE_QA_CHECKLIST.md`. Связанный скилл: не указано.
- **Важно:** папка очень большая (~19 тыс. файлов из-за `public\` и `scratch\`); не сканировать рекурсивно.

## Журнал 2026-12-02 — закрытие аудита overflow-web.pl (Боря, DeepAI Code)

Полный аудит: `06_INBOX6-12-02-overflow-web-audit.md`. Сделано по его «Порядку работ» (код, без коммита и деплоя):

- **P0-1 секрет в браузере.** Токен Telegram убран из бандла: `src\lib\leads.ts` (`sendLead`, читает `import.meta.env.PUBLIC_LEADS_ENDPOINT`), формы зовут только его. Эндпоинт развёрнут: Vercel-функция `leads-endpointpi\lead.js` → **https://overflow-leads-web.vercel.app/api/lead** (allowlist origin, лимит тела 8 КБ, rate-limit 12/ч, секреты `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` только в переменных Vercel; ничего не хранит). `.env.example` + workflow `deploy-pages.yml` теперь берут `PUBLIC_LEADS_ENDPOINT` из Variables репозитория. Проверено: в `dist\` нет ни токена, ни chat_id, ни `api.telegram.org`.
- **P0-2 честная отправка.** `BriefForm` показывает экран успеха только если `sendLead` вернул `true`, иначе — экран `#brief-handoff` с уже собранным сообщением в WhatsApp и mailto. `Contact`/`new/contact` при неудаче пишут правду и не прячут форму в «успех».
- **P0-3/P0-4 битые ссылки.** `publicooking\` (index.html + style.css + tokens.css) теперь обычные файлы в репо — `/booking/` больше не 404; у `archline`-демо ссылка на `/archline-old/` заменена на якорь `#compare` внутри демо.
- **P1-5 приватность.** Пункт 2 политики переписан на PL/RU/EN/UA под фактическую схему (свой эндпоинт → Telegram, ничего не хранится, при сбое — прямой контакт); дата «обновлено» → декабрь 2026. Добавлен обязательный чекбокс согласия с ссылкой на политику: бриф-форма, `Contact`, `/new/contact`.
- **P1-6 RU-описания.** У `archline/denty/modulart/schedulehub` мастер-поля `tagline/summary` переведены на русский (PL остался в `translations.pl`). Попутно найден баг YAML: `summary` с ` #` (hex-цвет) обрезался комментарием — значения в кавычках, описания снова полные.
- **P1-7 демо.** Единое правило для 18 папок `public\<демо>\index.html`: `noindex, follow` + `canonical` на страницу кейса (кроме `stepbystep`, где был внешний canonical — тоже сведён к кейсу).
- **P2.** Контраст `.ftr-col-label` (убран `opacity:.7` → 4.51:1 на #f4f2ec), `h3.hero-meta-label` → `p`, убран `aria-label` с карточек мобильной галереи (несовпадал с видимым текстом), `/form/` = noindex + canonical на `/brief/`, `/dark/` и `/editorial/` → `noindex, follow`, переключатель языка на 404 ведёт на главную, а не на `/404/`, ссылки на демо без хвоста `index.html`, `description` длиннее ~160 знаков подрезается по слову (411 страниц, 0 длинных), `og:image` для кейсов = обложка кейса (`getCaseOgImage`).

Проверки: `npm run build` — 411 страниц, 0 ошибок; прогон 14 страниц через Playwright (1280 и 390) — 0 ошибок консоли, 0 failed requests, горизонтального переполнения нет; отправка формы без эндпоинта даёт экран handoff, не «успех».

Сделано по «да» Владельца. Осталось от Владельца:
1. `/revoke` у @BotFather — старый токен скомпрометирован (он в истории git и в живом бандле до этого деплоя).
2. ~~Задеплоить эндпоинт~~ — **сделано 02.12**: Vercel `overflow-leads` в проде, `PUBLIC_LEADS_ENDPOINT` записан в Variables репозитория, проверено тестовыми заявками (дошли в бота). После `/revoke` нужно только обновить `TELEGRAM_BOT_TOKEN` в переменных Vercel (инструкция в `leads-endpoint/README.md`).
3. Правки закоммичены и задеплоены по команде Владельца (02.12).

Осталось из аудита: NIP/REGON/адрес в Impressum (нужны данные), уникальные `og:image` для тиров 2, локализация заголовков кейсов по языкам, 301 для `index.html`-дублей (на GitHub Pages доступен только canonical — он стоит).
