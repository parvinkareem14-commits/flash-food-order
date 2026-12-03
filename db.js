const mongoose = require('mongoose');

let mongoMemoryServerInstance = null;

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // Check if a real MongoDB URI is provided and not the placeholder
    const isPlaceholder = !mongoUri || 
      mongoUri.includes('your_mongodb_atlas_connection_string') || 
      mongoUri.includes('<password>') ||
      mongoUri.trim() === '';

    if (!isPlaceholder) {
      try {
        console.log('Connecting to MongoDB Atlas at:', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));
        const conn = await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 5000,
        });
        console.log(`[MongoDB Connected] Host: ${conn.connection.host}`);
        return conn;
      } catch (atlasErr) {
        console.warn(`[MongoDB Atlas Warning] Failed to connect to Atlas (${atlasErr.message}).`);
        console.warn('Falling back to local development database instance...');
      }
    } else {
      console.log('[Notice] No valid MONGO_URI in .env. Starting embedded development database...');
    }

    // Fallback to MongoMemoryServer for instant zero-config testing & demonstration
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoMemoryServerInstance = await MongoMemoryServer.create();
      const inMemoryUri = mongoMemoryServerInstance.getUri();
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`[MongoDB In-Memory Connected] Ready for development and testing!`);
      console.log(`To connect to MongoDB Atlas, set MONGO_URI in backend/.env`);
      return conn;
    } catch (memErr) {
      console.error('[MongoDB Error] Could not start database fallback:', memErr.message);
      throw memErr;
    }
  } catch (err) {
    console.error(`[Database Error]: ${err.message}`);
    process.exit(1);
  }
};

const closeDB = async () => {
  await mongoose.connection.close();
  if (mongoMemoryServerInstance) {
    await mongoMemoryServerInstance.stop();
  }
};

module.exports = { connectDB, closeDB };
