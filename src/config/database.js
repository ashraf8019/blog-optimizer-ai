/**
 * Database Configuration Module
 * 
 * Handles MongoDB connection with proper error handling,
 * connection pooling, and event listeners for monitoring.
 */

const mongoose = require('mongoose');
require('dotenv').config();

/**
 * Connects to MongoDB using connection string from environment variables
 * @returns {Promise<mongoose.Connection>} MongoDB connection object
 */
const connectDB = async () => {
  try {
    // Connection options are now handled automatically by Mongoose 6+
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Connection event handlers for monitoring
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔒 MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    console.error('💡 Make sure MongoDB is running and MONGODB_URI is set correctly');
    process.exit(1);
  }
};

module.exports = connectDB;
