import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { resetPasswordWithToken } from '@/server/users';
import { parseJsonBody, resetPasswordSchema } from '@/server/validation';

export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, resetPasswordSchema);
  if (errorResponse) return errorResponse;
  const { token, newPassword } = data;

  const passwordHash = await bcrypt.hash(newPassword, 10);
  const isReset = await resetPasswordWithToken(token, passwordHash);
  if (!isReset) {
    return NextResponse.json({ message: "Lien invalide ou expiré." }, { status: 400 });
  }

  return NextResponse.json({ message: "Mot de passe réinitialisé avec succès." });
};
