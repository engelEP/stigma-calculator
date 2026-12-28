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

export function App() {
  const { messages, format } = useI18n()
  const texts = messages.app
  const { profile, updateProfile } = useProfile(GAME_DATA)
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{texts.title}</h1>
          <p className="mt-1 text-muted">{texts.subtitle}</p>
        </div>
        <LanguageSwitch />
      </header>
      <main className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <ProfileForm data={GAME_DATA} profile={profile} onChange={updateProfile} />
        <div className="space-y-5">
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
  )
}
