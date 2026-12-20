
process.env.NODE_ENV = "test";
process.env.PORT = "3001";

process.env.MONGODB_URI =
  "mongodb://127.0.0.1:27017/fluxgrid_test";

process.env.REDIS_URL =
  "redis://127.0.0.1:6379";

process.env.JWT_ACCESS_SECRET =
  "test_access_secret_with_more_than_32_characters";

process.env.JWT_REFRESH_SECRET =
  "test_refresh_secret_with_more_than_32_characters";

process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";

process.env.CLIENT_URL = "http://localhost:5173";
process.env.LOG_LEVEL = "silent";
