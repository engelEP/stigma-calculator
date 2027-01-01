import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Sidebar } from '../components/ui/Sidebar.tsx'
import { GAME_DATA } from '../data/game-data.ts'
import { ComparisonCard } from '../features/comparison/ComparisonCard.tsx'
import { ProfileForm } from '../features/profile/ProfileForm.tsx'
import { RecommendationCard } from '../features/recommendation/RecommendationCard.tsx'
import { ShareBuild } from '../features/share/ShareBuild.tsx'
import { UpgradePlanCard } from '../features/upgrade-plan/UpgradePlanCard.tsx'
import { useI18n } from '../i18n/useI18n.ts'
import { serializeProfile } from '../services/profile-codec.ts'
import { LanguageSwitch } from './LanguageSwitch.tsx'
import { useProfile } from './useProfile.ts'

const MENU_ID = 'profile-menu'
const ICON_SIZE = 24

export function App() {
  const { messages, format } = useI18n()
  const texts = messages.app
  const { profile, updateProfile } = useProfile(GAME_DATA)
  const [isMenuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <header
        inert={isMenuOpen}
        className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            aria-label={texts.openMenu}
            aria-expanded={isMenuOpen}
            aria-controls={MENU_ID}
            className="-ml-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-accent lg:hidden"
            onClick={() => {
              setMenuOpen(true)
            }}
          >
            <Menu size={ICON_SIZE} aria-hidden />
          </button>
          <h1 className="mr-auto text-lg leading-tight font-bold sm:text-2xl">{texts.title}</h1>
          <LanguageSwitch />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <p className="mb-5 text-muted">{texts.subtitle}</p>
        <main className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[24rem_minmax(0,1fr)]">
          <Sidebar
            id={MENU_ID}
            label={messages.profile.title}
            closeLabel={texts.closeMenu}
            isOpen={isMenuOpen}
            onClose={() => {
              setMenuOpen(false)
            }}
          >
            <ProfileForm data={GAME_DATA} profile={profile} onChange={updateProfile} />
          </Sidebar>
          <div inert={isMenuOpen} className="space-y-5">
            <RecommendationCard data={GAME_DATA} profile={profile} />
            <UpgradePlanCard data={GAME_DATA} profile={profile} />
            <ComparisonCard key={profile.career} data={GAME_DATA} profile={profile} />
            <ShareBuild key={serializeProfile(profile)} profile={profile} />
          </div>
        </main>
        <footer className="mt-8 text-sm text-muted">
          {texts.dataDate(format.date(GAME_DATA.patchDate))}
        </footer>
      </div>
    </>
  )
}
