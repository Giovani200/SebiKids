import 'server-only';
import { cache } from 'react';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readSessionUserId, SESSION_COOKIE } from '@/server/session';
import { findUserById } from '@/server/users';

/**
 * Reloads the user from the database instead of trusting the token payload,
 * so a deleted account or a revoked admin role takes effect immediately.
 * Memoized per render pass: a layout and its page share a single query.
 */
export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies();
  const userId = readSessionUserId(cookieStore.get(SESSION_COOKIE)?.value);
  return userId ? findUserById(userId) : null;
});

/**
 * Rejects accounts not activated yet (email verification, or parental approval
 * for under-13s), even with a valid token.
 *
 * @returns {Promise<{ user: object } | { errorResponse: NextResponse }>}
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { errorResponse: NextResponse.json({ message: 'Non authentifié' }, { status: 401 }) };
  }
  if (!user.isActivated) {
    return { errorResponse: NextResponse.json({ message: 'Compte non activé' }, { status: 403 }) };
  }
  return { user };
}

/** Server Actions are public endpoints: each one must check this itself. */
export async function getAdminUser() {
  const user = await getCurrentUser();
  return user?.isActivated && user.isAdmin ? user : null;
}

/** For admin pages and layouts: a non-admin is redirected before anything renders. */
export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user?.isActivated) redirect('/admin-login');
  if (!user.isAdmin) redirect('/');
  return user;
}
