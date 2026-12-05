import { useState, useRef, useEffect } from 'react'
import { X, PaperPlaneRight, Robot, User } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import { useToast } from '../../context/ToastContext'
import { assistantApi } from '../../lib/endpoints'
import { errorMessage } from '../../lib/api'
import './Assistant.css'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface Props {
  onClose: () => void
}

export default function Assistant({ onClose }: Props) {
  const { t } = usePreferences()
  const { notify } = useToast()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: t('مرحباً! أنا مساعدك الذكي. كيف بقدر ساعدك اليوم؟', 'Hello! I am your smart assistant. How can I help you today?'),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasPreparedOrder, setHasPreparedOrder] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await assistantApi.chat(input)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message || t('عذراً، لم أفهم طلبك', 'Sorry, I did not understand your request'),
      }
      setMessages((prev) => [...prev, assistantMessage])
      
      // Check if assistant prepared an order
      if (response.has_prepared_order) {
        setHasPreparedOrder(true)
      }
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async () => {
    try {
      await assistantApi.confirm()
      notify(t('تم تأكيد الطلب!', 'Order confirmed!'))
      onClose()
      // Redirect to cart or orders page
      window.location.href = '/cart'
    } catch (err) {
      notify(errorMessage(err), 'error')
    }
  }

  const handleCancel = async () => {
    try {
      await assistantApi.cancel()
      setHasPreparedOrder(false)
      notify(t('تم إلغاء الطلب', 'Order cancelled'))
    } catch (err) {
      notify(errorMessage(err), 'error')
    }
  }

  return (
    <div className="assistant-overlay" onClick={onClose}>
      <div className="assistant-window" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="assistant-header">
          <div className="assistant-title">
            <Robot size={24} weight="duotone" />
            <span>{t('المساعد الذكي', 'Smart Assistant')}</span>
          </div>
          <button onClick={onClose} className="assistant-close" aria-label={t('إغلاق', 'Close')}>
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="assistant-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`assistant-message assistant-message--${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? <User size={20} weight="duotone" /> : <Robot size={20} weight="duotone" />}
              </div>
              <div className="message-content">{msg.content}</div>
            </div>
          ))}
          {loading && (
            <div className="assistant-message assistant-message--assistant">
              <div className="message-avatar">
                <Robot size={20} weight="duotone" />
              </div>
              <div className="message-typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Order Actions */}
        {hasPreparedOrder && (
          <div className="assistant-actions">
            <button onClick={handleConfirm} className="action-btn action-btn--confirm">
              {t('تأكيد الطلب', 'Confirm Order')}
            </button>
            <button onClick={handleCancel} className="action-btn action-btn--cancel">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        )}

        {/* Input */}
        <div className="assistant-input">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={t('اكتب رسالتك...', 'Type your message...')}
            disabled={loading}
          />
          <button onClick={sendMessage} disabled={loading || !input.trim()} aria-label={t('إرسال', 'Send')}>
            <PaperPlaneRight size={20} weight="fill" />
          </button>
        </div>
      </div>
    </div>
  )
}
