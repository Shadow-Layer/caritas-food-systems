import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { pool } from "./db";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/login" },
  providers: [
    CredentialsProvider({
      name: "Local fixture account",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const result = await pool.query(
          "select id,name,email,role,password_hash,deactivated_at,email_verified_at from users where lower(email)=lower($1)",
          [credentials.email.trim()],
        );
        const user = result.rows[0];
        if (!user || user.deactivated_at || !user.email_verified_at) return null;
        const valid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!valid) return null;
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.role = (user as { role?: string }).role;
      }
      if (token.userId) {
        const result = await pool.query(
          "select role,deactivated_at,auth_version from users where id=$1",
          [token.userId],
        );
        const account = result.rows[0];
        const staleToken =
          account &&
          (token.sessionVersion === undefined
            ? !user && account.auth_version > 0
            : token.sessionVersion !== account.auth_version);
        if (!account || account.deactivated_at || staleToken) {
          token.userId = undefined;
          token.role = "deactivated";
        } else {
          token.role = account.role;
          token.sessionVersion = account.auth_version;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (!token.userId || token.role === "deactivated") {
        session.user = undefined;
        return session;
      }
      if (session.user) {
        (session.user as { id?: string }).id = token.userId as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
};
