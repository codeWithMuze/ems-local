export default function NotFound() {
  return (
    <main className="min-h-dvh grid place-items-center">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground">We couldn’t find what you’re looking for.</p>
        <div className="flex justify-center gap-3">
          <a href="/dashboard" className="px-3 py-2 rounded-md bg-primary text-primary-foreground">
            Dashboard
          </a>
          <a href="/login" className="px-3 py-2 rounded-md border">
            Login
          </a>
        </div>
      </div>
    </main>
  )
}
