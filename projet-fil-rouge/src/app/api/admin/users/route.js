import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/app/models/User.model';
import { requireAdmin } from '@/server/auth';

const ADMIN_LIST_FIELDS = 'firstName lastName email age avatar isAdmin';

export async function GET() {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    try {
        await connectDB();
        const users = await User.find({}).select(ADMIN_LIST_FIELDS).sort({ createdAt: -1 }).lean();
        return NextResponse.json(users);
    } catch (error) {
        console.error('Admin user list failed:', error);
        return NextResponse.json({ message: 'Impossible de charger les utilisateurs' }, { status: 500 });
    }
}
