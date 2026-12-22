// Routes for existing general-purpose views. Tool-specific routes are intentionally
// not inferred here; each requires its own implementation and validation.
export const generalViews = [
  'landing', 'dashboard', 'tools', 'databases', 'documentation',
  'tutorials', 'coffee', 'about', 'settings', 'workspaces',
] as const

export type GeneralView = (typeof generalViews)[number]

export function isGeneralView(value: string | null): value is GeneralView {
  return value !== null && (generalViews as readonly string[]).includes(value)
}

export function viewFromUrl(search: string, hash: string): GeneralView {
  const requested = new URLSearchParams(search).get('view')
  if (isGeneralView(requested)) return requested
  // Legacy navbar hashes which don't refer to a landing-page section.
  const legacy = hash.slice(1)
  if (isGeneralView(legacy) && !['about', 'tools'].includes(legacy)) return legacy
  return 'landing'
}

export function urlForView(view: string): string {
  return isGeneralView(view) && view !== 'landing'
    ? '/?view=' + view
    : '/'
}

export const generalRedirects = [
  ...generalViews.filter(view => view !== 'landing').map(view => ({
    source: '/' + view, destination: urlForView(view), permanent: false,
  })),
  { source: '/docs', destination: '/?view=documentation', permanent: false },
  { source: '/dashboard/settings', destination: '/?view=settings', permanent: false },
  { source: '/dashboard/projects', destination: '/?view=workspaces', permanent: false },
  { source: '/dashboard/workspaces', destination: '/?view=workspaces', permanent: false },
  { source: '/dashboard/workflows', destination: '/?view=workspaces', permanent: false },
  { source: '/dashboard/databases', destination: '/?view=databases', permanent: false },
  { source: '/faq', destination: '/#faq', permanent: false },
  { source: '/features', destination: '/#features', permanent: false },
  { source: '/contact', destination: '/#contact', permanent: false },
  { source: '/support', destination: '/?view=coffee', permanent: false },
]
