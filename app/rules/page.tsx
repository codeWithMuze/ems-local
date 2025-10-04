"use client"

import type React from "react"

import useSWR from "swr"
import Navbar from "@/components/navbar"
import Protected from "@/components/protected"
import { apiGet, apiPost, apiUrl } from "@/lib/api"
import { useEffect, useState } from "react"

type Rule = {
  id: number
  company_id: number
  rule_type: "amount_threshold" | "category"
  condition: string // stored JSON
  sequence: number
  approver_role: "MANAGER" | "ADMIN"
}

export default function RulesPage() {
  return (
    <Protected>
      <Navbar />
      <main className="container mx-auto px-4 py-6 animate-fade-in-up">
        <RulesManager />
      </main>
    </Protected>
  )
}

function RulesManager() {
  const [companyId, setCompanyId] = useState<number | null>(null)
  useEffect(() => {
    try {
      const u = localStorage.getItem("ems_user")
      if (u) {
        const parsed = JSON.parse(u)
        setCompanyId(parsed.company_id)
      }
    } catch {}
  }, [])
  const { data, error, mutate } = useSWR<Rule[]>(companyId ? `/rules?company_id=${companyId}` : null, (p) => apiGet(p))
  const [ruleType, setRuleType] = useState<"amount_threshold" | "category">("amount_threshold")
  const [condition, setCondition] = useState('{"gt":1000}')
  const [sequence, setSequence] = useState(2)
  const [approverRole, setApproverRole] = useState<"MANAGER" | "ADMIN">("ADMIN")

  if (error) return <div className="text-red-600">Failed to load rules</div>
  if (!data) return <div>Loading rules…</div>

  async function addRule(e: React.FormEvent) {
    e.preventDefault()
    if (!companyId) return
    await apiPost("/rules", {
      company_id: companyId,
      rule_type: ruleType,
      condition: JSON.parse(condition),
      sequence,
      approver_role: approverRole,
    })
    mutate()
  }

  async function deleteRule(id: number) {
    await fetch(apiUrl(`/rules/${id}`), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("ems_token") || ""}` },
    })
    mutate()
  }

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up">
      <h2 className="text-lg font-semibold mb-3">Approval Rules</h2>
      <form onSubmit={addRule} className="grid md:grid-cols-4 gap-3 items-end mb-4">
        <div>
          <label className="block text-sm mb-1">Rule Type</label>
          <select
            className="w-full border rounded px-3 py-2 bg-background"
            value={ruleType}
            onChange={(e) => setRuleType(e.target.value as any)}
          >
            <option value="amount_threshold">Amount Threshold</option>
            <option value="category">Category</option>
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Condition JSON</label>
          <input
            className="w-full border rounded px-3 py-2 bg-background"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          />
          <p className="text-xs text-muted-foreground mt-1">
            For amount_threshold: {'{"gt":1000}'} • For category: {'{"category":"Travel"}'}
          </p>
        </div>
        <div>
          <label className="block text-sm mb-1">Sequence</label>
          <input
            type="number"
            className="w-full border rounded px-3 py-2 bg-background"
            value={sequence}
            onChange={(e) => setSequence(Number.parseInt(e.target.value || "1"))}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Approver Role</label>
          <select
            className="w-full border rounded px-3 py-2 bg-background"
            value={approverRole}
            onChange={(e) => setApproverRole(e.target.value as any)}
          >
            <option value="MANAGER">MANAGER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60">
            Add Rule
          </button>
        </div>
      </form>

      <ul className="space-y-2">
        {data.map((r) => (
          <li
            key={r.id}
            className="border rounded p-3 flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="font-medium">
                {r.rule_type} • seq {r.sequence} • {r.approver_role}
              </div>
              <div className="text-xs text-muted-foreground">{r.condition}</div>
            </div>
            <button onClick={() => deleteRule(r.id)} className="text-sm underline hover:opacity-80 transition-opacity">
              Delete
            </button>
          </li>
        ))}
        {data.length === 0 && <li className="text-sm text-muted-foreground">No rules yet</li>}
      </ul>
    </section>
  )
}
