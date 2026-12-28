import { Share2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { CONTROL_CLASSES } from '../../components/ui/Field.tsx'
import type { PlayerProfile } from '../../domain/profile.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { copyText } from '../../services/clipboard.ts'
import { createProfileUrl } from '../../services/profile-url.ts'

const ICON_SIZE = 18

/** Rendered with a `key` of the profile, so that an old link disappears after an edit. */
export function ShareBuild({ profile }: { profile: PlayerProfile }) {
  const texts = useI18n().messages.share
  const [shared, setShared] = useState<{ url: string; isCopied: boolean } | null>(null)

  async function share() {
    const url = createProfileUrl(profile, window.location.href)
    setShared({ url, isCopied: await copyText(url) })
  }

  return (
    <div className="space-y-2">
      <Button onClick={() => void share()}>
        <Share2 size={ICON_SIZE} aria-hidden />
        {texts.button}
      </Button>
      {shared && (
        <div className="space-y-1.5">
          <p role="status" className="text-sm text-muted">
            {shared.isCopied ? texts.copied : texts.manual}
          </p>
          <input
            readOnly
            value={shared.url}
            aria-label={texts.linkLabel}
            className={CONTROL_CLASSES}
            onFocus={(event) => {
              event.target.select()
            }}
          />
        </div>
      )}
    </div>
  )
}
