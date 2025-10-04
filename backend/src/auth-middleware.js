import jwt from "jsonwebtoken"
import db from "./db.js"

const JWT_SECRET = process.env.JWT_SECRET || "dev_local_secret_change_me"

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, company_id: user.company_id }, JWT_SECRET, { expiresIn: "8h" })
}

export function authRequired(req, res, next) {
  const hdr = req.headers.authorization || ""
  const token = hdr.startsWith("Bearer ") ? hdr.slice(7) : null
  if (!token) return res.status(401).json({ error: "Unauthorized" })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" })
  }
}

export function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" })
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: "Forbidden" })
    next()
  }
}

export function getCurrentUser(req) {
  if (!req.user) return null
  return db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.sub)
}
