import dotenv from 'dotenv';

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** All configuration comes from environment variables, validated once at startup. */
export const env = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: required('JWT_SECRET'),
};