import { MapPin, Clock, CheckCircle2, AlertCircle, Cpu } from 'lucide-react'
import { Alert } from '../lib/supabase'
import { cn, getAlertIconName, getSeverityBadgeColor } from '../lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { AlertIcon } from './AlertIcon'

interface AlertsListProps {
  alerts: Alert[]
  onAlertClick?: (alert: Alert) => void
}

export function AlertsList({ alerts, onAlertClick }: AlertsListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case 'in_progress':
        return <Clock className="h-4 w-4 text-blue-600" />
      case 'acknowledged':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-red-600" />
    }
  }

  if (alerts.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle2 className="h-16 w-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-200 mb-2">All Clear!</h3>
        <p className="text-gray-400">No active alerts at the moment.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          onClick={() => onAlertClick?.(alert)}
          className="glass-card glass-card-hover rounded-xl p-4 cursor-pointer group"
        >
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="flex-shrink-0 mt-1 p-2 rounded-lg bg-orange-500/20 group-hover:bg-orange-500/30 group-hover:scale-110 transition-all">
              <AlertIcon type={getAlertIconName(alert.alert_type)} className="h-5 w-5 text-orange-300" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-gray-100 group-hover:text-orange-300 transition-colors">
                  {alert.alert_type.split('_').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' ')}
                </h3>
                <span className={cn(
                  'px-2 py-1 rounded-full text-xs font-semibold uppercase flex-shrink-0',
                  getSeverityBadgeColor(alert.severity)
                )}>
                  {alert.severity}
                </span>
              </div>

              <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                {alert.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="font-mono">
                    {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>
                    {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {getStatusIcon(alert.status)}
                  <span className="capitalize">{alert.status.replace('_', ' ')}</span>
                </div>
              </div>

              {alert.recommendations && (
                <div className="mt-3 p-3 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-lg border border-orange-500/20">
                  <p className="text-xs text-orange-200 flex items-start gap-2">
                    <Cpu className="h-4 w-4 text-orange-300 flex-shrink-0 mt-0.5" />
                    <span><span className="font-semibold text-orange-300">AI Analysis:</span> {alert.recommendations}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
