
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { i18n } from '../i18n-config'

import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

function getLocale(request: NextRequest): string {
  // 1. Check for negotiator headers
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  const locales: string[] = i18n.locales as any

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

  // Prevent redirection for admin panel and API routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // `/_next/` and `/api/` are ignored by the watcher, but we need to ignore files in `public` manually.
  // Make sure this list is up-to-date with your public folder.
  if (
    [
      '/manifest.json',
      '/favicon.ico',
      // add other static files here
    ].includes(pathname)
  )
    return;

  // Check if there is any supported locale in the pathname
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  // Redirect if there is no locale
  if (pathnameIsMissingLocale) {
    const locale = i18n.defaultLocale;

    // The new path will be /<locale>/<original-path>
    // Handle the root path explicitly to avoid double slashes.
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
