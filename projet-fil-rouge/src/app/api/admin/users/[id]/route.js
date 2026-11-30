import { NextResponse } from 'next/server';
import { isObjectIdOrHexString } from 'mongoose';
import { requireAdmin } from '@/server/auth';
import { deleteUserAccount, DeletionResult } from '@/server/accounts';

const DELETION_RESPONSES = {
    [DeletionResult.DELETED]: { status: 200, message: 'Utilisateur supprimé' },
    [DeletionResult.NOT_FOUND]: { status: 404, message: 'Utilisateur introuvable' },
    [DeletionResult.PROTECTED_ADMIN]: { status: 403, message: 'Un compte admin ne peut pas être supprimé depuis l\'interface' },
};

export async function DELETE(request, { params }) {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const { id } = await params;
    if (!isObjectIdOrHexString(id)) {
        return NextResponse.json({ message: 'Identifiant invalide' }, { status: 400 });
    }

    try {
        const { status, message } = DELETION_RESPONSES[await deleteUserAccount(id)];
        return NextResponse.json({ message }, { status });
    } catch (error) {
        console.error('Admin user deletion failed:', error);
        return NextResponse.json({ message: 'Impossible de supprimer l\'utilisateur' }, { status: 500 });
    }
}
