import { useEffect, useState } from 'react'
import { X, MapPin, AlertCircle, Cpu } from 'lucide-react'
import { Alert } from '../lib/supabase'
import { cn, getAlertIconName, getSeverityBadgeColor } from '../lib/utils'
import { format } from 'date-fns'
import { AlertIcon } from './AlertIcon'

interface AlertNotificationProps {
  alert: Alert
  onClose: () => void
}

export function AlertNotification({ alert, onClose }: AlertNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger animation
    setTimeout(() => setIsVisible(true), 10)
    
    // Auto close after 10 seconds
    const timer = setTimeout(() => {
      handleClose()
    }, 10000)

    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300)
  }

  return (
    <div
      className={cn(
        'fixed top-4 right-4 z-50 max-w-md w-full glass-card rounded-2xl shadow-2xl border-2 border-orange-500/30 overflow-hidden transition-all duration-300 backdrop-blur-xl',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      )}
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-yellow-500/20" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-orange-500/20 animate-pulse-ring">
              <AlertIcon type={getAlertIconName(alert.alert_type)} className="h-6 w-6 text-orange-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg flex items-center gap-2 text-gray-100">
                <AlertCircle className="h-5 w-5 text-orange-400" />
                New Alert Detected
              </h3>
              <p className="text-sm text-gray-400">
                {format(new Date(alert.created_at), 'PPpp')}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-orange-500/20 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-300" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-200">
              {alert.alert_type.split('_').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
              ).join(' ')}
            </span>
            <span className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold uppercase',
              getSeverityBadgeColor(alert.severity)
            )}>
              {alert.severity}
            </span>
          </div>

          <p className="text-gray-300 text-sm">
            {alert.description}
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <MapPin className="h-4 w-4" />
            <span className="font-mono">
              {alert.latitude.toFixed(6)}, {alert.longitude.toFixed(6)}
            </span>
          </div>

          {alert.recommendations && (
            <div className="mt-3 p-3 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 rounded-lg border border-orange-500/30">
              <p className="text-sm text-orange-100 flex items-start gap-2">
                <Cpu className="h-4 w-4 text-orange-300 flex-shrink-0 mt-0.5" />
                <span><span className="font-semibold text-orange-300">AI Analysis:</span> {alert.recommendations}</span>
              </p>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button 
              onClick={handleClose}
              className="flex-1 py-2 px-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all font-medium text-sm shadow-lg"
            >
              View Details
            </button>
            <button 
              onClick={handleClose}
              className="py-2 px-4 glass-card text-gray-300 rounded-lg hover:bg-orange-500/20 transition-colors font-medium text-sm"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
