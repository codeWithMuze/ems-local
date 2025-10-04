import { Router } from "express"
import db from "../db.js"
import { signUpSchema, loginSchema } from "../validators.js"
import { signToken, authRequired, getCurrentUser } from "../auth-middleware.js"
import bcrypt from "bcryptjs"

const router = Router()

// POST /auth/signup (admin only to create users) or open for initial manager/employee if desired
router.post("/signup", async (req, res) => {
  try {
    const parsed = signUpSchema.parse(req.body)
    const company = parsed.company_id
      ? db.prepare("SELECT * FROM companies WHERE id = ?").get(parsed.company_id)
      : db.prepare("SELECT * FROM companies ORDER BY id ASC LIMIT 1").get()

    if (!company) return res.status(400).json({ error: "Company not found" })

    const role = parsed.role || "EMPLOYEE"
    const hash = bcrypt.hashSync(parsed.password, 10)

    const stmt = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, manager_id, company_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    const { lastInsertRowid: id } = stmt.run(
      parsed.name,
      parsed.email.toLowerCase(),
      hash,
      role,
      parsed.manager_id || null,
      company.id,
    )

    const user = db.prepare("SELECT id, name, email, role, company_id FROM users WHERE id = ?").get(id)
    return res.json({ user })
  } catch (e) {
    return res.status(400).json({ error: e.message || "Invalid payload" })
  }
})

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.parse(req.body)
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(parsed.email.toLowerCase())
    if (!user) return res.status(401).json({ error: "Invalid credentials" })
    const ok = bcrypt.compareSync(parsed.password, user.password_hash)
    if (!ok) return res.status(401).json({ error: "Invalid credentials" })
    const token = signToken(user)
    const publicUser = { id: user.id, name: user.name, email: user.email, role: user.role, company_id: user.company_id }
    return res.json({ token, user: publicUser })
  } catch (e) {
    return res.status(400).json({ error: e.message || "Invalid payload" })
  }
})

// GET /auth/me
router.get("/me", authRequired, (req, res) => {
  const user = getCurrentUser(req)
  if (!user) return res.status(404).json({ error: "User not found" })
  const { password_hash, ...publicUser } = user
  return res.json(publicUser)
})

export default router
