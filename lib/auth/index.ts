import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { prisma } from "@/lib/prisma";

// Only include providers with valid credentials
const providers = [];

// Add Google provider if credentials are available
if (process.env.GOOGLE_CLIENT_ID && 
    process.env.GOOGLE_CLIENT_SECRET && 
    process.env.GOOGLE_CLIENT_ID !== 'your-google-client-id') {
  providers.push(Google({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }));
}

// Add Resend provider if credentials are available
if (process.env.RESEND_API_KEY && 
    process.env.RESEND_API_KEY !== 're_your-resend-api-key-here') {
  providers.push(Resend({
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.EMAIL_FROM || "noreply@nevatascrm.com",
  }));
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  
  providers,

  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/signin",
    error: "/auth/error",
    verifyRequest: "/auth/verify-request",
  },

  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        // Add user role and ID to session
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { 
            id: true, 
            role: true, 
            name: true, 
            email: true, 
            image: true,
            createdAt: true,
          },
        });

        if (dbUser) {
          session.user.id = dbUser.id;
          (session.user as any).role = dbUser.role;
          (session.user as any).createdAt = dbUser.createdAt;
        }
      }
      return session;
    },

    async signIn({ user, account }) {
      try {
        console.log(`User signed in: ${user.email} via ${account?.provider}`);
        return true;
      } catch (error) {
        console.error("Sign-in callback error:", error);
        return true;
      }
    },
  },

  events: {
    async createUser(message) {
      try {
        console.log(`New user created: ${message.user.email}`);
      } catch (error) {
        console.error("Create user event error:", error);
      }
    },
  },

  debug: process.env.NODE_ENV === "development",
});