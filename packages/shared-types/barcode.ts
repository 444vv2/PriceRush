export function isRealBarcode(code: string): boolean {
  return /^\d{8}$|^\d{13}$/.test(code);
}
