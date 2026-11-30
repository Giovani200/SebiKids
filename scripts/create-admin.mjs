/**
 * Grants the admin role to an existing, activated account.
 *
 * Usage: node scripts/create-admin.mjs <email> [--replace]
 *
 * Sebi has a single admin. If one already exists, the script refuses unless
 * --replace is given, in which case the role is transferred in one transaction,
 * so the site never ends up with two admins or none.
 *
 * Replaces the former /api/admin/promote route: granting admin rights now
 * requires the database credentials, not an HTTP request.
 */
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import mongoose from 'mongoose';
import { DATABASE_NAME } from '../src/server/database-name.mjs';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const USAGE = 'Usage: node scripts/create-admin.mjs <email> [--replace]';

async function main() {
  const args = process.argv.slice(2);
  const shouldReplace = args.includes('--replace');
  const email = args.find((arg) => !arg.startsWith('--'))?.trim().toLowerCase();
  if (!email) {
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }

  nextEnv.loadEnvConfig(projectRoot);
  await mongoose.connect(process.env.MONGODB_URI, { dbName: DATABASE_NAME });
  const users = mongoose.connection.collection('users');

  const target = await users.findOne({ email }, { projection: { isAdmin: 1, isActivated: 1 } });
  if (!target) {
    console.error(`No account found for ${email}`);
    process.exitCode = 1;
    return;
  }
  if (!target.isActivated) {
    console.error(`${email} is not activated: it could not sign in to the admin`);
    process.exitCode = 1;
    return;
  }
  if (target.isAdmin) {
    console.log(`${email} is already the admin`);
    return;
  }

  const currentAdmin = await users.findOne({ isAdmin: true }, { projection: { email: 1 } });
  if (currentAdmin && !shouldReplace) {
    console.error(`${currentAdmin.email} is already the admin. Re-run with --replace to transfer the role.`);
    process.exitCode = 1;
    return;
  }

  await mongoose.connection.transaction(async (session) => {
    await users.updateMany({ isAdmin: true }, { $set: { isAdmin: false } }, { session });
    await users.updateOne({ _id: target._id }, { $set: { isAdmin: true } }, { session });
  });

  console.log(currentAdmin
    ? `Admin role transferred from ${currentAdmin.email} to ${email}`
    : `${email} is now the admin`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
