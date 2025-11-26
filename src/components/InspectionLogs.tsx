import { useEffect, useState } from 'react'
import { supabase, InspectionLog } from '../lib/supabase'
import { 
  Thermometer, 
  MapPin, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Camera,
  Gauge
} from 'lucide-react'

interface InspectionLogsProps {
  refreshTrigger?: number
}

export function InspectionLogs({ refreshTrigger }: InspectionLogsProps) {
  const [logs, setLogs] = useState<InspectionLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLogs()
  }, [refreshTrigger])

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('inspection_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      
      console.log('Fetched inspection logs from Supabase:', data?.length || 0, 'logs')
      console.log('Sample inspection log data:', data?.[0])
      setLogs(data || [])
    } catch (error) {
      console.error('Error fetching inspection logs:', error)
      setLogs([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const getRiskLevelColor = (level: string | null) => {
    switch (level) {
      case 'low': return 'text-green-400 bg-green-500/20'
      case 'medium': return 'text-yellow-400 bg-yellow-500/20'
      case 'high': return 'text-orange-400 bg-orange-500/20'
      case 'critical': return 'text-red-400 bg-red-500/20'
      default: return 'text-gray-400 bg-gray-500/20'
    }
  }

  const getRiskLevelIcon = (level: string | null) => {
    switch (level) {
      case 'low': return <CheckCircle className="h-4 w-4" />
      case 'medium': return <AlertTriangle className="h-4 w-4" />
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'critical': return <XCircle className="h-4 w-4" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-400"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-card rounded-xl p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-orange-400" />
            Inspection Logs
          </h2>
          <div className="px-3 py-1 glass-card rounded-lg text-xs">
            <span className="text-gray-300">{logs.length} recent logs</span>
          </div>
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
          {logs.length === 0 ? (
            <div className="text-center py-8">
              <Thermometer className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No inspection logs available</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id.toString()} className="glass-card rounded-lg p-4 hover:bg-orange-500/10 transition-all">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getRiskLevelIcon(log.risk_level)}
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskLevelColor(log.risk_level)}`}>
                      {log.risk_level?.toUpperCase() || 'UNKNOWN'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Camera className="h-3 w-3" />
                    <span>{log.camera_source || 'Unknown'}</span>
                  </div>
                </div>

                {/* Analysis Data */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span className="text-sm text-gray-300">
                      Intact: <span className="font-bold text-green-400">{log.intact_lines_count}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-400" />
                    <span className="text-sm text-gray-300">
                      Broken: <span className="font-bold text-red-400">{log.broken_lines_count}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-400" />
                    <span className="text-sm text-gray-300">
                      Upright: <span className="font-bold text-blue-400">{log.upright_poles_count}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-400" />
                    <span className="text-sm text-gray-300">
                      Fallen: <span className="font-bold text-orange-400">{log.fallen_poles_count}</span>
                    </span>
                  </div>
                </div>

                {/* GPS and Thermal Data */}
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-3">
                    {log.latitude && log.longitude && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span>{log.latitude}, {log.longitude}</span>
                      </div>
                    )}
                    {log.max_temp && (
                      <div className="flex items-center gap-1">
                        <Gauge className="h-3 w-3" />
                        <span>Max: {log.max_temp}°C</span>
                      </div>
                    )}
                  </div>
                  <span>{new Date(log.created_at).toLocaleString()}</span>
                </div>

                {/* Zone Temperatures */}
                {(log.zone_a_temp || log.zone_b_temp || log.zone_c_temp) && (
                  <div className="mt-2 pt-2 border-t border-orange-500/20">
                    <div className="flex items-center gap-4 text-xs">
                      {log.zone_a_temp && (
                        <span className="text-orange-300">Zone A: {log.zone_a_temp}°C</span>
                      )}
                      {log.zone_b_temp && (
                        <span className="text-yellow-300">Zone B: {log.zone_b_temp}°C</span>
                      )}
                      {log.zone_c_temp && (
                        <span className="text-red-300">Zone C: {log.zone_c_temp}°C</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
