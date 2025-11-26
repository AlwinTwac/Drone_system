import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDistance(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`
  }
  return `${distance.toFixed(1)}km`
}

export function getAlertIconName(alertType: string): string {
  const icons: Record<string, string> = {
    pole_fallen: 'zap',
    cable_broken: 'power',
    vegetation_overgrowth: 'leaf',
    general_disruption: 'alert-triangle',
  }
  return icons[alertType] || 'alert-triangle'
}

export function getAlertColor(severity: string): string {
  const colors: Record<string, string> = {
    low: 'text-blue-500 bg-blue-50 border-blue-200',
    medium: 'text-yellow-500 bg-yellow-50 border-yellow-200',
    high: 'text-orange-500 bg-orange-50 border-orange-200',
    critical: 'text-red-500 bg-red-50 border-red-200',
  }
  return colors[severity] || colors.medium
}

export function getSeverityBadgeColor(severity: string): string {
  const colors: Record<string, string> = {
    low: 'bg-blue-100 text-blue-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700',
  }
  return colors[severity] || colors.medium
}
