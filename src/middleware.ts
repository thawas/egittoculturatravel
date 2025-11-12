
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // This middleware is now disabled.
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip all paths
  ],
};
