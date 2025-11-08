// Simple MongoDB connection test script
const mongoose = require('mongoose');
require('dotenv/config');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env.local');
  console.log('\nPlease create a .env.local file with:');
  console.log('MONGODB_URI=your_mongodb_connection_string');
  process.exit(1);
}

async function testConnection() {
  try {
    console.log('🔄 Testing MongoDB connection...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connection successful!');
    console.log('📦 Database:', mongoose.connection.db.databaseName);
    await mongoose.connection.close();
    console.log('👋 Connection closed');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
