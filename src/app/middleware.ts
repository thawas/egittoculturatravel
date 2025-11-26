
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { i18n } from '../i18n-config'

import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { getLangFromCountry } from '../lib/location-defaults';

function getLocale(request: NextRequest): string {
  // 1. Check for geo location header
  const country = request.geo?.country;
  if (country) {
      const lang = getLangFromCountry(country);
      if (lang && i18n.locales.includes(lang as any)) {
          return lang;
      }
  }

  // 2. Fallback to Negotiator
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  const locales: string[] = i18n.locales

  let languages = new Negotiator({ headers: negotiatorHeaders }).languages(
    locales
  )

  const locale = matchLocale(languages, locales, i18n.defaultLocale)

  return locale
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Prevent redirection for admin panel
  if (pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  // `/_next/` and `/api/` are ignored by the watcher, but we need to ignore files in `public` manually.
  if (
    [
      '/manifest.json',
      '/favicon.ico',
      // Your other files in `public`
    ].includes(pathname)
  )
    return

  // Check if there is any supported locale in the pathname
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  // Redirect if there is no locale
  if (pathnameIsMissingLocale) {
    const locale = getLocale(request)

    // e.g. incoming request is /products
    // The new URL is now /en/products
    return NextResponse.redirect(
      new URL(
        `/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}`,
        request.url
      )
    )
  }
}

export const config = {
  // Matcher ignoring `/api/`, `/_next/` and `/static/` and other static files
  matcher: [
    '/((?!api|_next/static|_next/image|images|favicon.ico|sw.js).*)',
  ],
}
