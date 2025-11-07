import { NextAuthOptions } from 'next-auth';
import AzureADProvider from 'next-auth/providers/azure-ad';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),

  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
      authorization: {
        params: {
          scope: 'openid profile email User.Read',
        },
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 60, // 30 minutes as per SRS requirement (Section 8.1)
  },

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },

  callbacks: {
    async jwt({ token, user, account, profile }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.email = user.email;
      }

      // Store Azure AD ID
      if (account && profile) {
        token.azureAdId = account.providerAccountId;

        // Update user with Azure AD info
        if (user?.id) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              azureAdId: account.providerAccountId,
              // You can add more fields from the profile if needed
            },
          });
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.email = token.email as string;
      }
      return session;
    },

    async signIn({ user, account, profile }) {
      // Auto-create user if doesn't exist
      if (!user.email) {
        return false;
      }

      // Additional sign-in validation can be added here
      // For example, check if user's domain is allowed
      const allowedDomains = ['aiassist.com'];
      const userDomain = user.email.split('@')[1];

      if (!allowedDomains.includes(userDomain) && process.env.NODE_ENV === 'production') {
        console.warn(`Sign-in attempt from unauthorized domain: ${userDomain}`);
        // In production, you might want to reject this
        // return false;
      }

      return true;
    },
  },

  events: {
    async signIn({ user }) {
      console.log(`User signed in: ${user.email}`);

      // Log activity
      await prisma.activity.create({
        data: {
          type: 'CREATED',
          entityType: 'USER',
          entityId: user.id,
          action: 'User signed in',
          userId: user.id,
        },
      });
    },

    async signOut({ token }) {
      console.log(`User signed out: ${token.email}`);
    },
  },

  debug: process.env.NODE_ENV === 'development',
};
