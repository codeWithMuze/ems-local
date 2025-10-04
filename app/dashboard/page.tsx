"use client"

import type React from "react"

import useSWR from "swr"
import Navbar from "@/components/navbar"
import Protected from "@/components/protected"
import { apiGet, apiPost, apiUrl } from "@/lib/api"
import { useEffect, useRef, useState } from "react"

type Expense = {
  id: number
  amount_original: number
  currency_original: string
  category: string
  description?: string
  date: string
  receipt_path?: string
  status: string
}

export default function DashboardPage() {
  return (
    <Protected>
      <Navbar />
      <main className="container mx-auto px-4 py-6 animate-fade-in-up">
        <div className="grid md:grid-cols-2 gap-6">
          <SubmitExpenseCard />
          <ExpenseList />
        </div>
      </main>
    </Protected>
  )
}

function ExpenseList() {
  const { data, error, mutate } = useSWR<Expense[]>("/expenses", (path) => apiGet(path))
  useEffect(() => {
    /* no-op avoids useEffect fetch */
  }, [])
  if (error) return <div className="text-red-600">Failed to load expenses</div>
  if (!data) return <div>Loading expenses…</div>

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up">
      <h2 className="text-lg font-semibold mb-3">My Expenses</h2>
      <ul className="space-y-2">
        {data.map((exp) => (
          <li
            key={exp.id}
            className="border rounded p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">
                  {exp.category} — {exp.amount_original} {exp.currency_original}
                </div>
                <div className="text-sm text-muted-foreground">{exp.description}</div>
                <div className="text-xs text-muted-foreground">{exp.date}</div>
              </div>
              <div className="text-sm">{exp.status}</div>
            </div>
            {exp.receipt_path && (
              <a href={apiUrl(exp.receipt_path)} target="_blank" rel="noreferrer" className="text-xs underline">
                View receipt
              </a>
            )}
          </li>
        ))}
      </ul>
      <button onClick={() => mutate()} className="mt-3 text-sm underline">
        Refresh
      </button>
    </section>
  )
}

function SubmitExpenseCard() {
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("USD")
  const [category, setCategory] = useState("Travel")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState("")
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { mutate } = useSWR<Expense[]>("/expenses", (path) => apiGet(path))

  async function handleOCR() {
    const file = fileRef.current?.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append("receipt", file)
    const res = await fetch(apiUrl("/expenses/ocr"), {
      method: "POST",
      headers: { Authorization: `Bearer ${localStorage.getItem("ems_token") || ""}` },
      body: fd,
    })
    const data = await res.json()
    if (data.amount) setAmount(String(data.amount))
    if (data.date) setDate(String(data.date))
    if (data.vendor) setDescription((prev) => (prev ? prev : data.vendor))
    setReceiptPreview(apiUrl(data.receipt_path))
  }

  async function submitExpense(e: React.FormEvent) {
    e.preventDefault()
    const file = fileRef.current?.files?.[0] || null
    const fd = new FormData()
    const payload = {
      amount_original: Number.parseFloat(amount),
      currency_original: currency,
      category,
      description,
      date,
    }
    fd.append("data", JSON.stringify(payload))
    if (file) fd.append("receipt", file)
    await apiPost<Expense>("/expenses", fd as any, true)
    setAmount("")
    setDescription("")
    setDate("")
    setReceiptPreview(null)
    if (fileRef.current) fileRef.current.value = ""
    mutate()
  }

  return (
    <section className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm hover:shadow-md transition-all duration-200 animate-scale-in">
      <h2 className="text-lg font-semibold mb-3">Submit Expense</h2>
      <form onSubmit={submitExpense} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Amount</label>
            <input
              className="w-full border rounded px-3 py-2 bg-background"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              step="0.01"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Currency</label>
            <input
              className="w-full border rounded px-3 py-2 bg-background"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="USD"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Category</label>
            <input
              className="w-full border rounded px-3 py-2 bg-background"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Date</label>
            <input
              className="w-full border rounded px-3 py-2 bg-background"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="YYYY-MM-DD"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm mb-1">Description</label>
          <input
            className="w-full border rounded px-3 py-2 bg-background"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <input ref={fileRef} type="file" accept="image/*" />
          <button type="button" onClick={handleOCR} className="text-sm underline hover:opacity-80 transition-opacity">
            OCR Prefill
          </button>
        </div>
        {receiptPreview && (
          <img
            src={receiptPreview || "/placeholder.svg"}
            alt="Receipt preview"
            className="h-32 object-contain border rounded transition-transform duration-200 hover:scale-[1.01]"
          />
        )}
        <button
          type="submit"
          className="bg-primary text-primary-foreground px-4 py-2 rounded transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          Submit
        </button>
      </form>
    </section>
  )
}
