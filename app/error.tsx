"use client"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="min-h-dvh grid place-items-center">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-muted-foreground break-words">{error?.message || "Unknown error"}</p>
        <div className="flex justify-center gap-3">
          <button onClick={() => reset()} className="px-3 py-2 rounded-md bg-primary text-primary-foreground">
            Try again
          </button>
          <a href="/dashboard" className="px-3 py-2 rounded-md border">
            Go to Dashboard
          </a>
        </div>
      </div>
    </main>
  )
}
