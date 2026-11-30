
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { z } from "zod"

import connectDB from "@/lib/db"
import User from "@/models/User"

const registerSchema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(128),
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validation = registerSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: validation.error.issues[0]?.message || "Invalid data",
                },
                { status: 400 }
            )
        }

        const { name, email, password } = validation.data

        await connectDB()

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    error: "An account with this email already exists.",
                },
                { status: 409 }
            )
        }

        const hashedPassword = await bcrypt.hash(password, 12)

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        })

        return NextResponse.json(
            {
                success: true,
                message: "Account created successfully.",
                user: {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                },
            },
            { status: 201 }
        )
    } catch (error) {
        if (
            error instanceof Error &&
            "code" in error &&
            error.code === 11000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "An account with this email already exists.",
                },
                { status: 409 }
            )
        }

        console.error("Registration error:", error)

        return NextResponse.json(
            {
                success: false,
                error: "Unable to create your account.",
            },
            { status: 500 }
        )
    }
}
