const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const seedInMemoryDB = require('./inMemorySeeder');

let isConnected = false;
let mongoServer = null;

const connectDB = async () => {
  if (isConnected) {
    console.log('=> Using existing database connection');
    return;
  }

  // Prevent Mongoose from buffering commands indefinitely if connection fails
  mongoose.set('bufferCommands', false);

  try {
    console.log('Attempting to connect to local MongoDB...');
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 2000, // Timeout after 2 seconds
    });

    isConnected = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Local MongoDB Connection failed: ${error.message}`);
    console.log('Starting simulated in-memory database fallback...');

    try {
      // Start in-memory MongoDB
      mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();

      const conn = await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      isConnected = true;
      console.log(`In-Memory MongoDB Connected at: ${mongoUri}`);

      // Seed the in-memory database
      await seedInMemoryDB();
    } catch (memError) {
      console.error(`Failed to start in-memory MongoDB: ${memError.message}`);
      console.log('WARNING: App running without active database connection.');
    }
  }
};

module.exports = connectDB;
