// Password-reset emails open the site as /login#access_token=…&type=recovery, and expired links
// as /login#error_code=otp_expired. supabase-js clears the hash soon after it starts, so read it
// first. Remembered for the tab, so a reload does not skip choosing the new password.
const KEY = 'lesb-password-recovery'

function detect(): 'active' | 'expired' | null {
  const h = new URLSearchParams(window.location.hash.slice(1))
  if (h.get('error_code') === 'otp_expired') return 'expired'
  try {
    if (h.get('type') === 'recovery') sessionStorage.setItem(KEY, '1')
    return sessionStorage.getItem(KEY) ? 'active' : null
  } catch { return h.get('type') === 'recovery' ? 'active' : null }
}

export const recoveryState = detect()

export function endRecovery() {
  try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
}
