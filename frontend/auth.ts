
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"

import connectDB from "@/lib/db"
import User from "@/models/User"

export const { handlers, auth, signIn, signOut } = NextAuth({
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/auth",
    },
    providers: [
        Credentials({
            credentials: {
                email: {
                    label: "Email",
                    type: "email",
                },
                password: {
                    label: "Password",
                    type: "password",
                },
            },
            async authorize(credentials) {
                const email =
                    typeof credentials.email === "string"
                        ? credentials.email.trim().toLowerCase()
                        : ""

                const password =
                    typeof credentials.password === "string"
                        ? credentials.password
                        : ""

                if (!email || !password) {
                    return null
                }

                await connectDB()

                const user = await User.findOne({ email }).select("+password")

                if (!user) {
                    return null
                }

                const isValid = await bcrypt.compare(password, user.password)

                if (!isValid) {
                    return null
                }

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    image: user.image || null,
                }
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
            }

            return token
        },
        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id as string
            }

            return session
        },
    },
})
