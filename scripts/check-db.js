const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'taybeen';

  if (!uri) {
    console.error('MONGODB_URI is not set in env');
    process.exit(1);
  }

  console.log(`Connecting to ${uri.substring(0, 30)}... on database: ${dbName}`);
  await mongoose.connect(uri, { dbName });

  try {
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));

    // Get users collection
    const users = await mongoose.connection.db.collection('users').find({}).toArray();
    console.log(`Found ${users.length} users:`);
    users.forEach(u => {
      console.log(`- Email: ${u.email}, Role: ${u.role}, Audience: ${u.audience}, IsActive: ${u.isActive}, HasPasswordHash: ${!!u.passwordHash}`);
    });
  } catch (err) {
    console.error('Error querying DB:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
