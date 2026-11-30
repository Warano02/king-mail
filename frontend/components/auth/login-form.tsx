
"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { Button } from "../ui/button"
import { toast } from "sonner"

function LoginForm() {
    const router = useRouter()

    const [payload, setPayload] = useState({
        email: "",
        password: "",
    })
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setLoading(true)

        try {
            const result = await signIn("credentials", {
                email: payload.email,
                password: payload.password,
                redirect: false,
            })

            if (result?.error) {
                setError("Invalid email or password.")
                return
            }

            toast.success("Happy to see you again!")
            router.push("/dashboard")
            router.refresh()
        } catch {
            setError("Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex w-full flex-col items-center justify-center">
            <form
                onSubmit={handleLogin}
                className="flex w-80 flex-col items-center justify-center md:w-96"
            >
                <h2 className="text-4xl font-medium text-gray-900">
                    Sign in
                </h2>

                <p className="mt-3 text-sm text-gray-500/90">
                    Welcome back! Please sign in to continue.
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
                        or sign in with email
                    </p>
                    <div className="h-px w-full bg-gray-300/90" />
                </div>

                <div className="flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6">
                    <Mail size={17} className="shrink-0 text-gray-500" />
                    <input
                        type="email"
                        placeholder="Email address"
                        autoComplete="email"
                        value={payload.email}
                        onChange={(event) =>
                            setPayload((prev) => ({
                                ...prev,
                                email: event.target.value,
                            }))
                        }
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        required
                    />
                </div>

                <div className="mt-6 flex h-12 w-full items-center gap-3 overflow-hidden rounded-full border border-gray-300/60 bg-transparent pl-6 pr-5">
                    <Lock size={17} className="shrink-0 text-gray-500" />
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        autoComplete="current-password"
                        value={payload.password}
                        onChange={(event) =>
                            setPayload((prev) => ({
                                ...prev,
                                password: event.target.value,
                            }))
                        }
                        className="h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-500/80"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="shrink-0 text-gray-500 transition hover:text-gray-900"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>

                <div className="mt-8 flex w-full items-center justify-between text-gray-500/80">
                    <div className="flex items-center gap-2">
                        <input
                            className="size-4"
                            type="checkbox"
                            id="remember"
                        />
                        <label className="text-sm" htmlFor="remember">
                            Remember me
                        </label>
                    </div>

                    <Link className="text-sm underline" href="/forgot-password">
                        Forgot password?
                    </Link>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mt-5 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}

                <Button
                    disabled={loading || !payload.email || !payload.password}
                    type="submit"
                    className="mt-8 h-11 w-full rounded-full bg-indigo-500 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        "Login"
                    )}
                </Button>

                <p className="mt-4 text-sm text-gray-500/90">
                    Don’t have an account?{" "}
                    <Link className="text-primary hover:underline" href="/auth/s">
                        Sign up
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default LoginForm
