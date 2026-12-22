const prefix = import.meta.env.BASE_URL + 'omburo'
export function resolveMedia(value) {
  if (typeof value === 'string' && value.startsWith('/assets/')) {
    return value.replace(/(^|,\s*)\/assets\//g, (_, sep) => sep + prefix + '/assets/')
  }
  if (Array.isArray(value)) return value.map(resolveMedia)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, resolveMedia(v)]))
  }
  return value
}
