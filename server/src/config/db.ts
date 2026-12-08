import { MongoClient } from 'mongodb';
import 'dotenv/config';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('MONGODB_URI is missing. Add it to server/.env');
}

const client = new MongoClient(uri);

export async function connectToMongoDB() {
  try {
    await client.connect();
    await client.db(process.env.DB_NAME ?? 'railway_express').command({ ping: 1 });
    console.log('You successfully connected to MongoDB!');
    return client;
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
}

export const db = client.db(process.env.DB_NAME ?? "railway-express");
export { client };
