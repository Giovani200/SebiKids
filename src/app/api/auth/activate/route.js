import { NextResponse } from 'next/server';
import { activateUserByToken } from '@/server/users';
import { activationSchema, parseJsonBody } from '@/server/validation';

/**
 * POST only, triggered by an explicit click on the /activate page: mail
 * scanners open the links of incoming emails, and a GET would let them activate
 * an account, or give parental consent, on their own.
 */
export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, activationSchema);
  if (errorResponse) return errorResponse;

  try {
    const isActivated = await activateUserByToken(data.token);
    if (!isActivated) {
      return NextResponse.json({ message: 'Lien invalide ou expiré.' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Compte activé.' });
  } catch (error) {
    console.error('Account activation failed:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur.' }, { status: 500 });
  }
};
