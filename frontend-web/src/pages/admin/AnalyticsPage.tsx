/**
 * Analytics: KPI row, dual-axis line chart (sales vs orders), pie by category, top products table.
 *
 * Data: `fetchAnalytics()` → `/mock/analytics.json`.
 * `ComposedChart`: left axis = order counts, right axis = sales (INR). Keep mock ranges aligned.
 */
import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  DollarSign,
  Inbox,
  TrendingUp,
  Users,
} from 'lucide-react'
import { fetchAnalytics } from '@/api/mock'
import { formatInr } from '@/lib/formatCurrency'
import type { AnalyticsPayload } from '@/types/api'

const statIcons = {
  dollar: DollarSign,
  inbox: Inbox,
  users: Users,
  trend: TrendingUp,
} as const

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null)

  useEffect(() => {
    fetchAnalytics().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading analytics…
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="mt-1 text-gray-500">
          Detailed insights and performance metrics
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((s, i) => {
          const Icon = statIcons[s.icon as keyof typeof statIcons] ?? DollarSign
          const accent = [
            'bg-green-100 text-green-600',
            'bg-blue-100 text-blue-600',
            'bg-purple-100 text-purple-600',
            'bg-orange-100 text-orange-600',
          ][i % 4]
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className={`mb-3 inline-flex rounded-xl p-2.5 ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 font-semibold text-gray-900">
            Sales &amp; Orders Trend
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 12 }}
                  stroke="#3b82f6"
                  tickFormatter={(v) => String(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12 }}
                  stroke="#22c55e"
                  tickFormatter={(v) =>
                    v >= 100000
                      ? `₹${(v / 100000).toFixed(1)}L`
                      : formatInr(v)
                  }
                />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="orders"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Orders"
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="sales"
                  stroke="#22c55e"
                  strokeWidth={2}
                  name="Sales (₹)"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Sales by Category</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categoryPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {data.categoryPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="font-semibold text-gray-900">Top Performing Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Units Sold</th>
                <th className="px-6 py-3">Revenue</th>
                <th className="px-6 py-3">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.topProducts.map((p) => (
                <tr key={p.name} className="hover:bg-gray-50/80">
                  <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                  <td className="px-6 py-4 text-gray-700">
                    {p.units.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {formatInr(p.revenue)}
                  </td>
                  <td className="px-6 py-4 font-medium text-green-600">
                    +{p.trend}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
