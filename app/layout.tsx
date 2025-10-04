import type React from "react"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { Suspense } from "react"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={<div>Loading...</div>}>
          <div className="animate-fade-in-up">{children}</div>
        </Suspense>
        {/* Removed Vercel Analytics for local-only operation */}
      </body>
    </html>
  )
}

export const metadata = {
      generator: 'v0.app'
    };
