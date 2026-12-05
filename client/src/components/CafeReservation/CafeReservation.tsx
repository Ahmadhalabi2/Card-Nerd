import { useState } from 'react'
import { Calendar, Clock, GameController, Check } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import { useToast } from '../../context/ToastContext'
import { cafeReservationsApi } from '../../lib/endpoints'
import { errorMessage } from '../../lib/api'
import type { GameListItem } from '../../lib/types'
import './CafeReservation.css'

interface Props {
  cafeId: number
  games: GameListItem[]
}

export default function CafeReservation({ cafeId, games }: Props) {
  const { t } = usePreferences()
  const { notify } = useToast()
  const [selectedGame, setSelectedGame] = useState<number | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [selectedTime, setSelectedTime] = useState('')
  const [loading, setLoading] = useState(false)
  const [booking, setBooking] = useState(false)
  const [success, setSuccess] = useState(false)

  const loadAvailability = async () => {
    if (!selectedGame || !selectedDate) return
    
    try {
      setLoading(true)
      const data = await cafeReservationsApi.availability(cafeId, selectedGame, { date: selectedDate })
      setAvailableSlots(data?.available_times || [])
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (date: string) => {
    setSelectedDate(date)
    setSelectedTime('')
    setAvailableSlots([])
  }

  const handleBook = async () => {
    if (!selectedGame || !selectedDate || !selectedTime) return

    try {
      setBooking(true)
      await cafeReservationsApi.create(cafeId, selectedGame, {
        date: selectedDate,
        start_time: selectedTime,
      })
      setSuccess(true)
      notify(t('تم الحجز بنجاح!', 'Reservation successful!'))
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setSuccess(false)
        setSelectedGame(null)
        setSelectedDate('')
        setSelectedTime('')
        setAvailableSlots([])
      }, 3000)
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setBooking(false)
    }
  }

  if (success) {
    return (
      <div className="cafe-reservation-success">
        <div className="success-icon">
          <Check size={48} weight="bold" />
        </div>
        <h3>{t('تم الحجز بنجاح!', 'Reservation Confirmed!')}</h3>
        <p>{t('سنراك قريباً في المقهى', 'See you soon at the café')}</p>
      </div>
    )
  }

  return (
    <div className="cafe-reservation">
      <h3>
        <GameController size={24} weight="duotone" />
        {t('احجز لعبة', 'Reserve a Game')}
      </h3>

      {/* اختيار اللعبة */}
      <div className="reservation-step">
        <label>{t('اختر اللعبة', 'Choose Game')}</label>
        <select
          value={selectedGame || ''}
          onChange={(e) => {
            setSelectedGame(Number(e.target.value))
            setSelectedDate('')
            setSelectedTime('')
            setAvailableSlots([])
          }}
        >
          <option value="">{t('-- اختر لعبة --', '-- Select a game --')}</option>
          {games.map((game) => (
            <option key={game.id} value={game.id}>
              {game.name}
            </option>
          ))}
        </select>
      </div>

      {/* اختيار التاريخ */}
      {selectedGame && (
        <div className="reservation-step">
          <label>
            <Calendar size={18} weight="duotone" />
            {t('اختر التاريخ', 'Choose Date')}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
          {selectedDate && (
            <button
              type="button"
              onClick={loadAvailability}
              disabled={loading}
              className="check-availability-btn"
            >
              {loading ? t('جارٍ التحميل...', 'Loading...') : t('تحقق من التوفر', 'Check Availability')}
            </button>
          )}
        </div>
      )}

      {/* اختيار الوقت */}
      {availableSlots.length > 0 && (
        <div className="reservation-step">
          <label>
            <Clock size={18} weight="duotone" />
            {t('اختر الوقت', 'Choose Time')}
          </label>
          <div className="time-slots">
            {availableSlots.map((time) => (
              <button
                key={time}
                type="button"
                onClick={() => setSelectedTime(time)}
                className={`time-slot ${selectedTime === time ? 'selected' : ''}`}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
      )}

      {availableSlots.length === 0 && selectedDate && !loading && (
        <p className="no-slots">{t('لا توجد أوقات متاحة لهذا اليوم', 'No available times for this date')}</p>
      )}

      {/* زر الحجز */}
      {selectedTime && (
        <button
          type="button"
          onClick={handleBook}
          disabled={booking}
          className="reserve-btn"
        >
          {booking ? t('جارٍ الحجز...', 'Booking...') : t('تأكيد الحجز', 'Confirm Reservation')}
        </button>
      )}
    </div>
  )
}
