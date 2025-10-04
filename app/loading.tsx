export default function Loading() {
  return (
    <main className="min-h-dvh grid place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span
          className="h-5 w-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin"
          aria-hidden="true"
        />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    </main>
  )
}
