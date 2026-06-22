/**
 * Creates Aura Gems databases on local MongoDB (no Docker for JewelSync).
 * Run: node scripts/init-mongo-databases.js
 */
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const databases = [
  'aura_auth',
  'aura_products',
  'aura_orders',
  'aura_payments',
  'aura_reviews',
  'aura_notifications',
  'aura_analytics',
];

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB:', uri);
    for (const name of databases) {
      const db = client.db(name);
      await db.createCollection('_init');
      console.log('  OK database:', name);
    }
    console.log('\nAura Gems databases ready (separate from ShadowTwin).');
  } catch (err) {
    console.error('\nMongoDB connection failed:', err.message);
    console.error('\nInstall MongoDB Community: https://www.mongodb.com/try/download/community');
    console.error('Or start MongoDB service on Windows, then run this script again.');
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();
