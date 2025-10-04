import { Router } from "express"
import db from "../db.js"
import { authRequired, getCurrentUser } from "../auth-middleware.js"
import { approvalDecisionSchema } from "../validators.js"
import { progressApproval } from "../workflow.js"

const router = Router()

// GET /approvals?status=pending
router.get("/", authRequired, (req, res) => {
  const user = getCurrentUser(req)
  const status = (req.query.status || "PENDING").toString().toUpperCase()
  const rows = db
    .prepare(
      `SELECT a.*, e.category, e.amount_original, e.currency_original, e.status as expense_status
     FROM approvals a
     JOIN expenses e ON e.id = a.expense_id
     WHERE a.approver_id = ? AND a.status = ?
     ORDER BY a.timestamp DESC`,
    )
    .all(user.id, status)
  res.json(rows)
})

// POST /approvals/decision
router.post("/decision", authRequired, (req, res) => {
  try {
    const user = getCurrentUser(req)
    const parsed = approvalDecisionSchema.parse(req.body)

    const approval = db
      .prepare('SELECT * FROM approvals WHERE expense_id = ? AND approver_id = ? AND status = "PENDING"')
      .get(parsed.expense_id, user.id)

    if (!approval) return res.status(404).json({ error: "No pending approval for you" })

    db.prepare("UPDATE approvals SET status = ?, comments = ? WHERE id = ?").run(
      parsed.decision,
      parsed.comments || null,
      approval.id,
    )

    // If REJECTED -> expense REJECTED immediately
    if (parsed.decision === "REJECTED") {
      db.prepare(`UPDATE expenses SET status = 'REJECTED' WHERE id = ?`).run(parsed.expense_id)
    } else {
      progressApproval(parsed.expense_id)
    }

    const updated = db.prepare("SELECT * FROM approvals WHERE id = ?").get(approval.id)
    res.json(updated)
  } catch (e) {
    res.status(400).json({ error: e.message || "Invalid payload" })
  }
})

export default router
