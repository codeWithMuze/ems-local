"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

type User = { id: number; name: string; role: "EMPLOYEE" | "MANAGER" | "ADMIN" }

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  useEffect(() => {
    try {
      const u = localStorage.getItem("ems_user")
      if (u) setUser(JSON.parse(u))
    } catch {}
  }, [])

  function signOut() {
    localStorage.removeItem("ems_token")
    localStorage.removeItem("ems_user")
    window.location.href = "/login"
  }

  return (
    <header className="border-b bg-card text-card-foreground">
      <nav className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="font-semibold">
            EMS
          </Link>
          <Link href="/dashboard" className="text-sm">
            Expenses
          </Link>
          {(user?.role === "MANAGER" || user?.role === "ADMIN") && (
            <Link href="/approvals" className="text-sm">
              Approvals
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/rules" className="text-sm">
              Rules
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm">
                {user.name} ({user.role})
              </span>
              <button onClick={signOut} className="text-sm underline">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/login" className="text-sm underline">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
