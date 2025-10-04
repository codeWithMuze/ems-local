import db from "./db.js"

export function buildApprovalChain(expense) {
  // Basic logic:
  // Step 1: direct manager if exists
  // Additional steps from approval_rules with matching conditions ordered by sequence
  const chain = []

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(expense.user_id)
  if (user?.manager_id) {
    chain.push({ approver_id: user.manager_id, sequence: 1 })
  }

  const rules = db
    .prepare("SELECT * FROM approval_rules WHERE company_id = ? ORDER BY sequence ASC")
    .all(user.company_id)

  let nextSequence = chain.length ? chain[chain.length - 1].sequence + 1 : 1

  for (const rule of rules) {
    const cond = JSON.parse(rule.condition || "{}")
    let matches = false

    if (rule.rule_type === "amount_threshold" && typeof cond.gt === "number") {
      matches = expense.amount_original > cond.gt
    }
    if (rule.rule_type === "category" && typeof cond.category === "string") {
      matches = expense.category.toLowerCase() === cond.category.toLowerCase()
    }

    if (matches) {
      // choose approver: any user in company with approver_role
      const approver = db
        .prepare("SELECT id FROM users WHERE company_id = ? AND role = ? ORDER BY id ASC LIMIT 1")
        .get(user.company_id, rule.approver_role)
      if (approver) chain.push({ approver_id: approver.id, sequence: nextSequence++ })
    }
  }

  // Deduplicate if same approver in multiple steps (keep first occurrence)
  const seen = new Set()
  return chain.filter((step) => {
    if (seen.has(step.approver_id)) return false
    seen.add(step.approver_id)
    return true
  })
}

export function initializeApprovals(expenseId) {
  const expense = db.prepare("SELECT * FROM expenses WHERE id = ?").get(expenseId)
  const chain = buildApprovalChain(expense)
  if (chain.length === 0) {
    // Auto-approve if no approvers
    db.prepare(`UPDATE expenses SET status = 'APPROVED' WHERE id = ?`).run(expenseId)
    return
  }
  // Create approvals, first one is PENDING, others PENDING but only next in sequence are actionable after prior approves
  for (const step of chain) {
    db.prepare(`INSERT INTO approvals (expense_id, approver_id, status, sequence) VALUES (?, ?, 'PENDING', ?)`).run(
      expenseId,
      step.approver_id,
      step.sequence,
    )
  }
  // Mark expense as PENDING
  db.prepare(`UPDATE expenses SET status = 'PENDING' WHERE id = ?`).run(expenseId)
}

export function progressApproval(expenseId) {
  // If all approvals approved -> expense APPROVED
  const rows = db.prepare("SELECT status FROM approvals WHERE expense_id = ? ORDER BY sequence").all(expenseId)

  if (rows.length === 0) return

  if (rows.some((r) => r.status === "REJECTED")) {
    db.prepare(`UPDATE expenses SET status = 'REJECTED' WHERE id = ?`).run(expenseId)
    return
  }
  if (rows.every((r) => r.status === "APPROVED")) {
    db.prepare(`UPDATE expenses SET status = 'APPROVED' WHERE id = ?`).run(expenseId)
    return
  }
  // else remains PENDING
}
