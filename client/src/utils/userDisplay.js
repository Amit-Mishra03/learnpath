/**
 * Extract up to two uppercase initials from a user's display name.
 */
export function getUserInitials(name) {
  if (!name || !String(name).trim()) return 'S';
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
