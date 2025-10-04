import path from "path"
import { createWorker } from "tesseract.js"

const ocrAssetsDir = path.resolve(process.cwd(), "backend", "assets", "tesseract")

let workerPromise = null

export async function getOcrWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker({
        langPath: ocrAssetsDir, // ensure eng.traineddata exists here for offline
        cachePath: ocrAssetsDir,
      })
      await worker.loadLanguage("eng")
      await worker.initialize("eng")
      return worker
    })()
  }
  return workerPromise
}

// Basic parsers
const amountRegex = /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\b/
const dateRegex =
  /\b(20\d{2}[-/.](0?[1-9]|1[0-2])[-/.](0?[1-9]|[12]\d|3[01]))\b|\b((0?[1-9]|[12]\d|3[01])[-/.](0?[1-9]|1[0-2])[-/.](20\d{2}))\b/

export async function extractReceiptFields(imagePath) {
  const worker = await getOcrWorker()
  const { data } = await worker.recognize(imagePath)
  const text = data?.text || ""

  // naive extraction
  const amountMatch = text.match(amountRegex)
  const dateMatch = text.match(dateRegex)

  // vendor: first line (rough heuristic)
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
  const vendor = lines[0]?.substring(0, 64)

  return {
    text,
    vendor: vendor || null,
    amount: amountMatch ? Number.parseFloat(amountMatch[1].replace(/,/g, "")) : null,
    date: dateMatch ? dateMatch[0] : null,
  }
}
