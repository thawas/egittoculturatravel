
import { getTours } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const tours = await getTours();
        return NextResponse.json(tours);
    } catch (error) {
        console.error("API Error fetching tours:", error);
        return NextResponse.json({ error: 'Failed to fetch tours' }, { status: 500 });
    }
}

    