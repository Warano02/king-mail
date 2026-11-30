
"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"

import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle
} from "@/components/ui/drawer"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

type SaveTemplateDrawerProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    authenticated: boolean
    onAuthenticated: () => void
    onSave: (name: string, description: string) => Promise<void>
}

export function SaveTemplateDrawer({
    open,
    onOpenChange,
    authenticated,
    onAuthenticated,
    onSave
}: SaveTemplateDrawerProps) {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleLogin = async () => {
        setError("")

        if (!email || !password) {
            setError("Please fill in all fields.")
            return
        }

        try {
            setLoading(true)

            const result = await signIn("credentials", {
                email,
                password,
                redirect: false
            })

            if (!result || result.error) {
                setError("Invalid email or password.")
                return
            }

            onAuthenticated()
        } catch {
            setError("Unable to sign in. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setError("")

        if (!name.trim()) {
            setError("Please enter a template name.")
            return
        }

        try {
            setLoading(true)
            await onSave(name.trim(), description.trim())
            setName("")
            setDescription("")
            setEmail("")
            setPassword("")
            onOpenChange(false)
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save template."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="mx-auto w-full max-w-lg">
                <DrawerHeader>
                    <DrawerTitle>
                        {authenticated ? "Save your template" : "Sign in to save"}
                    </DrawerTitle>
                    <DrawerDescription>
                        {authenticated
                            ? "Give your template a name and description to add it to your personal library."
                            : "Sign in to your King Mail account to save your work."}
                    </DrawerDescription>
                </DrawerHeader>

                <div className="space-y-4 px-4 py-4">
                    {!authenticated ? (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="save-email">Email</Label>
                                <Input
                                    id="save-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="save-password">Password</Label>
                                <Input
                                    id="save-password"
                                    type="password"
                                    placeholder="Your password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="template-name">Template name</Label>
                                <Input
                                    id="template-name"
                                    placeholder="My email template"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    maxLength={100}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="template-description">
                                    Description
                                </Label>
                                <Textarea
                                    id="template-description"
                                    placeholder="Describe what this email template is for..."
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    maxLength={300}
                                    rows={3}
                                />
                                <p className="text-right text-xs text-muted-foreground">
                                    {description.length}/300
                                </p>
                            </div>
                        </>
                    )}

                    {error && (
                        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}
                </div>

                <DrawerFooter>
                    <Button
                        onClick={authenticated ? handleSave : handleLogin}
                        disabled={loading}
                    >
                        {loading
                            ? authenticated ? "Saving..." : "Signing in..."
                            : authenticated ? "Save template" : "Sign in"}
                    </Button>

                    <DrawerClose render={<Button variant="outline" disabled={loading} />}>
                        Cancel
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}
