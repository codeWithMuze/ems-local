import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"

import "../src/db.js"
import authRoutes from "../src/routes/auth.js"
import usersRoutes from "../src/routes/users.js"
import expensesRoutes from "../src/routes/expenses.js"
import approvalsRoutes from "../src/routes/approvals.js"
import rulesRoutes from "../src/routes/rules.js"
import utilsRoutes from "../src/routes/utils.js"

export default async function appFactory() {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: "10mb" }))
  app.use(express.urlencoded({ extended: true }))
  app.use(morgan("dev"))
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true)
        const allowEnv = process.env.FRONTEND_ORIGIN
        const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
        if ((allowEnv && origin === allowEnv) || isLocalhost) return callback(null, true)
        return callback(new Error("Not allowed by CORS"))
      },
      credentials: false,
    }),
  )

  app.use("/auth", authRoutes)
  app.use("/users", usersRoutes)
  app.use("/expenses", expensesRoutes)
  app.use("/approvals", approvalsRoutes)
  app.use("/rules", rulesRoutes)
  app.use("/utils", utilsRoutes)

  app.get("/health", (_req, res) => res.json({ ok: true }))
  return app
}
