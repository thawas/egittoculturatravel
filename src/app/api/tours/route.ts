// This file is deprecated and no longer used.
// Client-side data fetching is now handled by functions in src/lib/client-data.ts
// Keeping the file to prevent breaking changes if it's referenced somewhere,
// but it should be considered for removal.
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    return NextResponse.json({ message: 'This API route is deprecated.' }, { status: 410 });
}
