"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function IndexRedirect() {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem("ems_token")
    router.replace(token ? "/dashboard" : "/login")
  }, [router])
  return (
    <main className="min-h-dvh flex items-center justify-center" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-3 text-muted-foreground">
        <span
          className="h-5 w-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin"
          aria-hidden="true"
        />
        <span className="sr-only">Redirecting…</span>
        <span>Loading…</span>
      </div>
    </main>
  )
}
