import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { Slide, ToastContainer, toast, type ToastContentProps } from 'react-toastify'
import { CheckCircle, Info, Trash, WarningCircle } from '@phosphor-icons/react'
import { usePreferences } from './PreferencesContext'
import './toast.css'

/**
 * إشعارات الموقع (react-toastify) بنفس واجهة notify القديمة:
 *   notify('انضافت للسلة')                      → نجاح
 *   notify('صار خطأ', 'error')                 → خطأ
 *   notify('انشالت', 'removed', { action })    → إزالة مع زر "تراجع"
 */
export type ToastKind = 'success' | 'error' | 'info' | 'removed'

export interface ToastOptions {
  /** زر داخل الإشعار (مثلاً تراجع) */
  action?: { label: string; onClick: () => void }
  /** مدة الإشعار بالملّي ثانية */
  duration?: number
}

interface ToastValue {
  notify: (text: string, kind?: ToastKind, options?: ToastOptions) => void
}

const ICONS = {
  success: <CheckCircle size={20} />,
  error: <WarningCircle size={20} />,
  info: <Info size={20} />,
  removed: <Trash size={18} />,
}

function ToastBody({ closeToast, data }: ToastContentProps<{ text: string; action?: ToastOptions['action'] }>) {
  return (
    <div className="kt-body">
      <span className="kt-text">{data.text}</span>
      {data.action && (
        <button
          type="button"
          className="kt-action"
          onClick={() => {
            data.action!.onClick()
            closeToast()
          }}
        >
          {data.action.label}
        </button>
      )}
    </div>
  )
}

const ToastContext = createContext<ToastValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const { language } = usePreferences()
  const notify = useCallback((text: string, kind: ToastKind = 'success', options: ToastOptions = {}) => {
    const type = kind === 'removed' ? 'default' : kind
    toast(ToastBody, {
      data: { text, action: options.action },
      type,
      icon: ICONS[kind],
      className: `kt-toast kt-toast--${kind}`,
      autoClose: options.duration ?? (options.action ? 6000 : kind === 'error' ? 5000 : 3500),
    })
  }, [])

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer
        position="bottom-right"
        rtl={language === 'ar'}
        limit={4}
        newestOnTop
        closeOnClick={false}
        pauseOnHover
        pauseOnFocusLoss
        draggable
        draggablePercent={40}
        transition={Slide}
        theme="colored"
        closeButton
      />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const value = useContext(ToastContext)
  if (!value) throw new Error('useToast must be used inside ToastProvider')
  return value
}
