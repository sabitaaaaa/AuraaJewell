// MongoDB init: create databases for each backend domain
const dbs = [
  'aura_auth',
  'aura_products',
  'aura_orders',
  'aura_payments',
  'aura_reviews',
  'aura_notifications',
  'aura_analytics',
];

dbs.forEach((name) => {
  const database = db.getSiblingDB(name);
  database.createCollection('_init');
  print('Initialized database: ' + name);
});
