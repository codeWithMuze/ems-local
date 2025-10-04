import { Router } from "express"
import multer from "multer"
import path from "path"
import fs from "fs"
import db from "../db.js"
import { authRequired, getCurrentUser } from "../auth-middleware.js"
import { expenseSchema } from "../validators.js"
import { extractReceiptFields } from "../ocr.js"
import { initializeApprovals } from "../workflow.js"

const router = Router()

const uploadsDir = path.resolve(process.cwd(), "backend", "uploads")
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => {
    const ts = Date.now()
    const safe = file.originalname.replace(/[^\w.-]+/g, "_")
    cb(null, `${ts}_${safe}`)
  },
})
const upload = multer({ storage })

// POST /expenses (submit)
router.post("/", authRequired, upload.single("receipt"), async (req, res) => {
  try {
    const user = getCurrentUser(req)
    if (!user) return res.status(401).json({ error: "Unauthorized" })

    const body = JSON.parse(req.body.data || "{}")
    const parsed = expenseSchema.parse({
      ...body,
      receipt_path: req.file ? `/uploads/${req.file.filename}` : undefined,
    })

    const stmt = db.prepare(`
      INSERT INTO expenses (user_id, amount_original, currency_original, amount_converted, category, description, date, receipt_path, status)
      VALUES (?, ?, ?, NULL, ?, ?, ?, ?, 'SUBMITTED')
    `)
    const { lastInsertRowid: expenseId } = stmt.run(
      user.id,
      parsed.amount_original,
      parsed.currency_original,
      parsed.category,
      parsed.description || null,
      parsed.date,
      parsed.receipt_path || null,
    )

    initializeApprovals(expenseId)

    const expense = db.prepare("SELECT * FROM expenses WHERE id = ?").get(expenseId)
    res.json(expense)
  } catch (e) {
    res.status(400).json({ error: e.message || "Invalid payload" })
  }
})

// GET /expenses (employee: own; manager/admin: company-wide)
router.get("/", authRequired, (req, res) => {
  const user = getCurrentUser(req)
  if (!user) return res.status(401).json({ error: "Unauthorized" })
  let rows = []
  if (user.role === "EMPLOYEE") {
    rows = db.prepare("SELECT * FROM expenses WHERE user_id = ? ORDER BY created_at DESC").all(user.id)
  } else {
    rows = db
      .prepare(`
      SELECT e.* FROM expenses e
      JOIN users u ON e.user_id = u.id
      WHERE u.company_id = ?
      ORDER BY e.created_at DESC
    `)
      .all(user.company_id)
  }
  res.json(rows)
})

// GET /expenses/:id
router.get("/:id", authRequired, (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare("SELECT * FROM expenses WHERE id = ?").get(id)
  if (!row) return res.status(404).json({ error: "Not found" })
  res.json(row)
})

// POST /expenses/ocr (upload receipt, return extracted fields)
router.post("/ocr", authRequired, upload.single("receipt"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "receipt file required" })
  try {
    const imagePath = path.join(uploadsDir, req.file.filename)
    const extraction = await extractReceiptFields(imagePath)
    res.json({
      receipt_path: `/uploads/${req.file.filename}`,
      ...extraction,
    })
  } catch (e) {
    res.status(500).json({ error: "OCR failed" })
  }
})

export default router
