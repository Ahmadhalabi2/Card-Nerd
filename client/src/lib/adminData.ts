import { adminOrdersApi, adminSubscriptionsApi } from './endpoints'
import type { OrderQuery, OrderSummary, Subscription } from './types'

const PAGE_SIZE = 100 // الحد الأعلى المسموح بالسيرفر
const MAX_PAGES = 50

/** كل ملخصات الطلبات (بصفحات من 100) مع فلتر النوع/الحالة اختياري */
export async function fetchAllOrders(
  query: Pick<OrderQuery, 'order_type' | 'status'> = {},
  signal?: AbortSignal,
): Promise<OrderSummary[]> {
  const all: OrderSummary[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await adminOrdersApi.list({ ...query, page, limit: PAGE_SIZE }, signal)
    all.push(...res.items)
    if (all.length >= res.total || res.items.length === 0) break
  }
  return all
}

/* ───────── تصدير CSV ───────── */

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`

export function ordersToCsv(orders: OrderSummary[]): string {
  const head = ['order_id', 'user_id', 'type', 'status', 'total_amount', 'created_at']
  const rows = orders.map((o) => [o.id, o.user_id ?? '', o.order_type, o.status, o.total_amount, o.created_at])
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
}

/** بيحمّل ملف CSV (BOM لتطلع الأحرف صح بـ Excel) */
export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ───────── العدّادات المعلّقة (للإشعارات بالناف بار) ───────── */

export interface AdminPending {
  orders: number
  subscriptions: number
  /** في صفحات إضافية بالاشتراكات ما انحسبت (العدد أقل من الحقيقي) */
  subscriptionsMore: boolean
}

/** الرد ممكن يجي مصفوفة أو { items, next_cursor, has_more } */
export function subscriptionsPage(data: unknown): { items: Subscription[]; next: string | null } {
  if (Array.isArray(data)) return { items: data as Subscription[], next: null }
  const d = data as { items?: unknown; next_cursor?: string | null; has_more?: boolean } | null
  const items = Array.isArray(d?.items) ? (d!.items as Subscription[]) : []
  return { items, next: d?.has_more !== false && d?.next_cursor ? d.next_cursor : null }
}

let cache: { at: number; promise: Promise<AdminPending> } | null = null
const TTL = 45_000

export function loadAdminPending(force = false): Promise<AdminPending> {
  if (!force && cache && Date.now() - cache.at < TTL) return cache.promise
  const promise = Promise.all([
    adminOrdersApi.list({ status: 'PENDING', page: 1, limit: 1 }).then((r) => r?.total ?? 0).catch(() => 0),
    adminSubscriptionsApi.list({}).then((d) => {
      const { items, next } = subscriptionsPage(d)
      return { count: items.filter((s) => s.status === 'PENDING').length, more: !!next }
    }).catch(() => ({ count: 0, more: false })),
  ]).then(([orders, subs]) => ({ orders, subscriptions: subs.count, subscriptionsMore: subs.more }))
  cache = { at: Date.now(), promise }
  return promise
}
