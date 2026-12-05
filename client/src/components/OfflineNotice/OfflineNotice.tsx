import { useEffect, useState } from 'react'
import { WifiHigh, WifiSlash } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import './OfflineNotice.css'

type Status = 'online' | 'offline' | 'back'

/** رسالة لطيفة لما ينقطع الإنترنت، ورسالة قصيرة لما يرجع */
export default function OfflineNotice() {
  const { t } = usePreferences()
  const [status, setStatus] = useState<Status>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'online',
  )

  useEffect(() => {
    let timer = 0
    const goOffline = () => {
      window.clearTimeout(timer)
      setStatus('offline')
    }
    const goOnline = () => {
      setStatus('back')
      timer = window.setTimeout(() => setStatus('online'), 3000)
    }
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
      window.clearTimeout(timer)
    }
  }, [])

  if (status === 'online') return null

  const offline = status === 'offline'
  return (
    <div className={`offline-notice ${offline ? 'is-offline' : 'is-back'}`} role="status" aria-live="polite">
      {offline ? <WifiSlash size={20} weight="bold" aria-hidden="true" /> : <WifiHigh size={20} weight="bold" aria-hidden="true" />}
      <span>
        {offline
          ? t('النت قطع! لا تخاف، النرد ما راح لمطرح… ارجع جرّب بعد شوي 🎲', 'You’re offline! Don’t worry, the dice aren’t going anywhere… try again in a moment 🎲')
          : t('رجع النت! كمّل لعبتك 🎉', 'Back online! Let the games continue 🎉')}
      </span>
    </div>
  )
}
