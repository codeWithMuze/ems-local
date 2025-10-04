import axios from "axios"
import db from "../db.js"

const COUNTRIES_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days
const RATES_TTL_MS = 1000 * 60 * 60 * 6 // 6 hours

export async function getCountriesCached() {
  const now = Date.now()
  const cached = db.prepare("SELECT * FROM countries_cache ORDER BY id DESC LIMIT 1").get()
  if (cached && now - cached.fetched_at < COUNTRIES_TTL_MS) {
    return JSON.parse(cached.countries_json)
  }
  const resp = await axios.get("https://restcountries.com/v3.1/all?fields=name,currencies,cca2")
  const countries =
    resp.data?.map((c) => ({
      code: c.cca2,
      name: c.name?.common,
      currencies: c.currencies ? Object.keys(c.currencies) : [],
    })) || []
  db.prepare("INSERT INTO countries_cache (countries_json, fetched_at) VALUES (?, ?)").run(
    JSON.stringify(countries),
    now,
  )
  return countries
}

export async function getRatesCached(base = "USD") {
  const now = Date.now()
  const cached = db.prepare("SELECT * FROM exchange_rates_cache WHERE base = ? ORDER BY id DESC LIMIT 1").get(base)
  if (cached && now - cached.fetched_at < RATES_TTL_MS) {
    return { base, rates: JSON.parse(cached.rates_json) }
  }
  // exchangerate-api.com example endpoint (free tier; replace with your key if needed)
  // For pure local/offline later, we'll reuse last cached.
  try {
    const resp = await axios.get(`https://open.er-api.com/v6/latest/${base}`)
    const rates = resp.data?.rates || {}
    db.prepare("INSERT INTO exchange_rates_cache (base, rates_json, fetched_at) VALUES (?, ?, ?)").run(
      base,
      JSON.stringify(rates),
      now,
    )
    return { base, rates }
  } catch {
    if (cached) {
      return { base, rates: JSON.parse(cached.rates_json) }
    }
    // minimal fallback
    return { base, rates: { [base]: 1 } }
  }
}

export async function convertAmount(amount, from, to) {
  if (from === to) return amount
  const { base, rates } = await getRatesCached(from)
  const rate = rates[to]
  if (!rate) return null
  return amount * rate
}
