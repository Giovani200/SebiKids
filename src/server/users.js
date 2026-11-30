import 'server-only';
import { createHash } from 'node:crypto';
import connectDB from '@/server/db';
import User from '@/server/models/User.model';

const ADMIN_LIST_FIELDS = 'firstName lastName email age avatar isAdmin';

/**
 * Only the SHA-256 hash of an email link token is stored, so a database leak
 * does not expose valid links. Callers pass raw tokens; hashing stays here.
 */
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function findUserById(userId) {
  await connectDB();
  return User.findById(userId).lean();
}

export async function findUserByEmail(email) {
  await connectDB();
  return User.findOne({ email }).lean();
}

/** The only lookup that loads the password hash. */
export async function findUserForLogin(email) {
  await connectDB();
  return User.findOne({ email }).select('+password').lean();
}

/** @returns {Promise<string>} the id of the created, not yet activated, account */
export async function createPendingUser(profile, activation) {
  await connectDB();
  const user = await User.create({
    ...profile,
    activationTokenHash: hashToken(activation.token),
    activationExpiresAt: activation.expiresAt,
  });
  return user._id;
}

/**
 * Overwrites the profile and credentials of an account that is still not
 * activated. Filtering on isActivated keeps an account activated in the
 * meantime untouched.
 *
 * @returns {Promise<boolean>} false if the account was activated in the meantime
 */
export async function refreshPendingUser(userId, profile, activation) {
  await connectDB();
  const { matchedCount } = await User.updateOne(
    { _id: userId, isActivated: false },
    {
      $set: {
        ...profile,
        activationTokenHash: hashToken(activation.token),
        activationExpiresAt: activation.expiresAt,
      },
    },
    { runValidators: true }
  );
  return matchedCount === 1;
}

export async function deletePendingUser(userId) {
  await connectDB();
  await User.deleteOne({ _id: userId, isActivated: false });
}

/**
 * Single-use: the token is cleared in the same atomic update that activates the account.
 *
 * @returns {Promise<boolean>} false if the token is unknown or expired
 */
export async function activateUserByToken(token) {
  await connectDB();
  const user = await User.findOneAndUpdate(
    { activationTokenHash: hashToken(token), activationExpiresAt: { $gt: new Date() } },
    { $set: { isActivated: true }, $unset: { activationTokenHash: '', activationExpiresAt: '' } }
  );
  return user !== null;
}

/** @returns {Promise<boolean>} false if no account uses this email */
export async function storePasswordResetToken(email, token, expiresAt) {
  await connectDB();
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { resetPasswordToken: hashToken(token), resetPasswordExpires: expiresAt } }
  );
  return user !== null;
}

/**
 * Single-use: one atomic update checks the token and clears it, so two
 * concurrent requests with the same link cannot both succeed.
 *
 * @returns {Promise<boolean>} false if the token is unknown or expired
 */
export async function resetPasswordWithToken(token, passwordHash) {
  await connectDB();
  const user = await User.findOneAndUpdate(
    { resetPasswordToken: hashToken(token), resetPasswordExpires: { $gt: new Date() } },
    { $set: { password: passwordHash }, $unset: { resetPasswordToken: '', resetPasswordExpires: '' } }
  );
  return user !== null;
}

export async function countActivatedUsers({ createdSince } = {}) {
  await connectDB();
  const filter = { isActivated: true };
  if (createdSince) filter.createdAt = { $gte: createdSince };
  return User.countDocuments(filter);
}

export async function listUsersForAdmin() {
  await connectDB();
  return User.find({}).select(ADMIN_LIST_FIELDS).sort({ createdAt: -1 }).lean();
}
