"use client"

import { useState } from "react"

import {
  ArrowLeft,
  Code2,
  Eye,
  Laptop,
  Save,
  Send,
  Smartphone,
  Tablet
} from "lucide-react"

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
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

type Device = "desktop" | "tablet" | "mobile"

type Mode = "visual" | "code"

type SendEmailData = {
  to: string
  subject: string
  smtp: {
    host: string
    port: number
    secure: boolean
    user: string
    password: string
  }
}

type StudioHeaderProps = {
  device: Device
  mode: Mode
  livePreview: boolean
  onDeviceChange: (device: Device) => void
  onPreview: () => void
  onModeChange: (mode: Mode) => void
  onLivePreviewChange: (value: boolean) => void
  onSend: (data: SendEmailData) => Promise<unknown>
  onSave: () => void
}

export function StudioHeader({
  device,
  mode,
  livePreview,
  onDeviceChange,
  onModeChange,
  onLivePreviewChange,
  onPreview,
  onSend,
  onSave
}: StudioHeaderProps) {
  const [sendOpen, setSendOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [to, setTo] = useState("")
  const [subject, setSubject] = useState("")

  const [host, setHost] = useState("")
  const [port, setPort] = useState("587")
  const [secure, setSecure] = useState(false)
  const [user, setUser] = useState("")
  const [password, setPassword] = useState("")

  const [error, setError] = useState("")

  const devices = [
    {
      id: "desktop" as const,
      label: "Desktop",
      icon: Laptop
    },
    {
      id: "tablet" as const,
      label: "Tablet",
      icon: Tablet
    },
    {
      id: "mobile" as const,
      label: "Mobile",
      icon: Smartphone
    }
  ]

  const handleSend = async () => {
    setError("")

    if (!to || !subject || !host || !port || !user || !password) {
      setError("Please fill in all required fields.")
      return
    }

    const parsedPort = Number(port)

    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      setError("Please enter a valid SMTP port.")
      return
    }

    try {
      setLoading(true)

      await onSend({
        to,
        subject,
        smtp: {
          host,
          port: parsedPort,
          secure,
          user,
          password
        }
      })

      setSendOpen(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send email."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <header className="fixed top-0 z-10000 flex h-24 w-full shrink-0 items-center justify-between border-b bg-white px-4">
        <div className="flex items-center gap-8">
          <button className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 transition hover:text-gray-950">
            <ArrowLeft size={18} />
            Templates
          </button>

          <div className="h-6 w-px bg-gray-200" />

          <div className="flex items-center gap-1 rounded-lg border bg-gray-50 p-1">
            {devices.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onDeviceChange(id)}
                title={label}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition ${device === id
                  ? "bg-white text-gray-950 shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
                  }`}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onModeChange("visual")}
            className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition ${mode === "visual"
              ? "bg-gray-100 text-gray-950"
              : "text-gray-600 hover:bg-gray-50"
              }`}
          >
            <Eye size={16} />
            Visual
          </button>

          <button
            onClick={() => onModeChange("code")}
            className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition ${mode === "code"
              ? "bg-gray-100 text-gray-950"
              : "text-gray-600 hover:bg-gray-50"
              }`}
          >
            <Code2 size={16} />
            Code
          </button>

          <div className="mx-2 h-6 w-px bg-gray-200" />

          <button
            onClick={onPreview}
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 hover:text-gray-950"
          >
            <Eye size={16} />
            Preview
          </button>

          <button
            onClick={onSave}
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 hover:text-gray-950"
          >
            <Save size={16} />
            Save
          </button>

          <button
            onClick={() => {
              setError("")
              setSendOpen(true)
            }}
            className="flex cursor-pointer items-center gap-2 rounded-md bg-gray-950 px-4 py-2 text-sm text-white transition hover:bg-gray-800"
          >
            <Send size={16} />
            Send
          </button>
        </div>
      </header>

      <Drawer
        open={sendOpen}
        onOpenChange={setSendOpen}
        swipeDirection="left"
      >
        <DrawerContent className="ml-auto flex h-full max-h-none w-full max-w-xl flex-col rounded-none">
          <DrawerHeader className="border-b px-6 py-5">
            <DrawerTitle className="text-xl">
              Send email
            </DrawerTitle>

            <DrawerDescription>
              Configure the recipient and SMTP server used to send this email.
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-8">
              <section className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-950">
                    Email details
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Choose who should receive this email.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipient">
                    Recipient
                  </Label>

                  <Input
                    id="recipient"
                    type="email"
                    placeholder="recipient@example.com"
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">
                    Subject
                  </Label>

                  <Input
                    id="subject"
                    placeholder="Your email subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                  />
                </div>
              </section>

              <section className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-950">
                    SMTP configuration
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Your SMTP credentials are only used for this email.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-host">
                    SMTP host
                  </Label>

                  <Input
                    id="smtp-host"
                    placeholder="smtp.example.com"
                    value={host}
                    onChange={(event) => setHost(event.target.value)}
                  />
                </div>

                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="smtp-port">
                      Port
                    </Label>

                    <Input
                      id="smtp-port"
                      type="number"
                      placeholder="587"
                      value={port}
                      onChange={(event) => setPort(event.target.value)}
                    />
                  </div>

                  <div className="flex min-w-28 flex-col justify-end gap-2">
                    <Label htmlFor="smtp-secure">
                      Secure
                    </Label>

                    <div className="flex h-10 items-center gap-3 rounded-md border px-3">
                      <Switch
                        id="smtp-secure"
                        checked={secure}
                        onCheckedChange={setSecure}
                      />

                      <span className="text-sm text-gray-600">
                        SSL
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-user">
                    Username
                  </Label>

                  <Input
                    id="smtp-user"
                    type="email"
                    placeholder="you@example.com"
                    value={user}
                    onChange={(event) => setUser(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-password">
                    Password
                  </Label>

                  <Input
                    id="smtp-password"
                    type="password"
                    placeholder="Your SMTP password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                <div className="rounded-lg border bg-gray-50 p-4 text-sm text-gray-600">
                  King Mail does not save these SMTP credentials. They are
                  sent securely to the server only when you send this email.
                </div>
              </section>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>
          </div>

          <DrawerFooter className="border-t px-6 py-4">
            <div className="flex w-full items-center justify-end gap-3">
              <DrawerClose
                render={
                  <Button
                    variant="outline"
                    disabled={loading}
                  />
                }
              >
                Cancel
              </DrawerClose>

              <Button
                onClick={handleSend}
                disabled={loading}
              >
                {loading ? "Sending..." : "Send email"}
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}
