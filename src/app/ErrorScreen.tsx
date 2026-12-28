import { Button } from '../components/ui/Button.tsx'
import { useI18n } from '../i18n/useI18n.ts'
import { clearProfile } from '../services/profile-storage.ts'
import { clearProfileUrl } from '../services/profile-url.ts'

function resetAndReload() {
  clearProfile()
  clearProfileUrl()
  window.location.reload()
}

export function ErrorScreen() {
  const texts = useI18n().messages.app
  return (
    <main role="alert" className="mx-auto max-w-md space-y-4 p-6 text-center">
      <h1 className="text-xl font-semibold">{texts.errorTitle}</h1>
      <p className="text-muted">{texts.errorHint}</p>
      <Button onClick={resetAndReload}>{texts.reset}</Button>
    </main>
  )
}
