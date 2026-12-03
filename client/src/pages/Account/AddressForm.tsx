import { useState, type FormEvent } from 'react'
import { FloppyDisk } from '@phosphor-icons/react'
import { FormError } from '../../components/ui/ui'
import type { Address, AddressInput } from '../../lib/types'
import { usePreferences } from '../../context/PreferencesContext'

// مركز دمشق — الباك إند يلزم location لكن ما منعرضه للمستخدم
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
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!address.trim() || !city.trim())
      return setError(t('العنوان والمدينة مطلوبين.', 'Address and city are required.'))

    setSaving(true)
    try {
      await onSubmit({
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim() || null,
        location: initial?.location ?? DEFAULT_LOCATION,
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
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={100}
          />
        </label>
        <label className="ui-field">
          <span>{t('العنوان التفصيلي', 'Street address')}</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={1000}
            placeholder={t('المزة، بناء 12، طابق 3', 'Mazzeh, Building 12, Floor 3')}
          />
        </label>
      </div>

      <label className="ui-field">
        <span>{t('ملاحظات للتوصيل (اختياري)', 'Delivery notes (optional)')}</span>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={1000}
          placeholder={t('اتصل قبل الوصول', 'Call before arriving')}
        />
      </label>

      <FormError message={error} />

      <div className="ui-page-actions">
        <button type="submit" className="ui-btn ui-btn--sm" disabled={saving}>
          <FloppyDisk size={14} /> {saving ? t('جارٍ الحفظ...', 'Saving...') : submitLabel}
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
