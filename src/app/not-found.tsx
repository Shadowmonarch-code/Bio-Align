import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md text-center space-y-5">
        <p className="text-sm font-semibold text-muted-foreground">BIOALIGN · 404</p>
        <h1 className="text-3xl font-bold">This page is not available</h1>
        <p className="text-muted-foreground">The link may be outdated or the page may not have been published yet.</p>
        <Link href="/" className="inline-block rounded-lg bg-primary text-primary-foreground px-5 py-3">Return to homepage</Link>
      </div>
    </main>
  )
}
