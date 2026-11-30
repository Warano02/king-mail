import mongoose, { Document, Model, Schema } from "mongoose"

export interface IEmail extends Document {
    user?: mongoose.Types.ObjectId
    to: string[]
    subject: string
    template?: mongoose.Types.ObjectId
    status: "pending" | "sent" | "failed"
    messageId?: string
    error?: string
    attempts: number
    sentAt?: Date
    createdAt: Date
    updatedAt: Date
}

const emailSchema = new Schema<IEmail>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        to: {
            type: [String],
            required: true,
        },
        subject: {
            type: String,
            required: true,
            trim: true,
        },
        template: {
            type: Schema.Types.ObjectId,
            ref: "Template",
        },
        status: {
            type: String,
            enum: ["pending", "sent", "failed"],
            default: "pending",
            required: true,
        },
        messageId: String,
        error: String,
        attempts: {
            type: Number,
            default: 0,
            required: true,
        },
        sentAt: Date,
    },
    {
        timestamps: true,
    }
)

const Email: Model<IEmail> =
    mongoose.models.Email || mongoose.model<IEmail>("Email", emailSchema)

export default Email
