import 'server-only';
import mongoose from 'mongoose';
import { DATABASE_NAME } from '@/server/database-name.mjs';

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: DATABASE_NAME });
  } catch (error) {
    console.error('Erreur de connexion MongoDB :', error);
    throw error;
  }
};

export default connectDB;
