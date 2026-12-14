import { useState } from 'react'
import { useAuth } from '../../auth/auth'
import Card from '../../components/ui/Card'
import LoadState from '../../components/ui/LoadState'
import PageHeader from '../../components/ui/PageHeader'
import type { AppLanguage, PushAudience, PushCampaign } from '../../data/types'
import ActivationTestTable from './ActivationTestTable'
import EligibleUsersTable from './EligibleUsersTable'
import PushForm from './PushForm'
import PushHistoryTable from './PushHistoryTable'
import PushPanel from './PushPanel'
import { useActivationResults, useEligibleUsers, usePushCampaigns } from './usePush'

// Everyone sees the history. Only admins can send (the Cloud Function checks too).
export default function PushPage() {
  const hqUser = useAuth()
  const isAdmin = hqUser?.role === 'admin'
  const [audience, setAudience] = useState<Exclude<PushAudience, 'user'>>('all')
  // Send only to users of one app language (SMA-75). null: any language.
  const [language, setLanguage] = useState<AppLanguage | null>(null)
  const eligible = useEligibleUsers(audience, language)
  const campaigns = usePushCampaigns()
  const activation = useActivationResults()
  const [openCampaign, setOpenCampaign] = useState<PushCampaign | null>(null)

  return (
    <>
      <PageHeader
        title="Push"
        description="Send push notifications to app users and see who opened them. Times are in IST."
      />

      {isAdmin && (
        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <Card>
              <PushForm
                audience={audience}
                onAudienceChange={setAudience}
                language={language}
                onLanguageChange={setLanguage}
                recipients={eligible.data}
              />
            </Card>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-medium text-gray-900">
              Will get it{eligible.data && ` (${eligible.data.length})`}
            </h2>
            <Card>
              <LoadState
                data={eligible.data}
                error={eligible.isError}
                errorMessage="Couldn't load who gets it"
                emptyMessage="No one in this group has push on yet. Push needs the new app with notifications allowed."
              >
                {(users) => <EligibleUsersTable users={users} />}
              </LoadState>
            </Card>
          </div>
        </div>
      )}

      <h2 className="mt-10 text-sm font-medium text-gray-900">New-user push: got it vs held back</h2>
      <p className="mt-1 mb-3 text-sm text-gray-500">
        New users who haven't added an expense or payment get one automatic push a day after sign-up. 20% are held
        back to compare.
      </p>
      <Card>
        <LoadState
          data={activation.data}
          error={activation.isError}
          errorMessage="Couldn't load the new-user push results"
          emptyMessage="No results yet. They start after the first automatic send at 10:05 AM or 7:05 PM."
        >
          {(results) => <ActivationTestTable results={results} />}
        </LoadState>
      </Card>

      <h2 className="mt-10 mb-3 text-sm font-medium text-gray-900">History</h2>
      <Card>
        <LoadState
          data={campaigns.data}
          error={campaigns.isError}
          errorMessage="Couldn't load the push history"
          emptyMessage="No pushes sent yet."
        >
          {(rows) => (
            <PushHistoryTable campaigns={rows} onOpen={setOpenCampaign} selectedId={openCampaign?.id} />
          )}
        </LoadState>
      </Card>
      {campaigns.data?.length === 50 && <p className="mt-3 text-sm text-gray-500">Showing the latest 50 pushes.</p>}

      {openCampaign && <PushPanel campaign={openCampaign} onClose={() => setOpenCampaign(null)} />}
    </>
  )
}
