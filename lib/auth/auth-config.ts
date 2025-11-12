import { NextAuthConfig } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { prisma } from "@/lib/prisma";

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma) as Adapter,
  
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: process.env.EMAIL_SERVER_PORT,
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],

  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },

  pages: {
    signIn: "/signin",
    signUp: "/signup",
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
          (session.user as any).id = dbUser.id;
          (session.user as any).role = dbUser.role;
          (session.user as any).createdAt = dbUser.createdAt;
        }
      }
      return session;
    },

    async signIn({ user, account }) {
      try {
        // Allow all sign-ins but log them
        if (user.email) {
          console.log(`User signed in: ${user.email} via ${account?.provider}`);
        }
        return true;
      } catch (error) {
        console.error("Sign-in callback error:", error);
        return true; // Don't block sign-in on logging failure
      }
    },

    async jwt({ token, user }) {
      // Add role to JWT token
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true },
        });
        
        if (dbUser) {
          token.role = dbUser.role;
        }
      }
      return token;
    },
  },

  events: {
    async signOut({ session }) {
      try {
        if (session?.user?.email) {
          console.log(`User signed out: ${session.user.email}`);
        }
      } catch (error) {
        console.error("Sign-out event error:", error);
      }
    },

    async createUser({ user }) {
      try {
        console.log(`New user created: ${user.email}`);
      } catch (error) {
        console.error("Create user event error:", error);
      }
    },
  },

  debug: process.env.NODE_ENV === "development",
};