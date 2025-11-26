
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const response = await fetch('https://ip-api.com/json/?fields=status,message,country,countryCode', {
            headers: {
                'Accept': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error(`IP-API request failed with status: ${response.status}`);
        }

        const data = await response.json();

        if (data.status !== 'success') {
            console.error('IP-API service error:', data.message);
            return NextResponse.json({ error: data.message || 'Failed to fetch location data' }, { status: 500 });
        }

        return NextResponse.json({
            countryCode: data.countryCode,
            country: data.country,
        });

    } catch (error) {
        console.error("Error in location API route:", error);
        return NextResponse.json({ error: (error as Error).message || 'Internal server error' }, { status: 500 });
    }
}
