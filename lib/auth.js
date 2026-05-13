import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { authConfig } from '../auth.config'
import { prisma } from './prisma'

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    // 覆寫 Credentials：加入真實的 bcrypt + Prisma 驗證
    Credentials({
      credentials: authConfig.providers.find((p) => p.id === 'credentials')?.credentials,
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: String(credentials.email) },
        })
        if (!user?.password) return null

        const valid = await bcrypt.compare(String(credentials.password), user.password)
        if (!valid) return null

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
    // Google provider 由 authConfig 繼承
    ...authConfig.providers.filter((p) => p.id !== 'credentials'),
  ],
})
