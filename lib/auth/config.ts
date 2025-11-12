import type { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "@/lib/prisma";
import type { Adapter } from "next-auth/adapters";

export const authOptions: NextAuthOptions = {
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
      sendVerificationRequest: async ({ identifier: email, url }) => {
        try {
          console.log(`Verification email for ${email}: ${url}`);
          // TODO: Implement email sending when notification service is available
        } catch (error) {
          console.error("Failed to send verification email:", error);
          throw new Error("Failed to send verification email");
        }
      },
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
    async session({ session, user }: any) {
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
          session.user.role = dbUser.role;
          session.user.createdAt = dbUser.createdAt;
        }
      }
      return session;
    },

    async signIn({ user, account }: any) {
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

    async jwt({ token, user }: any) {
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
    async signOut({ session }: any) {
      try {
        if (session?.user?.email) {
          console.log(`User signed out: ${session.user.email}`);
        }
      } catch (error) {
        console.error("Sign-out event error:", error);
      }
    },

    async createUser({ user }: any) {
      try {
        console.log(`New user created: ${user.email}`);
      } catch (error) {
        console.error("Create user event error:", error);
      }
    },
  },

  debug: process.env.NODE_ENV === "development",
};