/**
 * Admin home: KPI stat cards, revenue line chart, weekly orders bar chart, recent orders table.
 *
 * Data: `fetchDashboard()` → `DashboardPayload` from `/mock/dashboard.json`.
 * Icons on stat cards are chosen via `iconMap` using string keys from JSON (`revenue`, `orders`, …).
 * Charts use Recharts (`ResponsiveContainer` + `LineChart` / `BarChart`).
 */
import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import { fetchDashboard } from '@/api/mock'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { formatInr } from '@/lib/formatCurrency'
import type { DashboardPayload } from '@/types/api'

/** Maps mock JSON `icon` string → Lucide component for stat cards */
const iconMap = {
  revenue: DollarSign,
  orders: ShoppingBag,
  users: Users,
  growth: TrendingUp,
} as const

export function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null)

  useEffect(() => {
    fetchDashboard().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading dashboard…
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-500">
          Welcome back! Here&apos;s what&apos;s happening today.
        </p>
      </div>

      {/* Row 1: KPI tiles — change % is colored green/red */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((s, i) => {
          const Icon =
            iconMap[s.icon as keyof typeof iconMap] ?? DollarSign
          const accent = ['bg-green-100 text-green-600', 'bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-orange-100 text-orange-600'][i % 4]
          const positive = s.change >= 0
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-xl p-2.5 ${accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={`flex items-center gap-0.5 text-sm font-medium ${positive ? 'text-green-600' : 'text-red-600'}`}
                >
                  {positive ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {positive ? '+' : ''}
                  {s.change}%
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* Row 2: charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Revenue Overview</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" domain={[0, 900000]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Weekly Orders</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.ordersByWeekday}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: lightweight recent orders preview */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.recentOrders.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/80">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    #{row.id}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{row.customer}</td>
                  <td className="px-6 py-4 text-gray-600">{row.items}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {formatInr(row.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <OrderStatusBadge status={row.status} />
                  </td>
                  <td className="px-6 py-4 text-gray-500">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
