/**
 * Helpers for localizing case study card data (used by HomePage, WorkPage,
 * CaseStudyPage). Keeps locale-aware accessors in one place so the three
 * page components stay DRY.
 */

import type { CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

import { withBase } from '../i18n/ui';

type Case = CollectionEntry<'cases'>;

/**
 * Maps case study slug to its demo folder under public/ when names differ.
 * e.g. edtech -> alona, schedulehub -> booking.
 */
export const CASE_FOLDER_MAP: Record<string, string> = {
  edtech: 'alona',
  schedulehub: 'booking',
};

export function getCaseDemoFolder(slug: string): string {
  return CASE_FOLDER_MAP[slug] || slug;
}

/**
 * Computes the URL for opening the project / live demo.
 * In dev mode (import.meta.env.DEV) OR for any internal showcase (overflow-web.pl),
 * routes directly to the local demo folder: /${folder}/ (index.html отдаёт и Pages, и dev-сервер).
 * This guarantees local testing on localhost stays local.
 */
export function getProjectUrl(entry: { slug: string; data: { siteUrl?: string } }, lang: Lang = 'pl'): string {
  const folder = getCaseDemoFolder(entry.slug);
  const siteUrl = entry.data.siteUrl;
  const isDev = Boolean(import.meta.env.DEV);

  if (entry.slug === 'edtech') {
    const target = isDev ? 'http://127.0.0.1:4173/' : siteUrl;
    if (!target) return withBase(`/${folder}/`);
    const locale = lang === 'en' || lang === 'ru' ? lang : 'pl';
    return `${target}${target.includes('?') ? '&' : '?'}lang=${locale}`;
  }

  const isInternal = !siteUrl || siteUrl.includes('overflow-web.pl');

  if (isDev || isInternal) {
    return withBase(`/${folder}/`);
  }

  return siteUrl;
}

/** Get the localized tagline. Falls back to RU master (frontmatter.tagline). */
export function getTagline(c: Case, lang: Lang): string {
  if (lang === 'ru') return c.data.tagline;
  const t = c.data.translations?.[lang]?.tagline;
  return t ?? c.data.tagline;
}

/** Get the localized summary. Falls back to RU master (frontmatter.summary). */
export function getSummary(c: Case, lang: Lang): string {
  if (lang === 'ru') return c.data.summary;
  const t = c.data.translations?.[lang]?.summary;
  return t ?? c.data.summary;
}

/** Get the localized case body (markdown). Falls back to RU master (entry.body). */
export function getBody(c: Case, lang: Lang): string {
  if (lang === 'ru') return c.body;
  const t = c.data.translations?.[lang]?.body;
  return t && t.trim() ? t : c.body;
}

/** Get the localized one-line "result" for the meta strip. RU master fallback. */
export function getResult(c: Case, lang: Lang): string | undefined {
  if (lang === 'ru') return c.data.result;
  return c.data.translations?.[lang]?.result ?? c.data.result;
}

/** Get the localized description of the author's role. RU master fallback. */
export function getRole(c: Case, lang: Lang): string | undefined {
  if (lang === 'ru') return c.data.role;
  return c.data.translations?.[lang]?.role ?? c.data.role;
}

/** Localized stat callout {value, label}. Value is shared; label is per-locale. */
export function getStat(c: Case, lang: Lang): { value: string; label: string } | undefined {
  if (!c.data.stat) return undefined;
  const overrideLabel = lang !== 'ru' ? c.data.translations?.[lang]?.statLabel : undefined;
  return { value: c.data.stat.value, label: overrideLabel ?? c.data.stat.label };
}

/** Map raw frontmatter niche value to localized label via UI translation key. */
export function nicheLabel(niche: string, t: (k: any) => string): string {
  const map: Record<string, string> = {
    'B2B SaaS':         t('work.filter.saas'),
    'E-commerce':       t('work.filter.ecom'),
    'Services':         t('work.filter.services'),
    'Cultural / Event': t('work.filter.cultural'),
    'Multipage':        t('work.filter.multipage'),
  };
  return map[niche] || niche;
}

/** Map niche to filter slug (used by /work client-side filter). */
export function nicheSlug(niche: string): string {
  const map: Record<string, string> = {
    'B2B SaaS':         'saas',
    'E-commerce':       'ecom',
    'Services':         'services',
    'Cultural / Event': 'cultural',
    'Multipage':        'multipage',
  };
  return map[niche] || 'other';
}

/**
 * Kартинка для превью в соцсетях: берём обложку кейса, предпочитая .jpg
 * (его едят все краулеры), иначе .webp.
 */
export function getCaseOgImage(cover?: string): string | undefined {
  if (!cover) return undefined;
  const base = cover.replace(/\.(jpe?g|webp|png)$/i, '');
  return `${base}.jpg`;
}
