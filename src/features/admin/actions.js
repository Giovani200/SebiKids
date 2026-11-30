'use server';

import { revalidatePath } from 'next/cache';
import { isObjectIdOrHexString } from 'mongoose';
import { getAdminUser } from '@/server/auth';
import { deleteUserAccount, DeletionResult } from '@/server/accounts';

const DELETION_ERRORS = {
  [DeletionResult.NOT_FOUND]: 'Utilisateur introuvable',
  [DeletionResult.PROTECTED_ADMIN]: "Un compte admin ne peut pas être supprimé depuis l'interface",
};

/**
 * Reachable by a direct POST like any Server Action, so it checks the admin
 * role and validates its argument itself instead of trusting the UI.
 *
 * @returns {Promise<{ error?: string }>}
 */
export async function deleteUserAction(userId) {
  if (!(await getAdminUser())) return { error: 'Accès refusé' };
  if (typeof userId !== 'string' || !isObjectIdOrHexString(userId)) return { error: 'Identifiant invalide' };

  try {
    const result = await deleteUserAccount(userId);
    if (result !== DeletionResult.DELETED) return { error: DELETION_ERRORS[result] };
  } catch (error) {
    console.error('Admin user deletion failed:', error);
    return { error: "Impossible de supprimer l'utilisateur" };
  }

  revalidatePath('/admin/users');
  return {};
}
