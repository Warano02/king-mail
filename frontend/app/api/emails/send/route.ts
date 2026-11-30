import { NextRequest, NextResponse } from "next/server"
import { sendMail } from "@/lib/mail/send-mail"

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()

        const {
            smtp,
            to,
            subject,
            html,
            text,
            replyTo,
            user,
            template,
        } = body

        if (!smtp) {
            return NextResponse.json(
                {
                    success: false,
                    error: "SMTP configuration is required",
                },
                { status: 400 }
            )
        }

        if (
            !smtp.host ||
            !smtp.port ||
            typeof smtp.secure !== "boolean" ||
            !smtp.user ||
            !smtp.password
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid SMTP configuration",
                },
                { status: 400 }
            )
        }

        if (!to) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Recipient is required",
                },
                { status: 400 }
            )
        }

        if (!subject || typeof subject !== "string") {
            return NextResponse.json(
                {
                    success: false,
                    error: "Subject is required",
                },
                { status: 400 }
            )
        }

        if (!html || typeof html !== "string") {
            return NextResponse.json(
                {
                    success: false,
                    error: "HTML content is required",
                },
                { status: 400 }
            )
        }

        const result = await sendMail({
            smtp: {
                host: smtp.host,
                port: Number(smtp.port),
                secure: smtp.secure,
                user: smtp.user,
                password: smtp.password,
            },
            to,
            subject,
            html,
            text,
            replyTo,
            user,
            template,
        })

        if (!result.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: result.error,
                    attempts: result.attempts,
                },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            messageId: result.messageId,
            attempts: result.attempts,
        })
    } catch (error) {
        console.error("Email sending error:", error)

        return NextResponse.json(
            {
                success: false,
                error: "Unable to send email",
            },
            { status: 500 }
        )
    }
}
