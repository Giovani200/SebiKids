import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import connectDB from '@/lib/db';
import User from '@/app/models/User.model';
import { activationSchema, parseJsonBody } from '@/server/validation';

/**
 * POST only, triggered by an explicit click on the /activate page: mail
 * scanners open the links of incoming emails, and a GET would let them activate
 * an account, or give parental consent, on their own.
 *
 * Single-use link: the token is cleared on activation, and only its SHA-256
 * hash is stored, so a database leak does not expose valid links.
 */
export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, activationSchema);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const user = await User.findOneAndUpdate(
      {
        activationTokenHash: createHash('sha256').update(data.token).digest('hex'),
        activationExpiresAt: { $gt: new Date() },
      },
      {
        $set: { isActivated: true },
        $unset: { activationTokenHash: '', activationExpiresAt: '' },
      }
    );

    if (!user) {
      return NextResponse.json({ message: 'Lien invalide ou expiré.' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Compte activé.' });
  } catch (error) {
    console.error('Account activation failed:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur.' }, { status: 500 });
  }
};
