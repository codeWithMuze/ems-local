import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import path from "path"
import fs from "fs"
import authRoutes from "./routes/auth.js"
import usersRoutes from "./routes/users.js"
import expensesRoutes from "./routes/expenses.js" 
import approvalsRoutes from "./routes/approvals.js"
import rulesRoutes from "./routes/rules.js"
import utilsRoutes from "./routes/utils.js"

const app = express()
const PORT = process.env.PORT || 3001

app.use(helmet())
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan("dev"))
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin or non-browser requests (no Origin header)
      if (!origin) return callback(null, true)
      const allowEnv = process.env.FRONTEND_ORIGIN
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
      if ((allowEnv && origin === allowEnv) || isLocalhost) {
        return callback(null, true)
      }
      return callback(new Error("Not allowed by CORS"))
    },
    credentials: false,
  }),
)

// Static uploads
const uploadsDir = path.resolve(process.cwd(), "backend", "uploads")
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
app.use("/uploads", express.static(uploadsDir))

// Routes
app.use("/auth", authRoutes)
app.use("/users", usersRoutes)
app.use("/expenses", expensesRoutes)
app.use("/approvals", approvalsRoutes)
app.use("/rules", rulesRoutes)
app.use("/utils", utilsRoutes)

app.get("/health", (_req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`[EMS] Backend running on http://localhost:${PORT}`)
})
