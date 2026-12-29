const mongoose = require('mongoose');
const seedTrustedAccounts = require('./seedUsers');

const connectDB = async () => {
  const mongoURI =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/synapse_db';

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    try {
      await seedTrustedAccounts();
    } catch (seedError) {
      console.error(`[Seed Error] Trusted account seeding failed: ${seedError.message}`);
    }
    return conn;
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    // In local dev without Mongo running, don't crash immediately so health checks work
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
