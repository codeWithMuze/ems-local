import fs from "fs"
import path from "path"
import https from "https"

const targetDir = path.resolve(process.cwd(), "backend", "assets", "tesseract")
const fileUrl = "https://raw.githubusercontent.com/naptha/tessdata/gh-pages/4.0.0_best/eng.traineddata.gz"
const outFile = path.join(targetDir, "eng.traineddata.gz")

if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true })

console.log("[EMS] Downloading eng.traineddata.gz for Tesseract...")
https
  .get(fileUrl, (res) => {
    if (res.statusCode !== 200) {
      console.error("Failed to download OCR assets:", res.statusCode)
      process.exit(1)
    }
    const file = fs.createWriteStream(outFile)
    res.pipe(file)
    file.on("finish", () => {
      file.close()
      console.log("[EMS] OCR asset saved to", outFile)
      console.log("[EMS] Decompress this file (gunzip) so eng.traineddata is available next to it for offline OCR.")
    })
  })
  .on("error", (err) => {
    console.error("Download error:", err.message)
    process.exit(1)
  })
