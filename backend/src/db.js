import Database from "better-sqlite3"
import path from "path"
import fs from "fs"

const dataDir = path.resolve(process.cwd(), "backend", "data")
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
const dbPath = path.join(dataDir, "expenses.db")

export const db = new Database(dbPath)

db.pragma("journal_mode = WAL")

// Schema
db.exec(`
CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  default_currency TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('EMPLOYEE','MANAGER','ADMIN')),
  manager_id INTEGER,
  company_id INTEGER NOT NULL,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  amount_original REAL NOT NULL,
  currency_original TEXT NOT NULL,
  amount_converted REAL,
  category TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  receipt_path TEXT,
  status TEXT NOT NULL CHECK (status IN ('DRAFT','SUBMITTED','PENDING','APPROVED','REJECTED')) DEFAULT 'SUBMITTED',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TRIGGER IF NOT EXISTS expenses_updated_at
AFTER UPDATE ON expenses
FOR EACH ROW
BEGIN
  UPDATE expenses SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TABLE IF NOT EXISTS approval_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL,
  rule_type TEXT NOT NULL, -- 'amount_threshold' | 'category'
  condition TEXT NOT NULL, -- JSON string like {"gt":1000} or {"category":"Travel"}
  sequence INTEGER NOT NULL DEFAULT 1,
  approver_role TEXT NOT NULL CHECK (approver_role IN ('MANAGER','ADMIN')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  expense_id INTEGER NOT NULL,
  approver_id INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','APPROVED','REJECTED')) DEFAULT 'PENDING',
  comments TEXT,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  sequence INTEGER NOT NULL,
  FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
  FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exchange_rates_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  base TEXT NOT NULL,
  rates_json TEXT NOT NULL,
  fetched_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS countries_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  countries_json TEXT NOT NULL,
  fetched_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_company ON users(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_user ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_approvals_expense ON approvals(expense_id);
`)

// Seed default company and admin if none exist
const companyCount = db.prepare("SELECT COUNT(*) as c FROM companies").get().c
if (companyCount === 0) {
  const { lastInsertRowid: companyId } = db
    .prepare("INSERT INTO companies (name, default_currency) VALUES (?, ?)")
    .run("Acme Inc", "USD")

  const bcrypt = await import("bcryptjs")
  const password_hash = bcrypt.default.hashSync("admin123", 10)
  db.prepare(`INSERT INTO users (name, email, password_hash, role, company_id)
              VALUES (?, ?, ?, 'ADMIN', ?)`).run("System Admin", "admin@acme.local", password_hash, companyId)
}

export default db
