import { useEffect, useState } from 'react'
import { supabase, InspectionLog } from '../lib/supabase'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'
import { TrendingUp, Thermometer, AlertTriangle, Activity } from 'lucide-react'

interface InspectionAnalyticsProps {
  refreshTrigger?: number
}

export function InspectionAnalytics({ refreshTrigger }: InspectionAnalyticsProps) {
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
        .limit(100)

      if (error) throw error
      
      console.log('Fetched inspection analytics from Supabase:', data?.length || 0, 'logs')
      console.log('Sample analytics data:', data?.[0])
      setLogs(data || [])
    } catch (error) {
      console.error('Error fetching inspection logs:', error)
      setLogs([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Process data for charts
  const processRiskData = () => {
    const riskCounts = logs.reduce((acc, log) => {
      const level = log.risk_level || 'unknown'
      acc[level] = (acc[level] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return Object.entries(riskCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: name === 'critical' ? '#ef4444' : 
             name === 'high' ? '#f97316' : 
             name === 'medium' ? '#fbbf24' : 
             name === 'low' ? '#10b981' : '#6b7280'
    }))
  }

  const processTemperatureData = () => {
    return logs
      .filter(log => log.max_temp)
      .slice(0, 20)
      .reverse()
      .map((log, index) => ({
        name: new Date(log.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        max: log.max_temp,
        avg: log.avg_temp,
        zoneA: log.zone_a_temp,
        zoneB: log.zone_b_temp,
        zoneC: log.zone_c_temp,
      }))
  }

  const processDamageData = () => {
    return logs
      .slice(0, 10)
      .reverse()
      .map((log, index) => ({
        name: new Date(log.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        intact: log.intact_lines_count,
        broken: log.broken_lines_count,
        upright: log.upright_poles_count,
        fallen: log.fallen_poles_count,
      }))
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-400"></div>
          </div>
        </div>
      </div>
    )
  }

  const riskData = processRiskData()
  const tempData = processTemperatureData()
  const damageData = processDamageData()

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500">
              <Thermometer className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Total Inspections</p>
              <p className="text-xl font-bold text-white">{logs.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Critical Risks</p>
              <p className="text-xl font-bold text-white">
                {logs.filter(l => l.risk_level === 'critical').length}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-500">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Avg Temperature</p>
              <p className="text-xl font-bold text-white">
                {logs.length > 0 
                  ? (logs.reduce((sum, l) => sum + (l.avg_temp || 0), 0) / logs.length).toFixed(1)
                  : '0'}°C
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Total Damage</p>
              <p className="text-xl font-bold text-white">
                {logs.reduce((sum, l) => sum + l.broken_lines_count + l.fallen_poles_count, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Level Distribution */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5" />
          <div className="relative z-10">
            <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-400" />
              Risk Level Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 39, 54, 0.9)', 
                    border: '1px solid rgba(255, 107, 77, 0.3)',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {riskData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs text-gray-300">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Temperature Trends */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5" />
          <div className="relative z-10">
            <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-orange-400" />
              Temperature Trends
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={tempData}>
                <defs>
                  <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 107, 77, 0.1)" />
                <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '10px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 39, 54, 0.9)', 
                    border: '1px solid rgba(255, 107, 77, 0.3)',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Line type="monotone" dataKey="max" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="avg" stroke="#fbbf24" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Damage Analysis */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden lg:col-span-2">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5" />
          <div className="relative z-10">
            <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-400" />
              Damage Analysis Over Time
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={damageData}>
                <defs>
                  <linearGradient id="colorBroken" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorFallen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 107, 77, 0.1)" />
                <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '10px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 39, 54, 0.9)', 
                    border: '1px solid rgba(255, 107, 77, 0.3)',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Area type="monotone" dataKey="broken" stroke="#ef4444" fillOpacity={1} fill="url(#colorBroken)" />
                <Area type="monotone" dataKey="fallen" stroke="#f97316" fillOpacity={1} fill="url(#colorFallen)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
