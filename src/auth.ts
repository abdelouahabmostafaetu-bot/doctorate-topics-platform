import NextAuth from "next-auth";
import type { Adapter, AdapterAccount, AdapterUser } from "next-auth/adapters";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { usernameToEmail, USERNAME_REGEX } from "@/lib/username";
import { verifyPrivateFactors } from "@/lib/private-access/verify";
import { extractRequestMetaFromHeaders, getRequestMeta } from "@/lib/request-meta";
import { hashToken, verifyToken } from "@/lib/appwrite-auth";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

function createSafePrismaAdapter(): Adapter {
  const base = PrismaAdapter(prisma);

  return {
    ...base,
    async createUser(user: AdapterUser) {
      const email = (user.email ?? "").trim();
      const fallbackName = email ? email.split("@")[0] : "مستخدم";
      const meta = await getRequestMeta();
      const now = new Date();
      const created = await prisma.user.create({
        data: {
          email,
          name: user.name?.trim() || fallbackName,
          ...(user.emailVerified ? { emailVerified: user.emailVerified } : {}),
          ...(user.image ? { image: user.image } : {}),
          ...(meta.ip ? { signupIp: meta.ip, lastIp: meta.ip } : {}),
          ...(meta.userAgent ? { lastUserAgent: meta.userAgent } : {}),
          ...(meta.country ? { lastCountry: meta.country } : {}),
          ...(meta.city ? { lastCity: meta.city } : {}),
          lastSeenAt: now,
        },
      });
      return created as unknown as AdapterUser;
    },
    async updateUser(user: Partial<AdapterUser> & Pick<AdapterUser, "id">) {
      if (!OBJECT_ID_REGEX.test(user.id)) {
        return user as AdapterUser;
      }
      const data: {
        name?: string;
        email?: string;
        emailVerified?: Date | null;
        image?: string | null;
      } = {};
      if (typeof user.name === "string" && user.name.trim()) {
        data.name = user.name.trim();
      }
      if (typeof user.email === "string" && user.email.trim()) {
        data.email = user.email.trim();
      }
      if (user.emailVerified !== undefined) {
        data.emailVerified = user.emailVerified;
      }
      if (user.image !== undefined) {
        data.image = user.image;
      }
      const updated = await prisma.user.update({
        where: { id: user.id },
        data,
      });
      return updated as unknown as AdapterUser;
    },
    async getUser(id: string) {
      if (!OBJECT_ID_REGEX.test(id)) return null;
      const found = await prisma.user.findUnique({ where: { id } });
      return (found as unknown as AdapterUser) ?? null;
    },
    async linkAccount(account: AdapterAccount) {
      const created = await prisma.account.create({
        data: {
          userId: account.userId,
          type: account.type,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          refresh_token:
            typeof account.refresh_token === "string"
              ? account.refresh_token
              : null,
          access_token:
            typeof account.access_token === "string"
              ? account.access_token
              : null,
          expires_at:
            typeof account.expires_at === "number" ? account.expires_at : null,
          token_type:
            typeof account.token_type === "string" ? account.token_type : null,
          scope: typeof account.scope === "string" ? account.scope : null,
          id_token:
            typeof account.id_token === "string" ? account.id_token : null,
          session_state:
            typeof account.session_state === "string"
              ? account.session_state
              : null,
        },
      });
      return created as unknown as AdapterAccount;
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: createSafePrismaAdapter(),
  session: { strategy: "jwt" },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (process.env.PRIVATE_SITE_MODE === "true") {
        return (
          account?.provider === "private-owner" &&
          Boolean(process.env.PRIVATE_ACCESS_EPOCH) &&
          user?.email?.toLowerCase() ===
            process.env.PRIVATE_ADMIN_EMAIL?.toLowerCase() &&
          (user as { role?: string }).role === "SUPER_ADMIN" &&
          !(user as { blocked?: boolean }).blocked
        );
      }

      if (account?.provider === "google") {
        const emailVerified = (
          profile as { email_verified?: boolean } | undefined
        )?.email_verified;
        if (emailVerified === false || !user?.email) {
          return false;
        }
      }

      const email = user?.email?.trim();
      if (!email) return true;
      try {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true, blocked: true, signupIp: true },
        });
        if (dbUser?.blocked) return false;

        if (dbUser) {
          const meta = await getRequestMeta();
          const now = new Date();
          await prisma.user
            .update({
              where: { id: dbUser.id },
              data: {
                lastLoginAt: now,
                lastSeenAt: now,
                loginCount: { increment: 1 },
                ...(meta.ip ? { lastIp: meta.ip } : {}),
                ...(!dbUser.signupIp && meta.ip ? { signupIp: meta.ip } : {}),
                ...(meta.userAgent ? { lastUserAgent: meta.userAgent } : {}),
                ...(meta.country ? { lastCountry: meta.country } : {}),
                ...(meta.city ? { lastCity: meta.city } : {}),
              },
            })
            .catch(() => undefined);
        }
      } catch {
        // عند خطأ عابر في الفحص نسمح بالمرور
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.privateAccessEpoch =
          account?.provider === "private-owner" &&
          process.env.PRIVATE_SITE_MODE === "true"
            ? process.env.PRIVATE_ACCESS_EPOCH
            : undefined;
        token.id = user.id;
        token.role =
          (user as { role?: "USER" | "ADMIN" | "SUPER_ADMIN" }).role ?? "USER";
        token.blocked = (user as { blocked?: boolean }).blocked ?? false;
        token.isPremium = Boolean((user as { isPremium?: boolean }).isPremium);
        token.blockedCheckedAt = Date.now();
        return token;
      }

      if (
        process.env.PRIVATE_SITE_MODE === "true" &&
        (!process.env.PRIVATE_ACCESS_EPOCH ||
          token.privateAccessEpoch !== process.env.PRIVATE_ACCESS_EPOCH ||
          token.email?.toLowerCase() !==
            process.env.PRIVATE_ADMIN_EMAIL?.toLowerCase() ||
          token.role !== "SUPER_ADMIN" ||
          token.blocked)
      ) {
        return null;
      }

      const userId = typeof token.id === "string" ? token.id : "";
      const checkedAt =
        typeof token.blockedCheckedAt === "number" ? token.blockedCheckedAt : 0;
      if (
        OBJECT_ID_REGEX.test(userId) &&
        Date.now() - checkedAt > 5 * 60_000
      ) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { blocked: true, role: true, isPremium: true },
          });
          if (dbUser) {
            token.blocked = dbUser.blocked;
            token.role = dbUser.role;
            token.isPremium = dbUser.isPremium;
          }
          token.blockedCheckedAt = Date.now();
        } catch {
          // تجاهل الخطأ العابر
        }
      }
      return token;
    },
  },
  providers: [
    ...authConfig.providers,
    Credentials({
      id: "private-owner",
      name: "دخول المدير الخاص",
      credentials: { password: { type: "password" }, code: { type: "text" } },
      async authorize(credentials, request) {
        if (process.env.PRIVATE_SITE_MODE !== "true") return null;
        const email = process.env.PRIVATE_ADMIN_EMAIL?.toLowerCase();
        const passwordHash = process.env.PRIVATE_ADMIN_PASSWORD_HASH;
        const totpSecret = process.env.PRIVATE_ADMIN_TOTP_SECRET;
        const replayKey = process.env.PRIVATE_REPLAY_KEY;
        if (
          !email ||
          !passwordHash ||
          !totpSecret ||
          !replayKey ||
          !process.env.PRIVATE_ACCESS_EPOCH
        ) {
          return null;
        }
        const ip =
          extractRequestMetaFromHeaders(request.headers).ip || "unknown";
        const ok = await verifyPrivateFactors({
          password: String(credentials?.password || ""),
          code: String(credentials?.code || ""),
          clientKey: ip,
          passwordHash,
          totpSecret,
          replayKey,
        });
        if (!ok) return null;
        try {
          const user = await prisma.user.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              image: true,
              blocked: true,
              isPremium: true,
            },
          });
          if (!user || user.blocked || user.role !== "SUPER_ADMIN") return null;
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image ?? undefined,
            blocked: user.blocked,
            isPremium: user.isPremium,
          };
        } catch {
          return null;
        }
      },
    }),
    Credentials({
      name: "اسم المستخدم وكلمة المرور",
      credentials: {
        username: { label: "اسم المستخدم" },
        password: { label: "كلمة المرور", type: "password" },
      },
      async authorize(credentials) {
        const username = String(credentials?.username ?? "").trim();
        const password = String(credentials?.password ?? "");
        if (!USERNAME_REGEX.test(username) || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email: usernameToEmail(username) },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            image: true,
            blocked: true,
            isPremium: true,
            verificationRequired: true,
            emailVerified: true,
            phoneVerified: true,
          },
        });
        if (!user?.passwordHash || user.blocked) return null;
        if (
          user.verificationRequired &&
          !user.emailVerified &&
          !user.phoneVerified
        ) {
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image ?? undefined,
          blocked: user.blocked,
          isPremium: user.isPremium,
        };
      },
    }),
    Credentials({
      id: "appwrite-bridge",
      name: "جسر Appwrite",
      credentials: { token: { type: "text" } },
      async authorize(credentials) {
        const token = String(credentials?.token ?? "");
        const payload = verifyToken<{ uid: string; purpose: string }>(token);
        if (!payload || payload.purpose !== "bridge") return null;
        const user = await prisma.user.findUnique({
          where: { id: payload.uid },
          select: {
            id: true, name: true, email: true, role: true, image: true,
            blocked: true, isPremium: true, bridgeTokenHash: true, bridgeTokenExpiresAt: true,
          },
        });
        if (
          !user || user.blocked ||
          user.bridgeTokenHash !== hashToken(token) ||
          !user.bridgeTokenExpiresAt ||
          user.bridgeTokenExpiresAt < new Date()
        ) return null;
        await prisma.user.update({
          where: { id: user.id },
          data: { bridgeTokenHash: null, bridgeTokenExpiresAt: null },
        });
        return {
          id: user.id, name: user.name, email: user.email,
          role: user.role, image: user.image ?? undefined, blocked: user.blocked,
          isPremium: user.isPremium,
        };
      },
    }),
  ],
});
