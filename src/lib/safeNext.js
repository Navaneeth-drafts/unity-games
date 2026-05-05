/** Prevent open redirects: only same-origin path-style targets. */
export function safeNext(raw) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/app'
  return raw
}
