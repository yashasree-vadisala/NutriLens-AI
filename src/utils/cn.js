// Joins class names and skips empty values: cn('a', false && 'b', 'c') -> 'a c'
export function cn(...parts) {
  return parts.filter(Boolean).join(' ')
}
