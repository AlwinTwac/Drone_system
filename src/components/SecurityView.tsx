import { Shield, Lock, Eye, CheckCircle2, AlertTriangle } from 'lucide-react'

export function SecurityView() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-6 w-6 text-purple-400" />
        <h2 className="text-2xl font-bold text-gray-100">Security & Access Control</h2>
      </div>

      {/* Security Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/20">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">System Status</p>
              <p className="text-lg font-bold text-green-400">Secure</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20">
              <Lock className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Active Sessions</p>
              <p className="text-lg font-bold text-white">3</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/20">
              <Eye className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Access Logs</p>
              <p className="text-lg font-bold text-white">127</p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Logs */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-bold text-gray-100 mb-4">Recent Security Events</h3>
        <div className="space-y-3">
          {[
            { event: 'User login successful', time: '2 minutes ago', status: 'success' },
            { event: 'Drone authentication verified', time: '15 minutes ago', status: 'success' },
            { event: 'API key rotated', time: '1 hour ago', status: 'success' },
            { event: 'Failed login attempt', time: '3 hours ago', status: 'warning' },
            { event: 'Database backup completed', time: '5 hours ago', status: 'success' },
          ].map((log, index) => (
            <div key={index} className="glass-card rounded-lg p-3 flex items-center gap-3">
              {log.status === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-yellow-400 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="text-sm text-gray-200">{log.event}</p>
                <p className="text-xs text-gray-400">{log.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Access Control */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-lg font-bold text-gray-100 mb-4">Access Control</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 glass-card rounded-lg">
            <span className="text-sm text-gray-300">Two-Factor Authentication</span>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">Enabled</span>
          </div>
          <div className="flex items-center justify-between p-3 glass-card rounded-lg">
            <span className="text-sm text-gray-300">API Access</span>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">Active</span>
          </div>
          <div className="flex items-center justify-between p-3 glass-card rounded-lg">
            <span className="text-sm text-gray-300">Encryption</span>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">AES-256</span>
          </div>
        </div>
      </div>
    </div>
  )
}
