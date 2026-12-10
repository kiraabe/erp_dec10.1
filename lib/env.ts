import "server-only"

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Set it in .env.local (see .env.example).`
    )
  }
  return value
}

export const env = {
  DATABASE_URL: requireEnv("DATABASE_URL"),
  BETTER_AUTH_SECRET: requireEnv("BETTER_AUTH_SECRET"),
  BETTER_AUTH_URL: requireEnv("BETTER_AUTH_URL"),
}

export function getAdminSeedEnv() {
  return {
    ADMIN_EMAIL: requireEnv("ADMIN_EMAIL"),
    ADMIN_PASSWORD: requireEnv("ADMIN_PASSWORD"),
    ADMIN_NAME: requireEnv("ADMIN_NAME"),
    COMPANY_NAME: requireEnv("COMPANY_NAME"),
  }
}
