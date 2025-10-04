import { Router } from "express"
import db from "../db.js"
import { authRequired, roleRequired } from "../auth-middleware.js"

const router = Router()

// GET /users (admin only)
router.get("/", authRequired, roleRequired("ADMIN"), (req, res) => {
  const users = db.prepare("SELECT id, name, email, role, manager_id, company_id FROM users").all()
  res.json(users)
})

// PATCH /users/:id (admin)
router.patch("/:id", authRequired, roleRequired("ADMIN"), (req, res) => {
  const id = Number(req.params.id)
  const { name, role, manager_id } = req.body || {}
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id)
  if (!user) return res.status(404).json({ error: "Not found" })
  db.prepare(
    "UPDATE users SET name = COALESCE(?, name), role = COALESCE(?, role), manager_id = COALESCE(?, manager_id) WHERE id = ?",
  ).run(name ?? null, role ?? null, manager_id ?? null, id)
  const updated = db.prepare("SELECT id, name, email, role, manager_id, company_id FROM users WHERE id = ?").get(id)
  res.json(updated)
})

export default router
