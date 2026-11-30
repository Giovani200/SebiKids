import 'server-only';
import mongoose from 'mongoose';
import connectDB from '@/server/db';
import User from '@/server/models/User.model';
import Score from '@/server/models/Score.model';
import Reward from '@/server/models/Reward.model';

export const DeletionResult = Object.freeze({
  DELETED: 'deleted',
  NOT_FOUND: 'not_found',
  PROTECTED_ADMIN: 'protected_admin',
});

/**
 * Erases a player and all their data (scores, rewards) in one transaction,
 * so an interrupted deletion never leaves a partial account behind.
 *
 * Admin accounts are refused inside the delete filter itself, which leaves no
 * gap between the role check and the deletion. Admins are managed by script only.
 *
 * @returns {Promise<'deleted' | 'not_found' | 'protected_admin'>}
 */
export async function deleteUserAccount(userId) {
  await connectDB();

  return mongoose.connection.transaction(async (session) => {
    const deletedUser = await User.findOneAndDelete({ _id: userId, isAdmin: false }, { session });
    if (!deletedUser) {
      const exists = await User.exists({ _id: userId }).session(session);
      return exists ? DeletionResult.PROTECTED_ADMIN : DeletionResult.NOT_FOUND;
    }

    await Score.deleteMany({ userId }, { session });
    await Reward.deleteMany({ userId }, { session });
    return DeletionResult.DELETED;
  });
}
