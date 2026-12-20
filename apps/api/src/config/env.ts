
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  API_PREFIX: z.string().default("/api/v1"),

  CLIENT_URL: z.string().url(),

  MONGODB_URI: z.string().min(1, "MongoDB URI is required"),

  REDIS_HOST: z.string().default("127.0.0.1"),

  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),

  REDIS_PASSWORD: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(32),

  JWT_REFRESH_SECRET: z.string().min(32),

  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),

  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment configuration:");

  console.error(
    z.prettifyError(parsedEnv.error)
  );

  process.exit(1);
}

export const env = Object.freeze(parsedEnv.data);

export type Env = typeof env;
