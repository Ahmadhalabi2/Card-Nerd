import { useState, lazy, Suspense } from 'react'
import { Robot } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import './AssistantButton.css'

const Assistant = lazy(() => import('../Assistant/Assistant'))

export default function AssistantButton() {
  const { t } = usePreferences()
  const [showAssistant, setShowAssistant] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowAssistant(true)}
        className="assistant-fab"
        aria-label={t('فتح المساعد الذكي', 'Open smart assistant')}
        title={t('المساعد الذكي', 'Smart Assistant')}
      >
        <Robot size={28} weight="duotone" />
      </button>

      {showAssistant && (
        <Suspense fallback={null}>
          <Assistant onClose={() => setShowAssistant(false)} />
        </Suspense>
      )}
    </>
  )
}
