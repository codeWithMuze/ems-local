import { Router } from "express"
import db from "../db.js"
import { authRequired, roleRequired } from "../auth-middleware.js"
import { ruleSchema } from "../validators.js"

const router = Router()

// GET /rules?company_id=1
router.get("/", authRequired, roleRequired("ADMIN"), (req, res) => {
  const company_id = Number(req.query.company_id)
  if (!company_id) return res.status(400).json({ error: "company_id required" })
  const rows = db.prepare("SELECT * FROM approval_rules WHERE company_id = ? ORDER BY sequence ASC").all(company_id)
  res.json(rows)
})

// POST /rules
router.post("/", authRequired, roleRequired("ADMIN"), (req, res) => {
  try {
    const parsed = ruleSchema.parse(req.body)
    const { lastInsertRowid: id } = db
      .prepare(`
      INSERT INTO approval_rules (company_id, rule_type, condition, sequence, approver_role)
      VALUES (?, ?, ?, ?, ?)
    `)
      .run(parsed.company_id, parsed.rule_type, JSON.stringify(parsed.condition), parsed.sequence, parsed.approver_role)
    const rule = db.prepare("SELECT * FROM approval_rules WHERE id = ?").get(id)
    res.json(rule)
  } catch (e) {
    res.status(400).json({ error: e.message || "Invalid payload" })
  }
})

// DELETE /rules/:id
router.delete("/:id", authRequired, roleRequired("ADMIN"), (req, res) => {
  const id = Number(req.params.id)
  db.prepare("DELETE FROM approval_rules WHERE id = ?").run(id)
  res.json({ ok: true })
})

export default router
