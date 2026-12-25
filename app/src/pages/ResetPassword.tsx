import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import { ErrorNote, Spinner } from '../components/ui'
import { api } from '../lib/api'
import { endRecovery } from '../lib/recovery'
import { useSession } from '../lib/session'

/** Opened from the link in a password-reset email. */
export default function ResetPassword({ expired }: { expired: boolean }) {
  const { loading, userId } = useSession()
  const [pw, setPw] = useState('')
  const [again, setAgain] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  // A full page load, so the recovery link is forgotten and the normal app starts.
  const leave = (to: string) => { endRecovery(); window.location.replace(to) }

  if (done) return (
    <AuthLayout title="Password changed" sub="Open the Leaders app and log in with your new password.">
      <button className="btn-primary w-full !py-3.5" onClick={() => leave('/')}>Continue on website</button>
    </AuthLayout>
  )
  if (!expired && loading) return <Spinner />
  if (expired || !userId) return (
    <AuthLayout title="This link has expired" sub="Email links work once and only for a short time. On the login page, enter your email and tap “Forgot password?” to get a new one.">
      <button className="btn-primary w-full !py-3.5" onClick={() => leave('/login')}>Go to login</button>
    </AuthLayout>
  )
  return (
    <AuthLayout title="Set a new password" sub="Choose a new password for your account.">
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault(); setErr(null)
        if (pw.length < 8) return setErr('Password must be at least 8 characters')
        if (pw !== again) return setErr('The two passwords do not match')
        setBusy(true)
        try { await api.setNewPassword(pw); endRecovery(); setDone(true) }
        catch (er) { setErr(er instanceof Error ? er.message : 'Failed') } finally { setBusy(false) }
      }}>
        <div><label className="label" htmlFor="npw">New password</label>
          <input id="npw" className="input" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        <div><label className="label" htmlFor="npw2">Type it again</label>
          <input id="npw2" className="input" type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} /></div>
        <ErrorNote msg={err} />
        <button className="btn-primary w-full !py-3.5" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthLayout>
  )
}
