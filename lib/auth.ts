import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import authConfig from "@/auth.config"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Пароль", type: "password" }
      },
      async authorize(credentials) {
        if (typeof credentials?.email !== "string" || typeof credentials?.password !== "string" || !credentials.email || !credentials.password || credentials.email.length > 254 || credentials.password.length > 1024) return null
        
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })
        
        if (!user) return null
        
        const isValid = await bcrypt.compare(credentials.password as string, user.passwordHash)
        if (!isValid) return null
        
        return { id: user.id, email: user.email, role: user.role }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role
      }
      if (!token.sub) return null
      const current = await prisma.user.findUnique({ where: { id: token.sub }, select: { role: true } })
      if (!current || current.role !== "OWNER") return null
      token.role = current.role
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { role?: string }).role = token.role as string | undefined
      }
      return session
    }
  }
})