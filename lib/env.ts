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
}
