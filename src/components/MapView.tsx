import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Alert } from '../lib/supabase'
import { getAlertIconName } from '../lib/utils'

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface MapViewProps {
  alerts: Alert[]
  onAlertClick?: (alert: Alert) => void
}

export function MapView({ alerts, onAlertClick }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([0, 0], 2)
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    if (alerts.length === 0) return

    // Add markers for each alert
    const bounds = L.latLngBounds([])
    
    alerts.forEach((alert) => {
      const markerColor = {
        critical: '#ef4444',
        high: '#f97316',
        medium: '#eab308',
        low: '#3b82f6',
      }[alert.severity] || '#6b7280'

      const iconMap: Record<string, string> = {
        'zap': '⚡',
        'power': '🔌',
        'leaf': '🌿',
        'alert-triangle': '⚠',
      }
      
      const iconSymbol = iconMap[getAlertIconName(alert.alert_type)] || '⚠'

      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            background-color: ${markerColor};
            width: 32px;
            height: 32px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
          ">
            <span style="transform: rotate(45deg);">${iconSymbol}</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      })

      const marker = L.marker([alert.latitude, alert.longitude], {
        icon: customIcon,
      })
        .bindPopup(`
          <div class="p-2">
            <h3 class="font-bold text-sm mb-1">
              ${alert.alert_type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </h3>
            <p class="text-xs text-gray-600 mb-2">${alert.description}</p>
            <div class="text-xs">
              <span class="font-semibold">Severity:</span> 
              <span class="uppercase font-semibold" style="color: ${markerColor}">
                ${alert.severity}
              </span>
            </div>
            ${alert.recommendations ? `
              <div class="mt-2 p-2 bg-blue-50 rounded text-xs">
                <strong>AI:</strong> ${alert.recommendations}
              </div>
            ` : ''}
          </div>
        `)
        .on('click', () => onAlertClick?.(alert))
        .addTo(mapRef.current!)

      markersRef.current.push(marker)
      bounds.extend([alert.latitude, alert.longitude])
    })

    // Fit map to show all markers
    if (bounds.isValid()) {
      mapRef.current.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [alerts, onAlertClick])

  return <div ref={mapContainerRef} className="w-full h-full min-h-[400px] rounded-lg" />
}
