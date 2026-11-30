import nodemailer from "nodemailer"
import Email from "@/models/Email"
import connectDB from "@/lib/db"

type SMTPConfig = {
    host: string
    port: number
    secure: boolean
    user: string
    password: string
}

type SendMailParams = {
    smtp: SMTPConfig
    to: string | string[]
    subject: string
    html: string
    text?: string
    replyTo?: string
    user?: string
    template?: string
}

const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms))

export async function sendMail({
    smtp,
    to,
    subject,
    html,
    text,
    replyTo,
    user,
    template,
}: SendMailParams) {
    await connectDB()

    const recipients = Array.isArray(to) ? to : [to]

    const email = await Email.create({
        user,
        to: recipients,
        subject,
        template,
        status: "pending",
        attempts: 0,
    })

    const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: {
            user: smtp.user,
            pass: smtp.password,
        },
    })

    let attempts = 0
    let lastError = ""

    while (attempts < 5) {
        attempts++

        try {
            const info = await transporter.sendMail({
                from: smtp.user,
                to: recipients,
                subject,
                html,
                text,
                replyTo,
            })

            email.status = "sent"
            email.messageId = info.messageId
            email.attempts = attempts
            email.sentAt = new Date()
            email.error = undefined

            await email.save()

            return {
                success: true,
                messageId: info.messageId,
                attempts,
            }
        } catch (error) {
            lastError =
                error instanceof Error ? error.message : "Unknown email error"

            email.attempts = attempts
            email.error = lastError

            await email.save()

            if (attempts < 5) {
                await sleep(1000 * 2 ** (attempts - 1))
            }
        }
    }

    email.status = "failed"
    email.error = lastError

    await email.save()

    return {
        success: false,
        attempts,
        error: lastError,
    }
}
