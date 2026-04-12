import { useState } from 'react'
import { Bell, Monitor } from 'lucide-react'

/**
 * Back-office preferences (client-side only until a settings API exists).
 * Structured so real persistence can replace local state later.
 */
export function AdminSettingsPage() {
  const [emailDigest, setEmailDigest] = useState(true)
  const [orderAlerts, setOrderAlerts] = useState(true)
  const [compactTables, setCompactTables] = useState(false)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-gray-500">
          Admin preferences. These are stored in this session only; connect to an API when available.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-gray-900">
          <Bell className="h-5 w-5 text-brand" aria-hidden />
          <h2 className="text-lg font-semibold">Notifications</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Choose what you want to be notified about in the admin panel.
        </p>
        <ul className="mt-6 space-y-4">
          <li className="flex items-center justify-between gap-4">
            <label htmlFor="set-digest" className="text-sm text-gray-700">
              Daily email digest
            </label>
            <input
              id="set-digest"
              type="checkbox"
              checked={emailDigest}
              onChange={(e) => setEmailDigest(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
            />
          </li>
          <li className="flex items-center justify-between gap-4">
            <label htmlFor="set-orders" className="text-sm text-gray-700">
              New order alerts
            </label>
            <input
              id="set-orders"
              type="checkbox"
              checked={orderAlerts}
              onChange={(e) => setOrderAlerts(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
            />
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-gray-900">
          <Monitor className="h-5 w-5 text-brand" aria-hidden />
          <h2 className="text-lg font-semibold">Display</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500">Adjust how tables and lists are shown.</p>
        <div className="mt-6 flex items-center justify-between gap-4">
          <label htmlFor="set-compact" className="text-sm text-gray-700">
            Compact table rows
          </label>
          <input
            id="set-compact"
            type="checkbox"
            checked={compactTables}
            onChange={(e) => setCompactTables(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
          />
        </div>
      </section>
    </div>
  )
}
