import { inject, type BeforeSendEvent } from '@vercel/analytics';

const staticPaths = new Set(["/"]);
const dynamicPaths: ReadonlyArray<readonly [string, string]> = [];
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

// Send route names and public campaign tags, keeping private URL values out.
export function sanitizeAnalyticsEvent(event: BeforeSendEvent) {
  const original = new URL(event.url);
  const pathname = original.pathname.replace(/\/+$/, '') || '/';
  const dynamic = dynamicPaths.find(([pattern]) => new RegExp(pattern).test(pathname));
  const route = staticPaths.has(pathname) ? pathname : dynamic?.[1];
  if (!route) return null;

  const clean = new URL(route, original.origin);
  if (route === '/') {
    for (const key of campaignKeys) {
      const value = original.searchParams.get(key);
      if (value && /^[a-zA-Z0-9_-]{1,100}$/.test(value)) clean.searchParams.set(key, value);
    }
  }
  return { ...event, url: clean.href };
}

inject({ beforeSend: sanitizeAnalyticsEvent });
