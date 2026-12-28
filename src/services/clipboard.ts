/**
 * Browsers only allow copying on HTTPS or localhost. When the page is opened
 * by its local network address it returns false and the user copies by hand.
 */
export async function copyText(text: string): Promise<boolean> {
  if (!window.isSecureContext) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
