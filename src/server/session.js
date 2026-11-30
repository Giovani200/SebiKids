import 'server-only';
import jwt from 'jsonwebtoken';

export const SESSION_COOKIE = 'token';

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
const JWT_ALGORITHM = 'HS256';

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: SESSION_DURATION_SECONDS,
  path: '/',
};

/** The token only carries the user id: role and activation are reloaded from the database on each request. */
export function createSessionToken(userId) {
  return jwt.sign({ userId: String(userId) }, process.env.JWT_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: SESSION_DURATION_SECONDS,
  });
}

/**
 * Pins the algorithm so a token signed with another one (including "none") is rejected.
 *
 * @returns {string | null} the user id, or null for a missing, forged or expired token
 */
export function readSessionUserId(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] }).userId ?? null;
  } catch {
    return null;
  }
}
