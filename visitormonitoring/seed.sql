-- Visitor Monitoring System - Database Seeding Script
-- Run this in Supabase SQL Editor to populate sample data

-- ============================================================
-- 1. Seed Offices Table
-- ============================================================

INSERT INTO offices (department) VALUES
  ('College of Engineering'),
  ('College of Liberal Arts'),
  ('College of Science'),
  ('College of Business Administration'),
  ('College of Education'),
  ('College of Law')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 2. Seed Professors Table
-- ============================================================

INSERT INTO professors (first_name, middle_name, last_name, birth_date, phone, email, position, department) VALUES
  ('Juan', 'Rafael', 'Santos', '1975-03-15', '09171234567', 'juan.santos@university.edu', 'Professor', 1),
  ('Maria', 'Louisa', 'Cruz', '1980-07-22', '09175554321', 'maria.cruz@university.edu', 'Associate Professor', 1),
  ('Jose', 'Rizal', 'Dela Cruz', '1978-11-08', '09179876543', 'jose.delacruz@university.edu', 'Assistant Professor', 2),
  ('Ana', 'Marie', 'Lopez', '1985-05-30', '09171112222', 'ana.lopez@university.edu', 'Lecturer', 3),
  ('Pedro', 'Francisco', 'Reyes', '1972-12-12', '09173333444', 'pedro.reyes@university.edu', 'Professor', 4),
  ('Isabel', 'Rose', 'Garcia', '1982-08-19', '09176666777', 'isabel.garcia@university.edu', 'Senior Lecturer', 5),
  ('Carlos', 'Miguel', 'Torres', '1979-04-28', '09178888999', 'carlos.torres@university.edu', 'Associate Professor', 6)
ON CONFLICT DO NOTHING;

-- ============================================================
-- 3. Seed Visitors Data Table
-- ============================================================

INSERT INTO visitorsdata (visitors_id, first_name, middle_name, last_name, suffix, gender, birth_date, purpose_of_visit, faculty_to_visit, address, phone) VALUES
  ('VIS-20251129-001', 'Robert', 'James', 'Johnson', NULL, 'Male', '1990-06-15', 'Academic Consultation', '[1, 2]', '123 Main St, City, State 12345', '09501234567'),
  ('VIS-20251129-002', 'Angela', 'Marie', 'Smith', NULL, 'Female', '1988-09-22', 'Research Discussion', '[3]', '456 Oak Ave, Town, State 54321', '09509876543'),
  ('VIS-20251129-003', 'Michael', 'David', 'Brown', NULL, 'Male', '1995-01-10', 'Job Interview', '[4]', '789 Pine Rd, Village, State 99999', '09555555555'),
  ('VIS-20251129-004', 'Sarah', 'Elizabeth', 'Davis', NULL, 'Female', '1992-12-03', 'Course Enrollment', '[1]', '321 Elm St, District, State 11111', '09501111222'),
  ('VIS-20251129-005', 'James', 'Anthony', 'Wilson', NULL, 'Male', '1987-07-17', 'Alumni Visit', '[5, 6]', '654 Maple Dr, County, State 22222', '09502222333')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 4. Seed Visitor Logs Table
-- ============================================================

INSERT INTO visitorslog (visitors_id, time_in, time_out) VALUES
  ('VIS-20251129-001', '09:30:00', '11:45:00'),
  ('VIS-20251129-002', '10:15:00', '12:30:00'),
  ('VIS-20251129-003', '14:00:00', NULL),
  ('VIS-20251129-004', '08:45:00', '09:15:00'),
  ('VIS-20251129-005', '13:30:00', '15:20:00')
ON CONFLICT DO NOTHING;

-- ============================================================
-- Verification Queries - Run these to verify data was seeded
-- ============================================================

-- Check Offices
SELECT COUNT(*) as office_count FROM offices;

-- Check Professors
SELECT COUNT(*) as professor_count FROM professors;

-- Check Visitors
SELECT COUNT(*) as visitor_count FROM visitorsdata;

-- Check Visitor Logs
SELECT COUNT(*) as log_count FROM visitorslog;

-- Show all offices
SELECT id, department, created_at FROM offices ORDER BY id;

-- Show all professors with their departments
SELECT 
  p.id,
  p.first_name,
  p.last_name,
  p.email,
  p.position,
  o.department
FROM professors p
LEFT JOIN offices o ON p.department = o.id
ORDER BY p.id;

-- Show all visitors with their check-in/check-out status
SELECT 
  v.visitorsID,
  v.first_name,
  v.last_name,
  v.purpose_of_visit,
  l.timeIn,
  l.timeOut,
  l.created_at
FROM visitorsdata v
LEFT JOIN visitorslog l ON v.visitorsID = l.visitorsID
ORDER BY l.created_at DESC;
