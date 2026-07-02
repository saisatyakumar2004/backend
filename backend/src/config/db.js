const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const logger = require("../utils/logger");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const mongoUri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  process.env.MONGODB_URL ||
  "mongodb://mobile:Mobile1977@ac-qmg3y7y-shard-00-00.cfyazyr.mongodb.net:27017,ac-qmg3y7y-shard-00-01.cfyazyr.mongodb.net:27017,ac-qmg3y7y-shard-00-02.cfyazyr.mongodb.net:27017/?ssl=true&replicaSet=atlas-w0rnry-shard-0&authSource=admin&appName=Cluster0";

/**
 * Connects to MongoDB (Atlas by default) using the URI defined in
 * environment variables or the built-in fallback. Exits the process if
 * the connection fails, since the app cannot function without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      autoIndex: true,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on("error", (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });
  } catch (error) {
    logger.error(`Failed to connect to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
