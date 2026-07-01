const redis = require("redis");

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: redisUrl,
    });

    redisClient.on("error", (err) => {
      console.error("Redis Client Error:", err);
    });

    await redisClient.connect();
    console.log("Connected to Redis successfully.");
    return redisClient;
  } catch (error) {
    console.error("Failed to connect to Redis:", error);
    throw error;
  }
};

const getRedisClient = () => {
  if (!redisClient) {
    throw new Error("Redis client not initialized. Call connectRedis first.");
  }
  return redisClient;
};

module.exports = {
  connectRedis,
  getRedisClient,
};
