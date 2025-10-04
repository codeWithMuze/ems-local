import { z } from "zod"

export const signUpSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["EMPLOYEE", "MANAGER", "ADMIN"]).optional(),
  manager_id: z.number().int().optional(),
  company_id: z.number().int().optional(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const expenseSchema = z.object({
  amount_original: z.number().positive(),
  currency_original: z.string().min(3),
  category: z.string().min(2),
  description: z.string().optional(),
  date: z.string().min(4),
  receipt_path: z.string().optional(),
})

export const approvalDecisionSchema = z.object({
  expense_id: z.number().int(),
  decision: z.enum(["APPROVED", "REJECTED"]),
  comments: z.string().optional(),
})

export const ruleSchema = z.object({
  company_id: z.number().int(),
  rule_type: z.enum(["amount_threshold", "category"]),
  condition: z.any(), // store as JSON string
  sequence: z.number().int().min(1),
  approver_role: z.enum(["MANAGER", "ADMIN"]),
})
