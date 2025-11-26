# 🚁 Drone Monitoring System

A professional, real-time dashboard for monitoring electric power line infrastructure using AI-powered drone surveillance.

## Features

- **Real-time Alert System**: Instant notifications when drones detect issues
- **Interactive Map**: Visualize alert locations with GPS coordinates
- **AI-Powered Analysis**: OpenAI integration for intelligent video analysis
- **Alert Management**: Filter and track alerts by severity and status
- **Beautiful UI**: Modern, responsive interface built with React and TailwindCSS
- **Live Updates**: Supabase real-time subscriptions for instant data sync

## Alert Types

- 🔴 **Pole Fallen**: Detected fallen power poles
- ⚡ **Cable Broken**: Identified broken or damaged cables
- 🌿 **Vegetation Overgrowth**: Intense vegetation near power lines
- ⚠️ **General Disruption**: Other infrastructure issues

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL with real-time subscriptions)
- **Maps**: Leaflet + OpenStreetMap
- **Icons**: Lucide React
- **Charts**: Recharts
- **AI Integration**: OpenAI (for drone video analysis)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase Database

Run the SQL schema in your Supabase SQL editor (`database-schema.sql`):

```sql
-- See database-schema.sql for the complete schema
```

### 3. Configure Environment (Optional)

The Supabase credentials are already configured in `src/lib/supabase.ts`. If you want to use environment variables:

Create a `.env` file:

```env
VITE_SUPABASE_URL=https://bokidsxbuqesxwaroknw.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` to view the dashboard.

## Database Schema

### `alerts` Table

Stores all drone-detected alerts:

- `id`: UUID (primary key)
- `created_at`: Timestamp
- `alert_type`: Type of alert (pole_fallen, cable_broken, etc.)
- `severity`: Alert severity (low, medium, high, critical)
- `latitude`: GPS latitude coordinate
- `longitude`: GPS longitude coordinate
- `description`: Alert description
- `recommendations`: AI-generated recommendations
- `drone_id`: Identifier for the drone
- `status`: Alert status (new, acknowledged, in_progress, resolved)
- `video_url`: Optional video URL
- `image_url`: Optional image URL

### `drone_status` Table

Tracks drone operational status:

- `id`: UUID (primary key)
- `drone_id`: Unique drone identifier
- `battery_level`: Current battery percentage
- `status`: Drone status (active, idle, charging, maintenance)
- `current_latitude`: Current GPS latitude
- `current_longitude`: Current GPS longitude
- `last_updated`: Last update timestamp

## Usage

### Adding Test Alerts

You can test the real-time functionality by inserting test data into Supabase:

```sql
INSERT INTO alerts (
  alert_type, 
  severity, 
  latitude, 
  longitude, 
  description, 
  recommendations, 
  drone_id, 
  status
) VALUES (
  'pole_fallen',
  'critical',
  40.7128,
  -74.0060,
  'Power pole has collapsed due to severe weather conditions',
  'Immediate dispatch of repair crew required. Estimated repair time: 4-6 hours.',
  'DRONE-001',
  'new'
);
```

### Real-time Updates

The dashboard automatically subscribes to database changes and displays new alerts as pop-up notifications.

## Features Breakdown

### 📊 Statistics Dashboard
- Total alerts count
- Critical alerts monitoring
- Active/resolved status tracking
- Trend indicators

### 🗺️ Interactive Map
- Visual representation of all alerts
- Color-coded by severity
- Click markers for details
- Auto-zoom to fit all alerts

### 🔔 Pop-up Notifications
- Instant alerts for new incidents
- Auto-dismiss after 10 seconds
- Shows GPS coordinates
- Displays AI recommendations

### 🎯 Filtering System
- Filter by severity (low, medium, high, critical)
- Filter by status (new, acknowledged, in_progress, resolved)
- Real-time filter updates

## Drone Integration

To integrate with your drone system:

1. **Video Analysis**: Use OpenAI Vision API to analyze drone footage
2. **Alert Creation**: Post alerts to Supabase when incidents are detected
3. **GPS Tracking**: Include GPS coordinates from drone telemetry
4. **Recommendations**: Generate AI-powered recommendations

Example drone alert submission:

```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

async function submitDroneAlert(alertData) {
  const { data, error } = await supabase
    .from('alerts')
    .insert({
      alert_type: alertData.type,
      severity: alertData.severity,
      latitude: alertData.gps.lat,
      longitude: alertData.gps.lng,
      description: alertData.description,
      recommendations: alertData.aiRecommendations,
      drone_id: alertData.droneId,
      status: 'new',
      image_url: alertData.imageUrl,
      video_url: alertData.videoUrl
    })
  
  return { data, error }
}
```

## Build for Production

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Contributing

This system is designed for electric power line monitoring. Contributions are welcome!

## License

MIT License

---

**Built with ❤️ for safer power line infrastructure**
