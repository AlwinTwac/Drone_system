import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://laukxgieextwgzyifnbz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxhdWt4Z2llZXh0d2d6eWlmbmJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NjAxMDEsImV4cCI6MjA3OTIzNjEwMX0.YWMONZq02h-gAWj8_u5WTteZSN3kCBd2_MK2OTkKfPc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Alert {
  id: string
  created_at: string
  alert_type: 'pole_fallen' | 'cable_broken' | 'vegetation_overgrowth' | 'general_disruption'
  severity: 'low' | 'medium' | 'high' | 'critical'
  latitude: number
  longitude: number
  description: string
  recommendations: string
  drone_id: string
  status: 'new' | 'acknowledged' | 'in_progress' | 'resolved'
  video_url?: string
  image_url?: string
}

export interface DroneStatus {
  id: string
  drone_id: string
  battery_level: number
  status: 'active' | 'idle' | 'charging' | 'maintenance'
  current_latitude?: number
  current_longitude?: number
  last_updated: string
}

export interface InspectionLog {
  id: bigint
  created_at: string
  risk_level: string | null
  intact_lines_count: number
  broken_lines_count: number
  upright_poles_count: number
  fallen_poles_count: number
  latitude: string | null
  longitude: string | null
  altitude: string | null
  speed: string | null
  max_temp: number | null
  avg_temp: number | null
  zone_a_temp: number | null
  zone_b_temp: number | null
  zone_c_temp: number | null
  camera_source: string | null
}
