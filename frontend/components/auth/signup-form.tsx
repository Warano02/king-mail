
"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react"

function SignupForm() {
    const router = useRouter()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")

        if (password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        setLoading(true)

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                }),
            })

            const data = await response.json()

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Unable to create your account.")
            }

            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                throw new Error(
                    "Your account was created, but automatic login failed. Please sign in."
                )
            }

            router.push("/")
            router.refresh()
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex w-full flex-col items-center justify-center">
            <form
                onSubmit={handleSubmit}
                className="flex w-80 flex-col items-center justify-center md:w-96"
            >
                <h2 className="text-4xl font-medium text-gray-900">
                    Create account
                </h2>

                <p className="mt-3 text-sm text-gray-500/90">
                    Join King Mail and start creating better emails.
                </p>

                <button
                    type="button"
                    disabled
                    className="mt-8 flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-full bg-gray-500/10 text-sm text-gray-500"
                >
                    <img src="/googleLogo.svg" alt="" className="size-5" />
                    Continue with Google
                    <span className="text-xs text-gray-400">Coming soon</span>
                </button>

                <div className="my-5 flex w-full items-center gap-4">
                    <div className="h-px w-full bg-gray-300/90" />
                    <p className="w-full text-nowrap text-sm text-gray-500/90">
                        or sign up with email
                    </p>
                    <div className="h-px w-full bg-gray-300/90" />
                </div>

                <div className="flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6">
                    <User size={17} className="shrink-0 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Full name"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        minLength={2}
                        maxLength={80}
                        required
                    />
                </div>

                <div className="mt-5 flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6">
                    <Mail size={17} className="shrink-0 text-gray-500" />
                    <input
                        type="email"
                        placeholder="Email address"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        required
                    />
                </div>

                <div className="mt-5 flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6 pr-5">
                    <Lock size={17} className="shrink-0 text-gray-500" />
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        minLength={8}
                        maxLength={128}
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="shrink-0 text-gray-500 transition hover:text-gray-900 cursor-pointer"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>

                <div className="mt-5 flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6 pr-5">
                    <Lock size={17} className="shrink-0 text-gray-500" />
                    <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        minLength={8}
                        maxLength={128}
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="shrink-0 text-gray-500 transition hover:text-gray-900 cursor-pointer"
                        aria-label={
                            showConfirmPassword ? "Hide password" : "Show password"
                        }
                    >
                        {showConfirmPassword ? (
                            <EyeOff size={18} />
                        ) : (
                            <Eye size={18} />
                        )}
                    </button>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mt-5 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="cursor-pointer mt-8 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-indigo-500 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <>
                            <Loader2 size={17} className="animate-spin" />
                            Creating account...
                        </>
                    ) : (
                        "Create account"
                    )}
                </button>

                <p className="mt-4 text-sm text-gray-500/90">
                    Already have an account?{" "}
                    <Link
                        className="text-primary hover:underline"
                        href="/login"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default SignupForm
