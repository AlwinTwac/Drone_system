import { useEffect, useState } from 'react'
import { supabase, Alert as AlertType } from './lib/supabase'
import { AlertNotification } from './components/AlertNotification'
import { AlertsList } from './components/AlertsList'
import { MapView } from './components/MapView'
import { AnalyticsView } from './components/AnalyticsView'
import { NotificationsView } from './components/NotificationsView'
import { SecurityView } from './components/SecurityView'
import { InspectionLogs } from './components/InspectionLogs'
import { InspectionAnalytics } from './components/InspectionAnalytics'
import { DatabaseViewer } from './components/DatabaseViewer'
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  AlertTriangle,
  Activity,
  CheckCircle2,
  Radio,
  TrendingUp,
  Filter,
  RefreshCcw,
  Home,
  BarChart3,
  Settings,
  Bell,
  Zap,
  Shield,
  Database,
} from 'lucide-react'

function App() {
  const [alerts, setAlerts] = useState<AlertType[]>([])
  const [newAlerts, setNewAlerts] = useState<AlertType[]>([])
  const [loading, setLoading] = useState(true)
  const [filterSeverity, setFilterSeverity] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [activeView, setActiveView] = useState<'dashboard' | 'analytics' | 'notifications' | 'security' | 'inspection' | 'inspection-analytics' | 'database'>('dashboard')

  // Process real alert data for charts
  const processAlertActivityData = () => {
    const last7Days = []
    const today = new Date()
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' })
      
      const dayAlerts = alerts.filter(alert => {
        const alertDate = new Date(alert.created_at)
        return alertDate.toDateString() === date.toDateString()
      })
      
      const criticalAlerts = dayAlerts.filter(alert => alert.severity === 'critical')
      
      last7Days.push({
        day: dateStr,
        alerts: dayAlerts.length,
        critical: criticalAlerts.length
      })
    }
    
    return last7Days
  }

  const processAlertDistributionData = () => {
    const distribution = alerts.reduce((acc, alert) => {
      const severity = alert.severity || 'unknown'
      acc[severity] = (acc[severity] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return Object.entries(distribution).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: name === 'critical' ? '#ef4444' : 
             name === 'high' ? '#f97316' : 
             name === 'medium' ? '#fbbf24' : 
             name === 'low' ? '#10b981' : '#6b7280'
    }))
  }

  // Fetch initial alerts
  useEffect(() => {
    fetchAlerts()
  }, [])

  // Subscribe to real-time changes
  useEffect(() => {
    const channel = supabase
      .channel('alerts_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alerts',
        },
        (payload) => {
          const newAlert = payload.new as AlertType
          setAlerts((prev) => [newAlert, ...prev])
          setNewAlerts((prev) => [...prev, newAlert])
          
          // Play notification sound (optional)
          playNotificationSound()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      
      console.log('Fetched alerts from Supabase:', data?.length || 0, 'alerts')
      console.log('Sample alert data:', data?.[0])
      setAlerts(data || [])
    } catch (error) {
      console.error('Error fetching alerts:', error)
      setAlerts([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const playNotificationSound = () => {
    // Optional: Add notification sound
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSyBzvLZiDQIGmi77eifTRALUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606eum')
    audio.volume = 0.3
    audio.play().catch(() => {}) // Ignore errors if sound doesn't play
  }

  const dismissAlert = (alertId: string) => {
    setNewAlerts((prev) => prev.filter((alert) => alert.id !== alertId))
  }

  // Filter alerts
  const filteredAlerts = alerts.filter((alert) => {
    if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false
    if (filterStatus !== 'all' && alert.status !== filterStatus) return false
    return true
  })

  // Calculate statistics
  const stats = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === 'critical').length,
    active: alerts.filter((a) => a.status === 'new' || a.status === 'acknowledged').length,
    resolved: alerts.filter((a) => a.status === 'resolved').length,
  }

  return (
    <div className="min-h-screen relative flex">
      {/* Notifications */}
      <div className="fixed top-0 right-0 z-50 p-4 space-y-4">
        {newAlerts.map((alert) => (
          <AlertNotification
            key={alert.id}
            alert={alert}
            onClose={() => dismissAlert(alert.id)}
          />
        ))}
      </div>

      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl" />

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-20 glass-card border-r border-orange-500/20 flex flex-col items-center py-8 z-20">
        <div className="mb-8 p-3 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl shadow-lg glow-orange">
          <Radio className="h-6 w-6 text-white" />
        </div>
        
        <nav className="flex-1 flex flex-col gap-4">
          <button 
            onClick={() => setActiveView('dashboard')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'dashboard' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Dashboard"
          >
            <Home className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setActiveView('analytics')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'analytics' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Analytics"
          >
            <BarChart3 className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setActiveView('notifications')}
            className={`p-3 rounded-xl transition-all relative ${
              activeView === 'notifications' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
            {newAlerts.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            )}
          </button>
          <button 
            onClick={() => setActiveView('security')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'security' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Security"
          >
            <Shield className="h-5 w-5" />
          </button>
          
          <button 
            onClick={() => setActiveView('inspection')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'inspection' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Inspection Logs"
          >
            <Activity className="h-5 w-5" />
          </button>
          
          <button 
            onClick={() => setActiveView('inspection-analytics')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'inspection-analytics' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Inspection Analytics"
          >
            <TrendingUp className="h-5 w-5" />
          </button>
          
          <button 
            onClick={() => setActiveView('database')}
            className={`p-3 rounded-xl transition-all ${
              activeView === 'database' 
                ? 'bg-orange-500/20 text-orange-300' 
                : 'text-gray-400 hover:bg-orange-500/20 hover:text-orange-300'
            }`}
            title="Database Viewer"
          >
            <Database className="h-5 w-5" />
          </button>
        </nav>

        <button className="p-3 rounded-xl text-gray-400 hover:bg-orange-500/20 hover:text-orange-300 transition-all">
          <Settings className="h-5 w-5" />
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-20 relative z-10">
        {/* Header */}
        <header className="glass-card border-b border-orange-500/20 px-8 py-4">
          <div className="flex items-center justify-between gap-6">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold gradient-text">
                {activeView === 'dashboard' && 'Dashboard'}
                {activeView === 'analytics' && 'Analytics'}
                {activeView === 'notifications' && 'Notifications'}
                {activeView === 'security' && 'Security'}
                {activeView === 'inspection' && 'Inspection Logs'}
                {activeView === 'inspection-analytics' && 'Inspection Analytics'}
                {activeView === 'database' && 'Database Viewer'}
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {activeView === 'dashboard' && 'Power Line Monitoring Overview'}
                {activeView === 'analytics' && 'Data Analysis & Insights'}
                {activeView === 'notifications' && 'Alert Management Center'}
                {activeView === 'security' && 'Security & Access Control'}
                {activeView === 'inspection' && 'Drone Inspection Data & Logs'}
                {activeView === 'inspection-analytics' && 'Inspection Data Analysis & Trends'}
                {activeView === 'database' && 'View and Export Supabase Tables'}
              </p>
            </div>

            {/* Stat Cards in Header */}
            {activeView === 'dashboard' && (
              <div className="flex items-center gap-3 flex-1 justify-center">
                <div className="glass-card rounded-xl px-4 py-2 flex items-center gap-3 min-w-[140px]">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500">
                    <AlertTriangle className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total</p>
                    <p className="text-xl font-bold text-white">{stats.total}</p>
                  </div>
                </div>

                <div className="glass-card rounded-xl px-4 py-2 flex items-center gap-3 min-w-[140px]">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Critical</p>
                    <p className="text-xl font-bold text-white">{stats.critical}</p>
                  </div>
                </div>

                <div className="glass-card rounded-xl px-4 py-2 flex items-center gap-3 min-w-[140px]">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-500">
                    <Activity className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Active</p>
                    <p className="text-xl font-bold text-white">{stats.active}</p>
                  </div>
                </div>

                <div className="glass-card rounded-xl px-4 py-2 flex items-center gap-3 min-w-[140px]">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Resolved</p>
                    <p className="text-xl font-bold text-white">{stats.resolved}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={fetchAlerts}
                className="p-2 glass-card hover:bg-orange-500/20 rounded-xl transition-all"
                title="Refresh"
              >
                <RefreshCcw className={`h-5 w-5 text-orange-300 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </header>

        <main className="px-8 py-6">
          {/* Dashboard View */}
          {activeView === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Charts and Map */}
            <div className="lg:col-span-2 space-y-6">
              {/* Alert Activity Chart */}
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-orange-400" />
                      Alert Activity
                    </h2>
                    <div className="px-3 py-1 glass-card rounded-lg text-xs">
                      <span className="text-gray-300">Last 7 days</span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={processAlertActivityData()}>
                      <defs>
                        <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ff6b4d" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ff6b4d" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 107, 77, 0.1)" />
                      <XAxis dataKey="day" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 39, 54, 0.9)', 
                          border: '1px solid rgba(255, 107, 77, 0.3)',
                          borderRadius: '8px',
                          color: '#fff'
                        }} 
                      />
                      <Area type="monotone" dataKey="alerts" stroke="#ff6b4d" fillOpacity={1} fill="url(#colorAlerts)" />
                      <Area type="monotone" dataKey="critical" stroke="#fbbf24" fillOpacity={1} fill="url(#colorCritical)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Alert Distribution Donut Chart */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5" />
                  <div className="relative z-10">
                    <h2 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-orange-400" />
                      Alert Distribution
                    </h2>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={processAlertDistributionData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {processAlertDistributionData().map((entry, index) => (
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
                      {processAlertDistributionData().map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-xs text-gray-300">{item.name}: {item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Map - Compact */}
                <div className="glass-card rounded-2xl p-4 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-orange-400" />
                        Live Map
                      </h2>
                      <div className="px-2 py-1 glass-card rounded-lg text-xs">
                        <span className="text-gray-300">
                          <span className="font-bold text-orange-300">{filteredAlerts.length}</span> alerts
                        </span>
                      </div>
                    </div>
                    <div className="h-[200px] rounded-xl overflow-hidden border border-orange-500/20">
                      <MapView alerts={filteredAlerts} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Alerts List */}
            <div className="lg:col-span-1">
              <div className="glass-card rounded-2xl p-4 relative overflow-hidden h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5" />
                <div className="relative z-10 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <Filter className="h-5 w-5 text-orange-400" />
                      Alerts
                    </h2>
                  </div>

                  {/* Filters */}
                  <div className="flex flex-col gap-2 mb-4">
                    <select
                      value={filterSeverity}
                      onChange={(e) => setFilterSeverity(e.target.value)}
                      className="px-3 py-2 glass-card border border-orange-500/20 rounded-xl text-xs text-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-transparent"
                    >
                      <option value="all">All Severities</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 glass-card border border-orange-500/20 rounded-xl text-xs text-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="new">New</option>
                      <option value="acknowledged">Acknowledged</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  {/* Scrollable Alerts */}
                  <div className="flex-1 overflow-y-auto pr-2" style={{ maxHeight: 'calc(100vh - 320px)' }}>
                    {loading ? (
                      <div className="text-center py-12">
                        <RefreshCcw className="h-8 w-8 text-orange-400 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400 text-sm">Loading...</p>
                      </div>
                    ) : (
                      <AlertsList alerts={filteredAlerts} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Analytics View */}
          {activeView === 'analytics' && (
            <AnalyticsView alerts={alerts} />
          )}

          {/* Notifications View */}
          {activeView === 'notifications' && (
            <NotificationsView 
              alerts={alerts} 
              newAlerts={newAlerts}
              onDismissAlert={dismissAlert}
            />
          )}

          {/* Security View */}
          {activeView === 'security' && (
            <SecurityView />
          )}

          {/* Inspection Logs View */}
          {activeView === 'inspection' && (
            <InspectionLogs refreshTrigger={Date.now()} />
          )}

          {/* Inspection Analytics View */}
          {activeView === 'inspection-analytics' && (
            <InspectionAnalytics refreshTrigger={Date.now()} />
          )}

          {/* Database Viewer */}
          {activeView === 'database' && (
            <DatabaseViewer />
          )}
        </main>

        {/* Footer */}
        <footer className="glass-card border-t border-orange-500/20 mt-8 px-8 py-4">
          <p className="text-center text-xs text-gray-400">
            © 2024 Drone Monitoring System · Powered by <span className="gradient-text font-semibold">AI</span> ✨
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App
