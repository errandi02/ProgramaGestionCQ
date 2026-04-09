import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria."),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.string().default("3000"),
  ADMIN_USERNAME: z.string().min(1, "ADMIN_USERNAME es obligatoria."),
  ADMIN_PASSWORD: z.string().min(1, "ADMIN_PASSWORD es obligatoria."),
  MED_USERNAME: z.string().min(1, "MED_USERNAME es obligatoria."),
  MED_PASSWORD: z.string().min(1, "MED_PASSWORD es obligatoria."),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(16, "ADMIN_SESSION_SECRET debe tener al menos 16 caracteres.")
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  ADMIN_USERNAME: process.env.ADMIN_USERNAME,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  MED_USERNAME: process.env.MED_USERNAME,
  MED_PASSWORD: process.env.MED_PASSWORD,
  ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET
});
