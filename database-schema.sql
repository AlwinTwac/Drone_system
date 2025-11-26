-- =====================================================
-- Drone Monitoring System - Supabase Database Schema
-- =====================================================
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ALERTS TABLE
-- Stores all alerts detected by drones
-- =====================================================

CREATE TABLE IF NOT EXISTS alerts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    alert_type VARCHAR(50) NOT NULL CHECK (alert_type IN (
        'pole_fallen',
        'cable_broken',
        'vegetation_overgrowth',
        'general_disruption'
    )),
    severity VARCHAR(20) NOT NULL CHECK (severity IN (
        'low',
        'medium',
        'high',
        'critical'
    )),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    description TEXT NOT NULL,
    recommendations TEXT,
    drone_id VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'new' CHECK (status IN (
        'new',
        'acknowledged',
        'in_progress',
        'resolved'
    )),
    video_url TEXT,
    image_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_drone_id ON alerts(drone_id);

-- =====================================================
-- DRONE STATUS TABLE
-- Tracks real-time drone status and location
-- =====================================================

CREATE TABLE IF NOT EXISTS drone_status (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    drone_id VARCHAR(50) UNIQUE NOT NULL,
    battery_level INTEGER CHECK (battery_level >= 0 AND battery_level <= 100),
    status VARCHAR(20) DEFAULT 'idle' CHECK (status IN (
        'active',
        'idle',
        'charging',
        'maintenance'
    )),
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_updated TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create index for drone_id
CREATE INDEX IF NOT EXISTS idx_drone_status_drone_id ON drone_status(drone_id);

-- =====================================================
-- TRIGGER: Update updated_at timestamp
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_alerts_updated_at BEFORE UPDATE ON alerts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- REALTIME: Enable real-time subscriptions
-- =====================================================

-- Enable real-time for alerts table
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE drone_status;

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- Enable but allow public read access for dashboard
-- =====================================================

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE drone_status ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for dashboard viewing)
CREATE POLICY "Allow public read access on alerts"
    ON alerts FOR SELECT
    TO public
    USING (true);

CREATE POLICY "Allow public read access on drone_status"
    ON drone_status FOR SELECT
    TO public
    USING (true);

-- Allow authenticated users to insert/update
CREATE POLICY "Allow authenticated insert on alerts"
    ON alerts FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Allow authenticated update on alerts"
    ON alerts FOR UPDATE
    TO authenticated
    USING (true);

CREATE POLICY "Allow authenticated insert on drone_status"
    ON drone_status FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Allow authenticated update on drone_status"
    ON drone_status FOR UPDATE
    TO authenticated
    USING (true);

-- =====================================================
-- SAMPLE DATA (Optional - for testing)
-- =====================================================

-- Insert sample alerts
INSERT INTO alerts (
    alert_type,
    severity,
    latitude,
    longitude,
    description,
    recommendations,
    drone_id,
    status
) VALUES
(
    'pole_fallen',
    'critical',
    40.7128,
    -74.0060,
    'Power pole has collapsed on Main Street. Immediate attention required.',
    'Dispatch emergency repair crew. Estimated repair time: 4-6 hours. Reroute power to backup lines.',
    'DRONE-001',
    'new'
),
(
    'cable_broken',
    'high',
    34.0522,
    -118.2437,
    'Damaged cable detected near residential area. Potential safety hazard.',
    'Isolate affected section. Send inspection team within 2 hours. Weather-proof temporary fix recommended.',
    'DRONE-002',
    'acknowledged'
),
(
    'vegetation_overgrowth',
    'medium',
    41.8781,
    -87.6298,
    'Tree branches growing too close to power lines. Risk of contact during wind.',
    'Schedule vegetation management crew. Trim branches maintaining 10-foot clearance. Routine inspection needed.',
    'DRONE-003',
    'in_progress'
),
(
    'general_disruption',
    'low',
    29.7604,
    -95.3698,
    'Minor debris accumulation on power line infrastructure.',
    'Low priority maintenance. Include in next scheduled inspection route.',
    'DRONE-004',
    'resolved'
);

-- Insert sample drone status
INSERT INTO drone_status (
    drone_id,
    battery_level,
    status,
    current_latitude,
    current_longitude
) VALUES
('DRONE-001', 85, 'active', 40.7580, -73.9855),
('DRONE-002', 45, 'active', 34.0522, -118.2437),
('DRONE-003', 92, 'active', 41.8781, -87.6298),
('DRONE-004', 15, 'charging', 29.7604, -95.3698);

-- =====================================================
-- VIEWS (Optional - for analytics)
-- =====================================================

-- View: Critical alerts that need immediate attention
CREATE OR REPLACE VIEW critical_alerts AS
SELECT *
FROM alerts
WHERE severity = 'critical' AND status IN ('new', 'acknowledged')
ORDER BY created_at DESC;

-- View: Active drones summary
CREATE OR REPLACE VIEW active_drones AS
SELECT
    drone_id,
    battery_level,
    status,
    current_latitude,
    current_longitude,
    last_updated,
    EXTRACT(EPOCH FROM (NOW() - last_updated)) / 60 AS minutes_since_update
FROM drone_status
WHERE status = 'active'
ORDER BY last_updated DESC;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Database schema created successfully!';
    RAISE NOTICE '📊 Sample data inserted (4 alerts, 4 drones)';
    RAISE NOTICE '🔔 Real-time subscriptions enabled';
    RAISE NOTICE '🔒 Row-level security configured';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Your Drone Monitoring System is ready!';
    RAISE NOTICE '   Visit your dashboard to see the alerts.';
END $$;
