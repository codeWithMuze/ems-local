"use client"

import Navbar from "@/components/navbar"
import Protected from "@/components/protected"
import useSWR from "swr"
import { apiGet, apiPatch } from "@/lib/api"
import { useState } from "react"

type Company = {
  id: number
  name: string
  default_currency: string
}

type Country = {
  name: { common: string }
  cca2: string
  currencies?: Record<string, { name: string; symbol?: string }>
}

export default function CompaniesPage() {
  return (
    <Protected>
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <CompanyCard />
      </main>
    </Protected>
  )
}

function CompanyCard() {
  const { data: company, error, mutate } = useSWR<Company>("/companies/current", (p) => apiGet(p))
  const { data: countries } = useSWR<Country[]>("/utils/countries", (p) => apiGet(p))
  const [saving, setSaving] = useState(false)

  if (error) return <div className="text-destructive">Failed to load company</div>
  if (!company) return <div>Loading company…</div>

  const currencyOptions = countries?.flatMap((c) => Object.keys(c.currencies || {}))?.filter(Boolean) || []

  async function save(next: Partial<Company>) {
    setSaving(true)
    try {
      await apiPatch(`/companies/${company.id}`, next)
      mutate()
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm animate-scale-in">
      <h2 className="text-lg font-semibold mb-3">Company Settings</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input
            className="w-full border rounded px-3 py-2 bg-background"
            defaultValue={company.name}
            onBlur={(e) => {
              const val = e.currentTarget.value.trim()
              if (val && val !== company.name) save({ name: val })
            }}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Default Currency</label>
          <select
            className="w-full border rounded px-3 py-2 bg-background"
            defaultValue={company.default_currency}
            onChange={(e) => save({ default_currency: e.currentTarget.value.toUpperCase() })}
          >
            <option value={company.default_currency}>{company.default_currency}</option>
            {Array.from(new Set(currencyOptions))
              .sort()
              .map((ccy) => (
                <option key={ccy} value={ccy}>
                  {ccy}
                </option>
              ))}
          </select>
        </div>
      </div>
      <button
        onClick={() => mutate()}
        disabled={saving}
        className="mt-4 text-sm underline hover:opacity-80 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Refresh"}
      </button>
    </section>
  )
}
