import { Zap, Power, Leaf, AlertTriangle, LucideIcon } from 'lucide-react'

interface AlertIconProps {
  type: string
  className?: string
}

const iconMap: Record<string, LucideIcon> = {
  zap: Zap,
  power: Power,
  leaf: Leaf,
  'alert-triangle': AlertTriangle,
}

export function AlertIcon({ type, className = 'h-5 w-5' }: AlertIconProps) {
  const Icon = iconMap[type] || AlertTriangle
  return <Icon className={className} />
}
