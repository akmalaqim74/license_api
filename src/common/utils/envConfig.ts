import dotenv from "dotenv";
dotenv.config();

// Set default values manually
export const env = {
  NODE_ENV: process.env.NODE_ENV || "production",
  HOST: process.env.HOST || "0.0.0.0",
  PORT: Number(process.env.PORT) || 8080,
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",
  COMMON_RATE_LIMIT_MAX_REQUESTS: Number(process.env.COMMON_RATE_LIMIT_MAX_REQUESTS) || 1000,
  COMMON_RATE_LIMIT_WINDOW_MS: Number(process.env.COMMON_RATE_LIMIT_WINDOW_MS) || 1000,
  API_KEY: process.env.API_KEY,
  WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN || "",
};
