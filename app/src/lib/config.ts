import { Capacitor } from '@capacitor/core'

const ENV_URL = (import.meta.env.VITE_PUBLIC_URL as string | undefined)?.replace(/\/+$/, '')
const LIVE_URL = 'https://leaders-earning-skill-board.netlify.app'

/**
 * Public web address used in partner share links and Supabase email redirects.
 * Inside the Android app the page origin is https://localhost, which buyers can't open,
 * so the native build needs a public https address: set VITE_PUBLIC_URL when building the APK.
 */
export const PUBLIC_URL: string = Capacitor.isNativePlatform()
  ? (ENV_URL?.startsWith('https://') ? ENV_URL : LIVE_URL)
  : ENV_URL || window.location.origin
