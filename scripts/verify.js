const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function run() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'taybeen';

  if (!uri) {
    console.error('MONGODB_URI is not set in env');
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName });

  try {
    const user = await mongoose.connection.db.collection('users').findOne({ email: 'admin@taybeen.local' });
    if (!user) {
      console.log('Admin user not found');
      return;
    }
    console.log('Admin User in DB:', {
      email: user.email,
      audience: user.audience,
      role: user.role,
      hasHash: !!user.passwordHash,
      hashValue: user.passwordHash
    });
    
    if (user.passwordHash) {
      const match123 = await bcrypt.compare('admin123!', user.passwordHash);
      console.log('Does password "admin123!" match?', match123);
      
      const matchAdmin = await bcrypt.compare('admin', user.passwordHash);
      console.log('Does password "admin" match?', matchAdmin);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
