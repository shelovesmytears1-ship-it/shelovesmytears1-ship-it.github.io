# leads-endpoint — приёмник заявок overflow-web.pl

Одна серверная функция Vercel: `api/lead.js`.

```
браузер (форма) ──POST──▶ https://overflow-leads-web.vercel.app/api/lead ──▶ Telegram-бот
```

- Токен бота живёт **только** в переменных проекта Vercel (`TELEGRAM_BOT_TOKEN`,
  `TELEGRAM_CHAT_ID`), в коде сайта его нет и быть не может.
- Принимает только `POST`, только с доверенных origin (overflow-web.pl, github.io,
  localhost:4321 для локальной проверки), тело ≤ 8 КБ, не больше 12 заявок в час с IP.
- Ничего не хранит: переслал и молчит. Ответ `{ok:true}` — только если бот реально принял.

## Как менять и деплоить

```powershell
cd "C:\Users\deppe\Desktop\мой проект\projects\overflow-portfolio-source\leads-endpoint"
$env:VERCEL_CLI_HOME="$env:LOCALAPPDATA\ALONA-Vercel-CLI"   # та же сессия CLI, что у Alona
npx vercel deploy --prod --yes --non-interactive
# ВАЖНО: после каждого --prod указывать алиас заново, иначе адрес поменяется:
npx vercel alias set <URL из вывода> overflow-leads-web.vercel.app
```

Секреты (например после `/revoke` в @BotFather):

```powershell
npx vercel env rm TELEGRAM_BOT_TOKEN production
npx vercel env add TELEGRAM_BOT_TOKEN production
```

Адрес эндпоинта для сборки сайта лежит в переменной репозитория GitHub
`PUBLIC_LEADS_ENDPOINT` (Settings → Secrets and variables → Actions → Variables)
и подставляется в `npm run build` в `.github/workflows/deploy-pages.yml`.
