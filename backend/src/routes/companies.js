import { Router } from "express"
import { authRequired, roleRequired } from "../auth-middleware.js"
import db from "../db.js"
import { companyUpdateSchema } from "../validators.js"

const router = Router()

router.get("/current", authRequired, (req, res) => {
  const company = db.prepare("SELECT id, name, default_currency FROM companies WHERE id = ?").get(req.user.company_id)
  if (!company) return res.status(404).json({ error: "Company not found" })
  res.json(company)
})

router.patch("/:id", authRequired, roleRequired("ADMIN"), (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" })

  const parsed = companyUpdateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors?.[0]?.message || "Invalid payload" })

  const exists = db.prepare("SELECT id FROM companies WHERE id = ?").get(id)
  if (!exists) return res.status(404).json({ error: "Company not found" })

  if (parsed.data.name != null) {
    db.prepare("UPDATE companies SET name = ? WHERE id = ?").run(parsed.data.name, id)
  }
  if (parsed.data.default_currency != null) {
    db.prepare("UPDATE companies SET default_currency = ? WHERE id = ?").run(
      parsed.data.default_currency.toUpperCase(),
      id,
    )
  }
  const updated = db.prepare("SELECT id, name, default_currency FROM companies WHERE id = ?").get(id)
  res.json(updated)
})

export default router
