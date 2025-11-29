-- Supabase Schema for Visitor Monitoring System
-- This SQL should be executed in the Supabase SQL Editor
-- It creates all necessary tables with PostgreSQL syntax

-- 1. Users Table (Admin/Staff Login)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  token VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_token ON users(token);

-- 2. Offices Table (Departments/Faculties)
CREATE TABLE IF NOT EXISTS offices (
  id SERIAL PRIMARY KEY,
  department VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_offices_department ON offices(department);

-- 3. Professors Table (Faculty Members)
CREATE TABLE IF NOT EXISTS professors (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  middle_name VARCHAR(255),
  birth_date DATE,
  phone VARCHAR(20),
  email VARCHAR(255),
  position VARCHAR(255),
  department INTEGER REFERENCES offices(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_professors_email ON professors(email);
CREATE INDEX IF NOT EXISTS idx_professors_department ON professors(department);
CREATE INDEX IF NOT EXISTS idx_professors_phone ON professors(phone);

-- 4. Visitors Data Table (Visitor Information)
CREATE TABLE IF NOT EXISTS visitorsdata (
  id SERIAL PRIMARY KEY,
  visitorsID VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(255),
  middle_name VARCHAR(255),
  last_name VARCHAR(255),
  suffix VARCHAR(50),
  gender VARCHAR(50),
  birth_date DATE,
  purpose_of_visit VARCHAR(500),
  faculty_to_visit TEXT, -- Stored as JSON array string
  address VARCHAR(500),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_visitorsdata_visitorsID ON visitorsdata(visitorsID);
CREATE INDEX IF NOT EXISTS idx_visitorsdata_created_at ON visitorsdata(created_at);
CREATE INDEX IF NOT EXISTS idx_visitorsdata_phone ON visitorsdata(phone);

-- 5. Visitors Log Table (Check-in/Check-out Tracking)
CREATE TABLE IF NOT EXISTS visitorslog (
  logid SERIAL PRIMARY KEY,
  visitorsID VARCHAR(255) NOT NULL REFERENCES visitorsdata(visitorsID) ON DELETE CASCADE,
  timeIn TIME,
  timeOut TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for faster lookups and joins
CREATE INDEX IF NOT EXISTS idx_visitorslog_visitorsID ON visitorslog(visitorsID);
CREATE INDEX IF NOT EXISTS idx_visitorslog_created_at ON visitorslog(created_at);
CREATE INDEX IF NOT EXISTS idx_visitorslog_timein_timeout ON visitorslog(timeIn, timeOut);

-- ============================================================
-- OPTIONAL: Enable Row Level Security (RLS) for Security
-- Uncomment if you want to add authentication-based access control
-- ============================================================

-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE offices ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE professors ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE visitorsdata ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE visitorslog ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Create Initial Admin User (Optional)
-- Replace 'admin' and 'password_hash' with your actual values
-- ============================================================

-- Note: You must hash the password using bcrypt (minimum 10 rounds)
-- Use Node.js to generate: 
-- const bcrypt = require('bcrypt');
-- bcrypt.hash('yourpassword', 10).then(hash => console.log(hash));

-- INSERT INTO users (username, password) VALUES ('admin', '$2b$10$YOUR_BCRYPT_HASHED_PASSWORD_HERE');

-- ============================================================
-- Helpful Views (Optional)
-- ============================================================

-- View combining visitor data with their logs
CREATE OR REPLACE VIEW visitor_check_ins AS
SELECT 
  vd.id,
  vd.visitorsID,
  vd.first_name,
  vd.middle_name,
  vd.last_name,
  vd.phone,
  vd.purpose_of_visit,
  vd.faculty_to_visit,
  vl.logid,
  vl.timeIn,
  vl.timeOut,
  vl.created_at as check_in_date
FROM visitorsdata vd
LEFT JOIN visitorslog vl ON vd.visitorsID = vl.visitorsID
ORDER BY vl.created_at DESC;

-- View for daily visitor statistics
CREATE OR REPLACE VIEW daily_visitor_stats AS
SELECT 
  DATE(vl.created_at) as visit_date,
  COUNT(DISTINCT vl.visitorsID) as total_visitors,
  COUNT(DISTINCT CASE WHEN vl.timeOut IS NOT NULL THEN vl.visitorsID END) as checked_out_visitors
FROM visitorslog vl
GROUP BY DATE(vl.created_at)
ORDER BY visit_date DESC;

-- ============================================================
-- Migration Notes
-- ============================================================
-- 1. Column names match the existing MySQL schema
-- 2. Timestamps are automatically managed
-- 3. Foreign keys are set with ON DELETE CASCADE/SET NULL
-- 4. JSON data (faculty_to_visit) is stored as TEXT
-- 5. All primary tables have indexes on frequently queried columns
-- 6. Row Level Security (RLS) is optional - uncomment if needed
-- 7. Default timezone in Supabase is UTC
