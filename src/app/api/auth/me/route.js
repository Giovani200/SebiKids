import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/auth';

export async function GET() {
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ isAuthenticated: false }, { status: 401 });
    }

    return NextResponse.json({ isAuthenticated: true, user: { firstName: user.firstName } });
}
