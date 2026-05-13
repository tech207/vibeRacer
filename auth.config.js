import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'

/**
 * Edge-safe auth config（不引用 prisma / pg / bcrypt）。
 * middleware.js 和 NextAuth() 本體都會用到。
 */
export const authConfig = {
  providers: [
    Google({
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // Credentials 的 authorize 邏輯在 lib/auth.js 覆寫，這裡只宣告 schema
    Credentials({
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      // authorize 刻意留空 —— 由 lib/auth.js 的完整版本取代
      authorize: () => null,
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    authorized({ auth }) {
      // 僅供 middleware 判斷是否已登入（不需存取 DB）
      return !!auth?.user
    },
    jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = user.role
      }
      return token
    },
    session({ session, token }) {
      if (token) {
        session.user.id   = token.id
        session.user.role = token.role
      }
      return session
    },
  },
  pages: { signIn: '/login' },
}
