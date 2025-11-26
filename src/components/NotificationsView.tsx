import { Bell, Check, X } from 'lucide-react'
import { Alert } from '../lib/supabase'
import { AlertsList } from './AlertsList'
import { cn, getSeverityBadgeColor } from '../lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface NotificationsViewProps {
  alerts: Alert[]
  newAlerts: Alert[]
  onDismissAlert: (alertId: string) => void
}

export function NotificationsView({ alerts, newAlerts, onDismissAlert }: NotificationsViewProps) {
  const recentAlerts = alerts.slice(0, 20)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Bell className="h-6 w-6 text-purple-400" />
        <h2 className="text-2xl font-bold text-gray-100">Notifications Center</h2>
      </div>

      {/* New Alerts Section */}
      {newAlerts.length > 0 && (
        <div className="glass-card rounded-xl p-4 border-2 border-pink-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-pink-300 flex items-center gap-2">
              <Bell className="h-5 w-5 animate-pulse" />
              New Alerts ({newAlerts.length})
            </h3>
          </div>
          <div className="space-y-2">
            {newAlerts.map((alert) => (
              <div key={alert.id} className="glass-card rounded-lg p-3 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-200 text-sm">
                      {alert.alert_type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </span>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', getSeverityBadgeColor(alert.severity))}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onDismissAlert(alert.id)}
                    className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                    title="Acknowledge"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDismissAlert(alert.id)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    title="Dismiss"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Notifications */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-bold text-gray-100 mb-4">Recent Notifications</h3>
        <AlertsList alerts={recentAlerts} />
      </div>
    </div>
  )
}
