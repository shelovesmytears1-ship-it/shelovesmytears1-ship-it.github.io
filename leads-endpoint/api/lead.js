/**
 * overflow — приёмник заявок (Vercel Serverless Function).
 *
 * Браузер НЕ знает токена Telegram: секрет живёт в Vercel Environment Variables.
 * Форма POST-ит {kind, lang, text, name, email, phone} сюда, функция пересылает
 * текст в Telegram и отвечает {ok:true} только если бот реально принял сообщение.
 *
 * Переменные (Vercel Project Settings → Environment Variables, Secret):
 *   TELEGRAM_BOT_TOKEN  — токен бота (после /revoke в @BotFather — новый)
 *   TELEGRAM_CHAT_ID    — куда класть заявки (1327146718)
 *
 * Ничего не хранится: нет БД, нет логов с содержимым заявок.
 */

const ALLOWED_ORIGINS = new Set([
  'https://overflow-web.pl',
  'https://www.overflow-web.pl',
  'https://shelovesmytears1-ship-it.github.io',
  // локальная проверка формы до деплоя (astro dev/preview)
  'http://localhost:4321',
  'http://127.0.0.1:4321',
]);

const MAX_BODY = 8_192;      // байт
const MAX_TEXT = 4_000;      // символов в тексте заявки
const KINDS = new Set(['brief', 'contact']);
const WINDOW_MS = 3_600_000;
const MAX_PER_WINDOW = 12;

/** Простой anti-spam на одном инстансе (не защита от распределённой атаки). */
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  const prev = hits.get(ip);
  if (!prev || now - prev.start > WINDOW_MS) {
    if (hits.size > 4_000) hits.clear();
    hits.set(ip, { start: now, n: 1 });
    return false;
  }
  prev.n += 1;
  return prev.n > MAX_PER_WINDOW;
}

function sanitize(value, limit) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, limit);
}

function corsHeaders(origin) {
  const headers = {
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
  if (ALLOWED_ORIGINS.has(origin)) headers['access-control-allow-origin'] = origin;
  return headers;
}

function reply(res, status, body, origin) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...corsHeaders(origin) });
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';

  if (req.method === 'OPTIONS') return reply(res, 204, {}, origin);
  if (req.method !== 'POST') return reply(res, 405, { ok: false, error: 'method_not_allowed' }, origin);
  if (!ALLOWED_ORIGINS.has(origin)) return reply(res, 403, { ok: false, error: 'origin_not_allowed' }, origin);

  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim().slice(0, 45);
  if (tooMany(ip)) return reply(res, 429, { ok: false, error: 'rate_limited' }, origin);

  const raw = await readBody(req);
  if (raw === null) return reply(res, 413, { ok: false, error: 'payload_too_large' }, origin);

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return reply(res, 400, { ok: false, error: 'bad_json' }, origin);
  }

  const kind = sanitize(payload.kind, 20);
  const text = sanitize(payload.text, MAX_TEXT);
  if (!KINDS.has(kind) || text.length < 10) {
    return reply(res, 400, { ok: false, error: 'bad_payload' }, origin);
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return reply(res, 500, { ok: false, error: 'not_configured' }, origin);

  const footer = `\n<code>${kind}/${sanitize(payload.lang, 5) || '??'} · ${ip}</code>`;
  let tg;
  try {
    tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text + footer,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(9_000),
    });
  } catch {
    return reply(res, 502, { ok: false, error: 'delivery_failed' }, origin);
  }

  const result = await tg.json().catch(() => ({}));
  if (!tg.ok || !result.ok) return reply(res, 502, { ok: false, error: 'delivery_failed' }, origin);
  return reply(res, 200, { ok: true }, origin);
}

/** Читает тело с жёстким лимитом; null — если перегруз. */
function readBody(req) {
  return new Promise((resolve) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        req.destroy();
        return resolve(null);
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(null));
  });
}
