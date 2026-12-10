export function generateId(prefix: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 7);
  return `${prefix}-${timestamp}-${random}`;
}

export function generateTicketCode(prefix: string): string {
  const cleanPrefix = (prefix || 'CUEC').substring(0, 3).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CUEC-${cleanPrefix}-${num}`;
}
