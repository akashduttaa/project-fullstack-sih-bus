/*
  # Smart India Hackathon - Bus Tracking System Database Schema
  
  ## Database Structure
  1. New Tables
     - users (drivers and passengers)
     - buses (bus information)
     - routes (bus routes)
     - journeys (active and completed journeys)
     - rewards (driver rewards tracking)
     - subscriptions (premium subscriptions)
     - advertisements (ad management)
  
  ## Security
     - Enable RLS on all tables
     - Add appropriate policies for data access
  
  ## Features
     - Real-time GPS tracking
     - Driver reward system
     - Premium subscriptions
     - Ad revenue tracking
*/

-- Users table (both drivers and passengers)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  phone text UNIQUE NOT NULL,
  user_type text NOT NULL CHECK (user_type IN ('driver', 'passenger', 'admin')),
  is_verified boolean DEFAULT false,
  is_premium boolean DEFAULT false,
  premium_expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Buses table
CREATE TABLE IF NOT EXISTS buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number text UNIQUE NOT NULL,
  bus_name text NOT NULL,
  capacity integer NOT NULL DEFAULT 50,
  driver_id uuid REFERENCES users(id),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Routes table
CREATE TABLE IF NOT EXISTS routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_name text NOT NULL,
  start_location text NOT NULL,
  end_location text NOT NULL,
  route_path jsonb, -- Array of GPS coordinates
  estimated_duration integer NOT NULL, -- in minutes
  fare decimal(10,2) NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Bus Routes junction table
CREATE TABLE IF NOT EXISTS bus_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) ON DELETE CASCADE,
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(bus_id, route_id)
);

-- Journeys table (active and completed trips)
CREATE TABLE IF NOT EXISTS journeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) NOT NULL,
  route_id uuid REFERENCES routes(id) NOT NULL,
  driver_id uuid REFERENCES users(id) NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  start_time timestamptz DEFAULT now(),
  end_time timestamptz,
  current_location jsonb, -- {lat, lng, timestamp}
  passenger_count integer DEFAULT 0,
  reward_amount decimal(10,2) DEFAULT 100.00,
  reward_paid boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid REFERENCES users(id) NOT NULL,
  journey_id uuid REFERENCES journeys(id) NOT NULL,
  amount decimal(10,2) NOT NULL DEFAULT 100.00,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) NOT NULL,
  plan_type text NOT NULL DEFAULT 'basic' CHECK (plan_type IN ('basic', 'premium')),
  amount decimal(10,2) NOT NULL,
  start_date timestamptz DEFAULT now(),
  end_date timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  payment_reference text,
  created_at timestamptz DEFAULT now()
);

-- Advertisements table
CREATE TABLE IF NOT EXISTS advertisements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text,
  target_url text,
  duration integer NOT NULL DEFAULT 30, -- in seconds
  is_active boolean DEFAULT true,
  impressions integer DEFAULT 0,
  clicks integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Ad impressions tracking
CREATE TABLE IF NOT EXISTS ad_impressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_id uuid REFERENCES advertisements(id) NOT NULL,
  user_id uuid REFERENCES users(id),
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_impressions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can read active buses" ON buses FOR SELECT USING (is_active = true);
CREATE POLICY "Drivers can update their buses" ON buses FOR UPDATE USING (driver_id = auth.uid());

CREATE POLICY "Anyone can read active routes" ON routes FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can read bus routes" ON bus_routes FOR SELECT USING (true);

CREATE POLICY "Anyone can read active journeys" ON journeys FOR SELECT USING (status = 'active');
CREATE POLICY "Drivers can manage their journeys" ON journeys FOR ALL USING (driver_id = auth.uid());

CREATE POLICY "Drivers can read own rewards" ON rewards FOR SELECT USING (driver_id = auth.uid());

CREATE POLICY "Users can read own subscriptions" ON subscriptions FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Anyone can read active ads" ON advertisements FOR SELECT USING (is_active = true);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_buses_driver ON buses(driver_id);
CREATE INDEX idx_journeys_status ON journeys(status);
CREATE INDEX idx_journeys_bus ON journeys(bus_id);
CREATE INDEX idx_journeys_driver ON journeys(driver_id);
CREATE INDEX idx_rewards_driver ON rewards(driver_id);
CREATE INDEX idx_rewards_status ON rewards(status);

-- Insert sample data
INSERT INTO users (email, password_hash, name, phone, user_type, is_verified) VALUES
('driver1@example.com', '$2b$10$example_hash_1', 'Rajesh Kumar', '+91-9876543210', 'driver', true),
('driver2@example.com', '$2b$10$example_hash_2', 'Priya Sharma', '+91-9876543211', 'driver', true),
('passenger1@example.com', '$2b$10$example_hash_3', 'Amit Singh', '+91-9876543212', 'passenger', true);

INSERT INTO routes (route_name, start_location, end_location, estimated_duration, fare) VALUES
('Route 1: City Center to Airport', 'City Center, Chandigarh', 'Chandigarh Airport', 45, 25.00),
('Route 2: Railway Station to IT Park', 'Chandigarh Railway Station', 'IT Park Phase 1', 30, 20.00),
('Route 3: Bus Stand to University', 'Inter State Bus Terminal', 'Panjab University', 25, 15.00);

INSERT INTO buses (bus_number, bus_name, capacity, driver_id) VALUES
('PB-01-1234', 'Punjab Roadways 1', 50, (SELECT id FROM users WHERE email = 'driver1@example.com')),
('PB-01-5678', 'Punjab Roadways 2', 40, (SELECT id FROM users WHERE email = 'driver2@example.com'));

INSERT INTO advertisements (title, description, image_url, target_url, duration) VALUES
('Local Restaurant Ad', 'Best food in town!', 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg', 'https://example.com', 30),
('Shopping Mall Offer', '50% off this weekend!', 'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg', 'https://example.com', 30);