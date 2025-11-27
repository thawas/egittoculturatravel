
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { i18n } from '../i18n-config';
import { getLocalizationConfig } from '@/lib/data'; // We'll fetch config here

import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

async function getPublishedLocales() {
  try {
    const config = await getLocalizationConfig();
    if (config?.languages) {
      const published = config.languages
        .filter(l => l.published)
        .map(l => l.code);
      // Ensure default locale is always present
      if (!published.includes(i18n.defaultLocale)) {
        published.push(i18n.defaultLocale);
      }
      return published as string[];
    }
  } catch (error) {
    console.error("Middleware couldn't fetch locales, falling back.", error);
  }
  return i18n.locales as string[];
}

async function getLocale(request: NextRequest): Promise<string> {
  // 1. Check for negotiator headers
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  const locales = await getPublishedLocales();

  let languages = new Negotiator({ headers: negotiatorHeaders }).languages(
    locales
  )

  try {
      const locale = matchLocale(languages, locales, i18n.defaultLocale)
      return locale;
  } catch (error) {
      // Fallback to default if matching fails
      return i18n.defaultLocale;
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const publishedLocales = await getPublishedLocales();

  // Prevent redirection for admin panel and API routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // `/_next/` and `/api/` are ignored by the watcher, but we need to ignore files in `public` manually.
  if (
    [
      '/manifest.json',
      '/favicon.ico',
    ].includes(pathname)
  )
    return;

  // Check if there is any supported locale in the pathname
  const pathnameIsMissingLocale = publishedLocales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  // Redirect if there is no locale
  if (pathnameIsMissingLocale) {
    const locale = await getLocale(request);

    const newPath = `/${locale}${pathname === '/' ? '' : pathname}`;

    return NextResponse.redirect(
      new URL(newPath, request.url)
    );
  }
}

export const config = {
  // Matcher ignoring `/api/`, `/_next/` and `/static/` and other static files
  matcher: [
    '/((?!api|_next/static|_next/image|images|favicon.ico|sw.js).*)',
  ],
}
