// طبقة الاتصال بالباك إند.
// - كل الاستجابات الناجحة مغلّفة: { success, statusCode, message, data }.
// - الجلسة عبر كوكي HttpOnly، لذلك credentials: 'include'.
// - السيرفر بيرفض أي طلب غير GET بدون الهيدر X-CSRF-Protection: 1.

import { tr } from './i18n'

const BASE_URL = (import.meta.env.VITE_API_URL ?? '/api/v1').replace(/\/$/, '')

export interface FieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly details: FieldError[]

  constructor(status: number, message: string, code?: string, details: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

// ترجمة رسائل الباك إند (إنكليزي) لرسائل مفهومة للمستخدم.
// tr() بيُستدعى وقت بناء الخطأ، فالرسالة بتطلع بلغة الواجهة الحالية.
const MESSAGE_MAP = (): [RegExp, string][] => [
  [/^Invalid email or password$/i, tr('الإيميل أو كلمة السر غلط.', 'Wrong email or password.')],
  [/^Email verification required$/i, tr('لازم تأكّد إيميلك قبل تسجيل الدخول.', 'Please verify your email before logging in.')],
  [/^Account is not active$/i, tr('الحساب غير مفعّل حالياً.', "This account isn't active right now.")],
  [/^Email is already registered$/i, tr('هالإيميل مسجّل من قبل.', 'This email is already registered.')],
  [/^Invalid or expired verification code$/i, tr('كود التأكيد غلط أو انتهت صلاحيته.', 'The verification code is wrong or has expired.')],
  [/^Customer role is not configured$/i, tr('إعدادات الأدوار ناقصة بالسيرفر (شغّل roles seeder).', "Roles aren't set up on the server (run the roles seeder).")],
  [/^Insufficient stock for game \d+$/i, tr('الكمية المطلوبة من إحدى الألعاب مو متوفرة حالياً.', "One of the games isn't available in the requested quantity right now.")],
  [/^Game \d+ is inactive$/i, tr('إحدى الألعاب بالطلب غير متاحة حالياً.', "One of the games in your order isn't available right now.")],
  [/^Game not found$/i, tr('اللعبة غير موجودة.', 'Game not found.')],
  [/^Complete a rental of game \d+ before purchasing it$/i, tr('لازم تستأجر اللعبة وترجّعها قبل ما تقدر تشتريها.', 'You need to rent and return this game before you can buy it.')],
  [/^Coupon not found$/i, tr('الكوبون غير موجود.', 'Coupon not found.')],
  [/^Coupon already used$/i, tr('الكوبون مستخدم من قبل.', 'This coupon has already been used.')],
  [/^Coupon is not valid for this order$/i, tr('الكوبون غير صالح لهالطلب.', "This coupon isn't valid for this order.")],
  [/^Minimum coupon order amount not met$/i, tr('قيمة الطلب أقل من الحد الأدنى للكوبون.', "Your order is below the coupon's minimum amount.")],
  [/^Coupon usage limit reached$/i, tr('الكوبون وصل لحد الاستخدام.', 'This coupon has reached its usage limit.')],
  [/^Coupons are allowed only for rentals$/i, tr('الكوبونات للإيجار فقط.', 'Coupons only apply to rentals.')],
  [/^Provide 1 to 7 items$/i, tr('الطلب الواحد لازم يحتوي من 1 لـ 7 ألعاب.', 'An order must contain 1 to 7 games.')],
  [/^Customer access required$/i, tr('هالميزة متاحة لحسابات الزبائن فقط.', 'This feature is only available to customer accounts.')],
  [/^Admin access required$/i, tr('هالصفحة للمسؤولين فقط.', 'This page is for admins only.')],
  [/^Order not found$/i, tr('الطلب غير موجود.', 'Order not found.')],
  [/^Address not found$/i, tr('العنوان غير موجود.', 'Address not found.')],
  [/^Cannot reverse a delivered or completed item$/i, tr('ما فيك ترجّع حالة عنصر تم تسليمه أو إكماله.', "You can't roll back an item that's been delivered or completed.")],
  [/^Rental must be returned before completion$/i, tr('لازم تتسجّل إعادة اللعبة قبل إكمال الإيجار.', "The game's return must be logged before completing the rental.")],
  [/^A complete return inspection is required$/i, tr('لازم فحص إرجاع كامل قبل إكمال الإيجار.', 'A full return inspection is required before completing the rental.')],
  [/^Inventory no longer covers reservations$/i, tr('المخزون ما عاد يكفي الحجوزات.', 'Inventory no longer covers the reservations.')],
  [/^CSRF validation failed$/i, tr('تم رفض الطلب لأسباب أمنية (CSRF).', 'Request rejected for security reasons (CSRF).')],
  [/^ThrottlerException/i, tr('طلبات كتير ورا بعض، استنى دقيقة وجرّب.', 'Too many requests. Wait a minute and try again.')],
]

const STATUS_FALLBACK = (): Record<number, string> => ({
  0: tr('تعذّر الاتصال بالسيرفر. تأكد إنو الباك إند شغّال.', "Couldn't reach the server. Make sure the backend is running."),
  400: tr('البيانات المدخلة غير صحيحة.', 'Some of the details you entered are invalid.'),
  401: tr('لازم تسجّل دخول أولاً.', 'Please log in first.'),
  403: tr('ما عندك صلاحية لهالعملية.', "You don't have permission to do that."),
  404: tr('العنصر المطلوب غير موجود.', "The requested item wasn't found."),
  409: tr('تعارض مع بيانات موجودة.', 'This conflicts with existing data.'),
  429: tr('طلبات كتير ورا بعض، استنى دقيقة وجرّب.', 'Too many requests. Wait a minute and try again.'),
})

export function translateMessage(message: string): string {
  for (const [pattern, text] of MESSAGE_MAP()) if (pattern.test(message.trim())) return text
  return message
}

function toApiError(status: number, body: unknown): ApiError {
  const b = (body ?? {}) as Record<string, unknown>
  // صيغة HttpErrorFilter: { error: { code, message, details } }
  const nested = (typeof b.error === 'object' && b.error !== null ? b.error : null) as
    | { code?: string; message?: string | string[]; details?: FieldError[] }
    | null
  const raw = nested?.message ?? (b.message as string | string[] | undefined)
  const details = nested?.details ?? []
  const code = nested?.code ?? (typeof b.error === 'string' ? b.error : undefined)

  let message: string
  if (Array.isArray(raw)) message = raw.map(translateMessage).join(' — ')
  else if (typeof raw === 'string' && raw) message = translateMessage(raw)
  else message = STATUS_FALLBACK()[status] ?? tr('صار خطأ غير متوقع، جرّب مرة ثانية.', 'Something unexpected went wrong. Please try again.')

  if (status >= 500 && message === raw) message = tr('صار خطأ بالسيرفر، جرّب بعد شوي.', 'Something went wrong on the server. Try again in a bit.')
  return new ApiError(status, message, code, details)
}

interface Envelope<T> {
  success: boolean
  statusCode: number
  message: string
  data: T | null
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

async function request<T>(method: Method, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-CSRF-Protection'] = '1'

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ApiError(0, STATUS_FALLBACK()[0])
  }

  const text = await res.text()
  let json: unknown = null
  if (text) {
    try {
      json = JSON.parse(text)
    } catch {
      json = null
    }
  }

  if (!res.ok) throw toApiError(res.status, json)
  return ((json as Envelope<T> | null)?.data ?? null) as T
}

export function qs(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const s = search.toString()
  return s ? `?${s}` : ''
}

export const http = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>('GET', path, undefined, signal),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message
  if (err instanceof Error && err.message) return err.message
  return tr('صار خطأ غير متوقع.', 'Something unexpected went wrong.')
}
