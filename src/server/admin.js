import 'server-only';
import connectDB from '@/server/db';
import Score from '@/server/models/Score.model';
import { requireAdminPage } from '@/server/auth';
import { countActivatedUsers, listUsersForAdmin } from '@/server/users';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * Every function here checks the admin role itself: a check in the admin
 * layout alone would not stop a page from loading its data.
 */
export async function getAdminDashboardStats() {
  await requireAdminPage();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const oneWeekAgo = new Date(Date.now() - 7 * DAY_IN_MS);

  await connectDB();
  const [totalUsers, newUsersToday, totalGamesPlayed, activePlayerIds, mostPlayedGames, topPlayers] = await Promise.all([
    countActivatedUsers(),
    countActivatedUsers({ createdSince: startOfToday }),
    Score.countDocuments(),
    Score.distinct('userId', { createdAt: { $gte: oneWeekAgo } }),
    Score.aggregate([
      { $group: { _id: '$gameSlug', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Score.aggregate([
      { $sort: { score: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'userInfo' } },
      { $unwind: '$userInfo' },
      { $project: { _id: 0, id: { $toString: '$_id' }, userName: '$userInfo.firstName', gameSlug: 1, score: 1 } },
    ]),
  ]);

  return {
    totalUsers,
    newUsersToday,
    totalGamesPlayed,
    activeUsers: activePlayerIds.length,
    mostPlayedGames,
    topPlayers,
  };
}

/** Ids are converted to strings: a Server Component can only pass plain values to a Client Component. */
export async function getAdminUserList() {
  await requireAdminPage();
  const users = await listUsersForAdmin();
  return users.map(({ _id, ...user }) => ({ ...user, id: String(_id) }));
}
