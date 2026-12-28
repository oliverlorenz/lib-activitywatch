export function encodePathSegment(value: string, field: 'Bucket id' | 'Setting key'): string {
  if (value === '.' || value === '..') {
    throw new Error(`${field} cannot be '.' or '..'`);
  }
  return encodeURIComponent(value);
}
