import { useState, type FormEvent } from 'react'
import { Crosshair, FloppyDisk } from '@phosphor-icons/react'
import { FormError } from '../../components/ui/ui'
import type { Address, AddressInput } from '../../lib/types'
import { usePreferences } from '../../context/PreferencesContext'

// مركز دمشق كقيمة افتراضية — الموقع حقل إجباري بالباك إند
const DEFAULT_LOCATION = { latitude: 33.5138, longitude: 36.2765 }

interface Props {
  initial?: Address
  submitLabel: string
  onSubmit: (input: AddressInput) => Promise<void>
  onCancel?: () => void
}

export default function AddressForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const { t } = usePreferences()
  const [address, setAddress] = useState(initial?.address ?? '')
  const [city, setCity] = useState(initial?.city ?? t('دمشق', 'Damascus'))
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [lat, setLat] = useState(String(initial?.location.latitude ?? DEFAULT_LOCATION.latitude))
  const [lng, setLng] = useState(String(initial?.location.longitude ?? DEFAULT_LOCATION.longitude))
  const [error, setError] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)
  const [saving, setSaving] = useState(false)

  function locate() {
    if (!navigator.geolocation) {
      setError(t('المتصفح ما بيدعم تحديد الموقع.', "Your browser doesn't support location services."))
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6))
        setLng(pos.coords.longitude.toFixed(6))
        setLocating(false)
      },
      () => {
        setError(t('ما قدرنا نحدد موقعك، دخّل الإحداثيات يدوياً.', "We couldn't find your location — enter the coordinates manually."))
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const latitude = Number(lat)
    const longitude = Number(lng)
    if (!address.trim() || !city.trim()) return setError(t('العنوان والمدينة مطلوبين.', 'Address and city are required.'))
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return setError(t('خط العرض لازم يكون بين -90 و 90.', 'Latitude must be between -90 and 90.'))
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return setError(t('خط الطول لازم يكون بين -180 و 180.', 'Longitude must be between -180 and 180.'))

    setSaving(true)
    try {
      await onSubmit({
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim() || null,
        location: { latitude, longitude },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('تعذّر حفظ العنوان.', "Couldn't save the address."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="ui-form" onSubmit={handleSubmit} noValidate>
      <div className="ui-form-row">
        <label className="ui-field">
          <span>{t('المدينة', 'City')}</span>
          <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={100} />
        </label>
        <label className="ui-field">
          <span>{t('العنوان التفصيلي', 'Street address')}</span>
          <input value={address} onChange={(e) => setAddress(e.target.value)} maxLength={1000} placeholder={t('المزة، بناء 12، طابق 3', 'Mazzeh, Building 12, Floor 3')} />
        </label>
      </div>
      <label className="ui-field">
        <span>{t('ملاحظات للتوصيل (اختياري)', 'Delivery notes (optional)')}</span>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} placeholder={t('اتصل قبل الوصول', 'Call before arriving')} />
      </label>
      <div className="ui-form-row">
        <label className="ui-field">
          <span>{t('خط العرض', 'Latitude')}</span>
          <input dir="ltr" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} />
        </label>
        <label className="ui-field">
          <span>{t('خط الطول', 'Longitude')}</span>
          <input dir="ltr" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} />
        </label>
      </div>

      <FormError message={error} />

      <div className="ui-page-actions">
        <button type="submit" className="ui-btn ui-btn--sm" disabled={saving}>
          <FloppyDisk size={14} /> {saving ? t('جارٍ الحفظ...', 'Saving...') : submitLabel}
        </button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={locate} disabled={locating}>
          <Crosshair size={14} /> {locating ? t('جارٍ التحديد...', 'Locating...') : t('استخدم موقعي', 'Use my location')}
        </button>
        {onCancel && (
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={onCancel}>
            {t('إلغاء', 'Cancel')}
          </button>
        )}
      </div>
    </form>
  )
}

export const formatAddress = (a: Pick<Address, 'city' | 'address' | 'notes'>) =>
  [a.city, a.address].filter(Boolean).join(' - ') + (a.notes ? ` (${a.notes})` : '')
