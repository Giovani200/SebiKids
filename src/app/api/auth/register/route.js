import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { createPendingUser, deletePendingUser, findUserByEmail, refreshPendingUser } from '@/server/users';
import { sendAccountExistsEmail, sendEmailVerification, sendParentalApprovalEmail } from '@/server/email';
import { parseJsonBody, registerSchema } from '@/server/validation';

const PARENTAL_CONSENT_AGE = 13;
const ACTIVATION_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function createActivationToken() {
  return {
    token: randomBytes(32).toString('hex'),
    expiresAt: new Date(Date.now() + ACTIVATION_TOKEN_TTL_MS),
  };
}

function sendActivationEmail(user, activationToken) {
  if (user.parentEmail) {
    return sendParentalApprovalEmail(user.parentEmail, `${user.firstName} ${user.lastName}`, activationToken);
  }
  return sendEmailVerification(user.email, user.firstName, activationToken);
}

/**
 * Answers the same way whether or not the email already has an account, so the
 * endpoint cannot be used to probe for accounts. The difference only shows up in
 * the inbox: an existing active account gets a warning, an unactivated one gets
 * a fresh activation link.
 *
 * Re-registering an unactivated account overwrites its credentials, so a
 * password planted by someone who never controlled the mailbox is not the one
 * that gets activated.
 */
export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, registerSchema);
  if (errorResponse) return errorResponse;
  const { firstName, lastName, age, email, parentEmail, password } = data;

  const needsParentalApproval = age < PARENTAL_CONSENT_AGE;
  if (needsParentalApproval && !parentEmail) {
    return NextResponse.json({ message: "L'adresse email d'un parent est requise pour les enfants de moins de 13 ans." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const activation = createActivationToken();

  const profile = {
    firstName,
    lastName,
    age,
    password: passwordHash,
    parentEmail: needsParentalApproval ? parentEmail : null,
  };
  const existingUser = await findUserByEmail(email);
  let createdUserId = null;

  try {
    let shouldSendActivationLink;
    if (!existingUser) {
      createdUserId = await createPendingUser({
        ...profile,
        email,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${firstName}-${lastName}&backgroundColor=ffdfbf,ffd5dc,d1d4f9,c0aede,b6e3f4`,
      }, activation);
      shouldSendActivationLink = true;
    } else if (existingUser.isActivated) {
      shouldSendActivationLink = false;
    } else {
      shouldSendActivationLink = await refreshPendingUser(existingUser._id, profile, activation);
    }

    if (shouldSendActivationLink) {
      await sendActivationEmail({ ...profile, email }, activation.token);
    } else {
      await sendAccountExistsEmail(email);
    }
  } catch (error) {
    console.error('Registration email failed:', error);
    if (createdUserId) await deletePendingUser(createdUserId);
    return NextResponse.json({ message: "Erreur lors de l'envoi de l'email. Réessayez plus tard." }, { status: 500 });
  }

  return NextResponse.json({
    message: needsParentalApproval
      ? "Inscription enregistrée. Un email a été envoyé à votre parent pour activer le compte."
      : "Inscription enregistrée. Consultez votre boîte mail pour activer votre compte.",
  }, { status: 201 });
};
