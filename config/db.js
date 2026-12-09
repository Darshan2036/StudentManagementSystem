
const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB.
 * Supports both Local MongoDB and MongoDB Atlas.
 */
async function connectDB() {
  const useAtlas = process.env.DB_MODE === 'atlas';

  const mongoUri = useAtlas
    ? process.env.MONGODB_ATLAS_URI
    : process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error(
      `Error: MongoDB connection string is missing for ${useAtlas ? 'Atlas' : 'Local MongoDB'}.`
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);

    console.log(
      `MongoDB connected: ${conn.connection.host} (Database: ${conn.connection.name})`
    );
    console.log(`Database mode: ${useAtlas ? 'MongoDB Atlas' : 'Local MongoDB'}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
