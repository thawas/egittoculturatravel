
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { i18n } from './i18n-config'

import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

function getLocale(request: NextRequest): string | undefined {
  // Negotiator expects plain object so we need to transform headers
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  // @ts-ignore locales are readonly
  const locales: string[] = i18n.locales

  // Use negotiator and intl-localematcher to get best locale
  let languages = new Negotiator({ headers: negotiatorHeaders }).languages(
    locales
  )

  const locale = matchLocale(languages, locales, i18n.defaultLocale)

  return locale
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // `/_next/` and `/api/` are ignored by the watcher, but we need to ignore static files
  if (
    [
      '/images/logo.png',
      '/images/about-us.jpg',
      '/images/about-hero.jpg',
      '/images/about-mission.jpg',
      '/images/contact.jpg',
      '/images/tour-pyramids.jpg',
      '/images/tour-nile-cruise.jpg',
      '/images/tour-highlights.jpg',
      '/images/tour-desert.jpg',
      '/images/gallery-pyramids-1.jpg',
      '/images/gallery-pyramids-2.jpg',
      '/images/gallery-pyramids-3.jpg',
      '/images/gallery-nile-1.jpg',
      '/images/gallery-nile-2.jpg',
      '/images/gallery-nile-3.jpg',
      '/images/gallery-highlights-1.jpg',
      '/images/gallery-highlights-2.jpg',
      '/images/gallery-highlights-3.jpg',
      '/images/gallery-desert-1.jpg',
      '/images/gallery-desert-2.jpg',
      '/images/gallery-desert-3.jpg',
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
  // Matcher ignoring `/_next/` and `/api/`
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
