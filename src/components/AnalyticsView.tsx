import { BarChart3, TrendingUp, Activity, Zap } from 'lucide-react'
import { Alert } from '../lib/supabase'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

interface AnalyticsViewProps {
  alerts: Alert[]
}

export function AnalyticsView({ alerts }: AnalyticsViewProps) {
  // Generate chart data
  const severityData = [
    { name: 'Critical', value: alerts.filter(a => a.severity === 'critical').length, color: '#ef4444' },
    { name: 'High', value: alerts.filter(a => a.severity === 'high').length, color: '#f97316' },
    { name: 'Medium', value: alerts.filter(a => a.severity === 'medium').length, color: '#eab308' },
    { name: 'Low', value: alerts.filter(a => a.severity === 'low').length, color: '#3b82f6' },
  ]

  const typeData = [
    { name: 'Pole Fallen', value: alerts.filter(a => a.alert_type === 'pole_fallen').length },
    { name: 'Cable Broken', value: alerts.filter(a => a.alert_type === 'cable_broken').length },
    { name: 'Vegetation', value: alerts.filter(a => a.alert_type === 'vegetation_overgrowth').length },
    { name: 'General', value: alerts.filter(a => a.alert_type === 'general_disruption').length },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-6 w-6 text-purple-400" />
        <h2 className="text-2xl font-bold text-gray-100">Analytics & Insights</h2>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20">
              <Activity className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Response Time</p>
              <p className="text-xl font-bold text-white">2.3h</p>
            </div>
          </div>
        </div>
        
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/20">
              <TrendingUp className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Resolution Rate</p>
              <p className="text-xl font-bold text-white">87%</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/20">
              <Zap className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Active Drones</p>
              <p className="text-xl font-bold text-white">4</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/20">
              <BarChart3 className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Coverage Area</p>
              <p className="text-xl font-bold text-white">124km</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alert by Severity */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-100 mb-4">Alerts by Severity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={severityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 92, 246, 0.1)" />
              <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(42, 25, 80, 0.9)', 
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Bar dataKey="value" fill="#a78bfa" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alert by Type */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-100 mb-4">Alerts by Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 92, 246, 0.1)" />
              <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(42, 25, 80, 0.9)', 
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Line type="monotone" dataKey="value" stroke="#ec4899" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
