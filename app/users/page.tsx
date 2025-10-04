"use client"

import Navbar from "@/components/navbar"
import Protected from "@/components/protected"
import useSWR from "swr"
import { apiGet, apiPatch } from "@/lib/api"
import { useEffect, useMemo, useState } from "react"

type UserRow = {
  id: number
  name: string
  email: string
  role: "EMPLOYEE" | "MANAGER" | "ADMIN"
  manager_id: number | null
  company_id: number
}

export default function UsersAdminPage() {
  return (
    <Protected>
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <UsersTable />
      </main>
    </Protected>
  )
}

function UsersTable() {
  const { data, error, mutate } = useSWR<UserRow[]>("/users", (p) => apiGet(p))
  const [savingId, setSavingId] = useState<number | null>(null)

  const managers = useMemo(() => (data || []).filter((u) => u.role !== "EMPLOYEE"), [data])

  if (error) return <div className="text-destructive">Failed to load users</div>
  if (!data) return <div>Loading users…</div>

  async function saveRow(u: UserRow, next: Partial<UserRow>) {
    setSavingId(u.id)
    try {
      await apiPatch(`/users/${u.id}`, {
        role: next.role ?? u.role,
        manager_id: next.manager_id ?? u.manager_id,
      })
      mutate()
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Manage Users</h2>
        <button className="text-sm underline hover:opacity-80" onClick={() => mutate()} aria-label="Refresh users">
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Role</th>
              <th className="py-2 pr-3">Manager</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {data.map((u) => (
              <Row key={u.id} u={u} managers={managers} saving={savingId === u.id} onSave={saveRow} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Row({
  u,
  managers,
  saving,
  onSave,
}: {
  u: UserRow
  managers: UserRow[]
  saving: boolean
  onSave: (u: UserRow, next: Partial<UserRow>) => Promise<void>
}) {
  const [role, setRole] = useState<UserRow["role"]>(u.role)
  const [managerId, setManagerId] = useState<number | "">(u.manager_id ?? "")

  useEffect(() => {
    setRole(u.role)
    setManagerId(u.manager_id ?? "")
  }, [u])

  return (
    <tr className="border-b">
      <td className="py-2 pr-3">{u.name}</td>
      <td className="py-2 pr-3">{u.email}</td>
      <td className="py-2 pr-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as any)}
          className="border rounded px-2 py-1 bg-background"
        >
          <option value="EMPLOYEE">EMPLOYEE</option>
          <option value="MANAGER">MANAGER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </td>
      <td className="py-2 pr-3">
        <select
          value={managerId}
          onChange={(e) => setManagerId(e.target.value === "" ? "" : Number(e.target.value))}
          className="border rounded px-2 py-1 bg-background min-w-40"
        >
          <option value="">— None —</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.role})
            </option>
          ))}
        </select>
      </td>
      <td className="py-2 pr-3">
        <button
          disabled={saving}
          onClick={() => onSave(u, { role, manager_id: managerId === "" ? null : Number(managerId) })}
          className="px-3 py-1 rounded bg-primary text-primary-foreground text-xs transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </td>
    </tr>
  )
}
