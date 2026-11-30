import bcrypt from 'bcrypt';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { findUserForLogin } from '@/server/users';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/server/session';
import { loginSchema, parseJsonBody } from '@/server/validation';

const INVALID_CREDENTIALS = { message: 'Email ou mot de passe incorrect' };

/**
 * Compared against when the email is unknown, so the response time does not
 * reveal whether an account exists.
 */
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('timing-equalizer', 10);

export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, loginSchema);
  if (errorResponse) return errorResponse;
  const { email, password } = data;

  const user = await findUserForLogin(email);
  const isMatch = await bcrypt.compare(password, user?.password ?? DUMMY_PASSWORD_HASH);
  if (!user || !isMatch) {
    return NextResponse.json(INVALID_CREDENTIALS, { status: 401 });
  }

  if (!user.isActivated) {
    return NextResponse.json({ message: "Compte pas encore activé. Utilisez le lien reçu par email (ou envoyé à votre parent)." }, { status: 403 });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createSessionToken(user._id), sessionCookieOptions);

  return NextResponse.json({
    message: "Connexion réussie",
    user: {
      id: user._id,
      firstName: user.firstName,
      age: user.age,
      isAdmin: user.isAdmin,
    }
  });
};