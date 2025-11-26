import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Database, ChevronDown, ChevronRight, RefreshCw, Download } from 'lucide-react'

interface TableData {
  tableName: string
  data: any[]
  columns: string[]
  error: string | null
  loading: boolean
  expanded: boolean
}

export function DatabaseViewer() {
  const [tables, setTables] = useState<TableData[]>([
    { tableName: 'alerts', data: [], columns: [], error: null, loading: false, expanded: false },
    { tableName: 'inspection_logs', data: [], columns: [], error: null, loading: false, expanded: false },
  ])

  const fetchTableData = async (tableName: string) => {
    setTables(prev => prev.map(table => 
      table.tableName === tableName 
        ? { ...table, loading: true, error: null }
        : table
    ))

    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(50)

      if (error) throw error

      setTables(prev => prev.map(table => 
        table.tableName === tableName 
          ? { 
              ...table, 
              data: data || [], 
              columns: data && data.length > 0 ? Object.keys(data[0]) : [],
              loading: false,
              error: null
            }
          : table
      ))
    } catch (error) {
      console.error(`Error fetching ${tableName}:`, error)
      setTables(prev => prev.map(table => 
        table.tableName === tableName 
          ? { ...table, loading: false, error: (error as Error).message }
          : table
      ))
    }
  }

  const fetchAllTables = async () => {
    for (const table of tables) {
      await fetchTableData(table.tableName)
    }
  }

  const toggleTable = (tableName: string) => {
    setTables(prev => prev.map(table => 
      table.tableName === tableName 
        ? { ...table, expanded: !table.expanded }
        : table
    ))
  }

  const exportToJSON = (tableName: string, data: any[]) => {
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tableName}_export.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const exportToCSV = (tableName: string, data: any[]) => {
    if (data.length === 0) return

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header]
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value
      }).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tableName}_export.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    fetchAllTables()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="glass-card rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database className="h-8 w-8 text-orange-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Database Viewer</h1>
                <p className="text-gray-400">View and export Supabase table contents</p>
              </div>
            </div>
            <button
              onClick={fetchAllTables}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh All
            </button>
          </div>
        </div>

        {/* Tables */}
        <div className="space-y-4">
          {tables.map((table) => (
            <div key={table.tableName} className="glass-card rounded-xl overflow-hidden">
              {/* Table Header */}
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-orange-500/10 transition-all"
                onClick={() => toggleTable(table.tableName)}
              >
                <div className="flex items-center gap-3">
                  {table.expanded ? (
                    <ChevronDown className="h-5 w-5 text-orange-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-orange-400" />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-white">{table.tableName}</h3>
                    <p className="text-sm text-gray-400">
                      {table.loading ? 'Loading...' : `${table.data.length} records`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {table.data.length > 0 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          exportToJSON(table.tableName, table.data)
                        }}
                        className="p-2 text-gray-400 hover:text-white hover:bg-orange-500/20 rounded-lg transition-all"
                        title="Export as JSON"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          exportToCSV(table.tableName, table.data)
                        }}
                        className="p-2 text-gray-400 hover:text-white hover:bg-orange-500/20 rounded-lg transition-all"
                        title="Export as CSV"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      fetchTableData(table.tableName)
                    }}
                    className="p-2 text-gray-400 hover:text-white hover:bg-orange-500/20 rounded-lg transition-all"
                    title="Refresh table"
                  >
                    <RefreshCw className={`h-4 w-4 ${table.loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Table Content */}
              {table.expanded && (
                <div className="border-t border-orange-500/20">
                  {table.error ? (
                    <div className="p-4 text-red-400">
                      <p className="font-semibold">Error:</p>
                      <p className="text-sm">{table.error}</p>
                    </div>
                  ) : table.loading ? (
                    <div className="p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-400 mx-auto mb-4"></div>
                      <p className="text-gray-400">Loading {table.tableName}...</p>
                    </div>
                  ) : table.data.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">
                      <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No data in {table.tableName}</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-orange-500/10">
                          <tr>
                            {table.columns.map((column) => (
                              <th key={column} className="px-4 py-3 text-left text-xs font-medium text-orange-300 uppercase tracking-wider">
                                {column}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-orange-500/10">
                          {table.data.map((row, index) => (
                            <tr key={index} className="hover:bg-orange-500/5 transition-all">
                              {table.columns.map((column) => (
                                <td key={column} className="px-4 py-3 text-sm text-gray-300">
                                  {row[column] === null ? (
                                    <span className="text-gray-500 italic">null</span>
                                  ) : typeof row[column] === 'object' ? (
                                    <span className="text-blue-400">
                                      {JSON.stringify(row[column])}
                                    </span>
                                  ) : (
                                    <span className="break-all">
                                      {String(row[column])}
                                    </span>
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Database Info */}
        <div className="glass-card rounded-xl p-6 mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Database Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Supabase URL:</p>
              <p className="text-orange-300 font-mono break-all">https://laukxgieextwgzyifnbz.supabase.co</p>
            </div>
            <div>
              <p className="text-gray-400">Tables Available:</p>
              <p className="text-orange-300">alerts, inspection_logs</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
