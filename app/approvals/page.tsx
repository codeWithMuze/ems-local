"use client"

import useSWR from "swr"
import Navbar from "@/components/navbar"
import Protected from "@/components/protected"
import { apiGet, apiPost } from "@/lib/api"
import { useState } from "react"

type Approval = {
  id: number
  expense_id: number
  approver_id: number
  status: string
  sequence: number
  comments?: string
  amount_original?: number
  currency_original?: string
  category?: string
  expense_status?: string
}

export default function ApprovalsPage() {
  return (
    <Protected>
      <Navbar />
      <main className="container mx-auto px-4 py-6 animate-fade-in-up">
        <ApprovalsList />
      </main>
    </Protected>
  )
}

function ApprovalsList() {
  const { data, error, mutate } = useSWR<Approval[]>("/approvals?status=pending", (p) => apiGet(p))
  const [comment, setComment] = useState("")

  if (error) return <div className="text-red-600">Failed to load approvals</div>
  if (!data) return <div>Loading approvals…</div>

  async function decide(expense_id: number, decision: "APPROVED" | "REJECTED") {
    await apiPost("/approvals/decision", { expense_id, decision, comments: comment || undefined })
    setComment("")
    mutate()
  }

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up">
      <h2 className="text-lg font-semibold mb-3">Pending Approvals</h2>
      <div className="mb-2">
        <label className="text-sm block mb-1">Comments (optional)</label>
        <input
          className="w-full border rounded px-3 py-2 bg-background"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Reason or notes..."
        />
      </div>
      <ul className="space-y-2">
        {data.map((a) => (
          <li
            key={a.id}
            className="border rounded p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">
                  {a.category} — {a.amount_original} {a.currency_original}
                </div>
                <div className="text-xs text-muted-foreground">
                  Seq {a.sequence} • Expense #{a.expense_id}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => decide(a.expense_id, "APPROVED")}
                  className="px-3 py-1 rounded bg-primary text-primary-foreground text-sm transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  Approve
                </button>
                <button
                  onClick={() => decide(a.expense_id, "REJECTED")}
                  className="px-3 py-1 rounded bg-destructive text-destructive-foreground text-sm transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  Reject
                </button>
              </div>
            </div>
          </li>
        ))}
        {data.length === 0 && <li className="text-sm text-muted-foreground">No pending approvals</li>}
      </ul>
    </section>
  )
}
