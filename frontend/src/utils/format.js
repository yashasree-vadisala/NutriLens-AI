// 'tree_nuts' -> 'Tree nuts'
export function prettify(value) {
  if (!value) return ''
  const s = String(value).replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// Same rule as the backend: 'Tree Nuts ' -> 'tree_nuts'
export function normaliseTag(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
}

export function labelFor(options, value) {
  return options?.find((o) => o.value === value)?.label || prettify(value)
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
