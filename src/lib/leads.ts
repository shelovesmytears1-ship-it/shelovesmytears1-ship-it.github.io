/**
 * Отправка заявок с сайта.
 *
 * Токены мессенджеров НИКОГДА не должны попадать в клиентский бандл:
 * всё, что собрано в /_astro, публично читается. Поэтому браузер шлёт
 * заявку на собственный эндпоинт (Vercel-функция `leads-endpoint/`),
 * а тот уже ходит в Telegram своим секретом (он в переменных Vercel).
 *
 * Адрес эндпоинта задаётся при сборке (Vercel-функция leads-endpoint):
 *   PUBLIC_LEADS_ENDPOINT=https://leads.example.com/api/lead
 * Если переменная не задана или запрос упал — форма обязана честно
 * сказать об этом и отдать заявку в WhatsApp/email, а не рисовать «успех».
 */

const ENDPOINT = (import.meta.env.PUBLIC_LEADS_ENDPOINT as string | undefined) || '';

export type LeadKind = 'brief' | 'contact';

export interface LeadPayload {
  kind: LeadKind;
  lang: string;
  /** Готовый текст заявки (plain text). */
  text: string;
  /** Контактные поля для ответа. */
  name?: string;
  email?: string;
  phone?: string;
}

export async function sendLead(payload: LeadPayload): Promise<boolean> {
  if (!ENDPOINT) return false;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
