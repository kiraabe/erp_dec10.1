import "server-only"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"

import { pool } from "@/lib/db"
import { env } from "@/lib/env"

export const auth = betterAuth({
  database: pool,
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  databaseHooks: {
    session: {
      create: {
        async before(session) {
          const result = await pool.query<{ is_active: boolean }>(
            'SELECT is_active FROM "user" WHERE id = $1',
            [session.userId]
          )
          if (!result.rows[0]?.is_active) {
            throw APIError.from("FORBIDDEN", {
              message: "This account is disabled.",
              code: "ACCOUNT_DISABLED",
            })
          }
        },
      },
    },
  },
  trustedOrigins: env.APP_ROOT_DOMAIN
    ? [`https://${env.APP_ROOT_DOMAIN}`, `https://*.${env.APP_ROOT_DOMAIN}`]
    : undefined,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user }) => {
      // TODO: send the reset link by email once a provider is chosen. Needed variables will be
      // provider-specific (for example an API key and a from-address such as EMAIL_API_KEY and EMAIL_FROM).
      if (process.env.NODE_ENV === "development") {
        console.info(`[dev] Reset email for ${user.email} not sent: no email provider configured.`)
        return
      }
      throw new Error("Password reset email provider is not configured.")
    },
  },
  user: {
    additionalFields: {
      company_id: {
        type: "number",
        required: true,
        input: false,
      },
      is_active: {
        type: "boolean",
        required: true,
        defaultValue: true,
        input: false,
      },
    },
  },
  advanced: {
    ...(env.APP_ROOT_DOMAIN
      ? { crossSubDomainCookies: { enabled: true, domain: env.APP_ROOT_DOMAIN } }
      : {}),
    skipTrailingSlashes: true,
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
    database: {
      generateId: "serial",
    },
  },
})
