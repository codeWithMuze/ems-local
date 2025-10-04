import { Router } from "express"
import { getCountriesCached, convertAmount } from "../services/currency.js"
import { authRequired } from "../auth-middleware.js"

const router = Router()

router.get("/countries", authRequired, async (req, res) => {
  try {
    const countries = await getCountriesCached()
    res.json(countries)
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch countries" })
  }
})

router.get("/convert", authRequired, async (req, res) => {
  const { amount, from, to } = req.query
  const val = Number.parseFloat(String(amount))
  if (Number.isNaN(val) || !from || !to) return res.status(400).json({ error: "Invalid params" })
  const converted = await convertAmount(val, String(from), String(to))
  if (converted == null) return res.status(400).json({ error: "Conversion unavailable" })
  res.json({ amount: val, from, to, converted })
})

export default router
