"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { apiUrl } from "@/lib/api"

import { useState } from "react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("admin@acme.local")
  const [password, setPassword] = useState("admin123")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Login failed")
      localStorage.setItem("ems_token", data.token)
      localStorage.setItem("ems_user", JSON.stringify(data.user))
      router.push("/dashboard")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center bg-background animate-fade-in-up">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm p-6 border rounded-lg bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-200"
      >
        <h1 className="text-2xl font-semibold mb-4 text-pretty">Sign in</h1>
        {error && <div className="mb-3 text-destructive text-sm">{error}</div>}
        <div className="mb-3">
          <label className="block text-sm mb-1">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-background focus-visible:ring-2 focus-visible:ring-ring/60"
            type="email"
            placeholder="you@company.local"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm mb-1">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-background focus-visible:ring-2 focus-visible:ring-ring/60"
            type="password"
            placeholder="••••••••"
            required
          />
        </div>
        <button
          disabled={loading}
          className="w-full bg-primary text-primary-foreground px-4 py-2 rounded disabled:opacity-50 transition-transform duration-200 will-change-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60"
          type="submit"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </main>
  )
}
