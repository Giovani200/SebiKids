import { NextResponse } from 'next/server';
import { readSessionUserId, SESSION_COOKIE } from '@/server/session';

/**
 * Optimistic gate only: it checks the token signature and expiry, not the admin
 * role, which is not in the token. Authorization is enforced by requireAdminPage()
 * in the admin layout and by getAdminUser() in the admin Server Actions.
 */
export function proxy(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (readSessionUserId(token)) {
    return NextResponse.next();
  }

  const response = NextResponse.redirect(new URL('/admin-login', request.url));
  if (token) response.cookies.delete(SESSION_COOKIE);
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
