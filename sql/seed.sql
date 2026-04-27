-- ============================================================
-- Enterprise Project Management System - Seed Data
-- ============================================================
USE dbms_project;

-- Departments
INSERT INTO Departments (name, description) VALUES
('Engineering',    'Software and systems engineering team'),
('Product',        'Product design and management team'),
('Human Resources','HR and people operations'),
('Finance',        'Finance and accounting team'),
('Marketing',      'Marketing and growth team');

-- Clients
INSERT INTO Clients (name, contact_person, email, phone, address) VALUES
('Acme Corp', 'Alice Smith', 'alice@acme.com', '+1-555-0001', '123 Acme St'),
('TechLogix', 'Bob Jones', 'bob@techlogix.com', '+1-555-0002', '456 Tech Ave'),
('GlobalNet', 'Charlie Brown', 'charlie@globalnet.com', '+1-555-0003', '789 Net Blvd');

-- Users (passwords: all are "Password@123" hashed with bcrypt)
-- Hash generated externally: $2b$10$...
-- We use a placeholder bcrypt hash here — seed script sets a known password
INSERT INTO Users (name, email, password_hash, role, designation, department_id, reports_to, phone) VALUES
-- HR (User 1)
('Sarah Mitchell',  'hr@company.com',       '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'hr',       'HR Manager',              3, NULL, '+1-555-0101'),
-- Managers (Users 2, 3)
('David Chen',      'manager@company.com',  '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'manager',  'Engineering Manager',     1, NULL, '+1-555-0102'),
('Priya Sharma',    'manager2@company.com', '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'manager',  'Product Manager',         2, NULL, '+1-555-0103'),
-- Employees (Users 4-10)
('Alex Johnson',    'emp1@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'Architect',               1, 2, '+1-555-0104'),
('Maria Garcia',    'emp2@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'Senior Software Engineer',1, 2, '+1-555-0105'),
('James Wilson',    'emp3@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'UI/UX Designer',          2, 3, '+1-555-0106'),
('Emma Brown',      'emp4@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'Junior Software Engineer',1, 4, '+1-555-0107'),
('Liam Taylor',     'emp5@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'QA Engineer',             2, 3, '+1-555-0108'),
('Sophia Lee',      'emp6@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'Financial Analyst',       4, NULL, '+1-555-0109'),
('Noah Martinez',   'emp7@company.com',     '$2b$10$2o4NcCHP8MnlWU12fZrOYeFhI3/zcJMVxZ0WJx4Fgkql7oq.ilFsm', 'employee', 'Marketing Specialist',    5, NULL, '+1-555-0110');

-- Projects
INSERT INTO Projects (name, description, version, client_id, status, priority, start_date, end_date, budget, manager_id) VALUES
('E-Commerce Platform Rewrite',   'Full rewrite of legacy e-commerce system',         'v2.0', 1, 'active',    'critical', '2026-01-10', '2026-06-30', 250000.00, 2),
('Mobile App v3.0',               'Next-gen mobile application with AI features',      'v3.0', 2, 'active',    'high',     '2026-02-01', '2026-08-31', 180000.00, 2),
('HR Portal Modernization',       'Upgrading HR self-service portal',                 'v1.1', 1, 'planning',  'medium',   '2026-04-01', '2026-09-30', 80000.00,  3),
('Data Analytics Dashboard',      'Real-time business intelligence platform',          'v1.0', 3, 'active',    'high',     '2026-03-15', '2026-07-15', 120000.00, 3),
('Customer Support AI Bot',       'AI-powered support ticket system',                 'v1.5', 2, 'completed', 'medium',   '2025-10-01', '2026-01-31', 60000.00,  2),
('Infrastructure Migration',      'Move all services to Kubernetes',                  'v1.0', 3, 'on_hold',   'critical', '2026-05-01', '2026-12-31', 300000.00, 2);

-- Project Members
INSERT INTO Project_Members (project_id, user_id, role) VALUES
(1, 2, 'manager'), (1, 4, 'developer'), (1, 5, 'developer'), (1, 7, 'tester'),
(2, 2, 'manager'), (2, 4, 'developer'), (2, 8, 'designer'),
(3, 3, 'manager'), (3, 6, 'developer'), (3, 9, 'analyst'),
(4, 3, 'manager'), (4, 6, 'developer'), (4, 8, 'analyst'),
(5, 2, 'manager'), (5, 5, 'developer'), (5, 7, 'tester'),
(6, 2, 'manager'), (6, 4, 'developer'), (6, 10, 'devops');

-- Tasks
INSERT INTO Tasks (project_id, title, description, status, priority, assigned_to, due_date, created_by) VALUES
-- Project 1
(1, 'Set up microservices architecture',       'Design and implement service mesh',             'done',        'critical', 4, '2026-02-28', 2),
(1, 'Build product catalog API',               'REST API for product listing and search',       'done',        'high',     4, '2026-03-15', 2),
(1, 'Implement shopping cart service',         'Cart + session management',                     'in_progress', 'high',     5, '2026-04-30', 2),
(1, 'Payment gateway integration',             'Stripe + PayPal integration',                  'in_progress', 'critical', 7, '2026-05-15', 2),
(1, 'Frontend checkout flow',                  'React checkout with validation',               'todo',        'high',     5, '2026-05-30', 2),
(1, 'Performance testing suite',               'Load tests using k6',                          'todo',        'medium',   7, '2026-06-15', 2),
-- Project 2
(2, 'Authentication module',                   'Biometric + OAuth2',                           'done',        'critical', 4, '2026-02-28', 2),
(2, 'AI recommendation engine',                'ML model integration for product suggestions',  'in_progress', 'high',     4, '2026-05-31', 2),
(2, 'Push notifications',                      'FCM + APNs integration',                       'todo',        'medium',   8, '2026-06-30', 2),
-- Project 3
(3, 'Leave management module',                 'Self-service leave application',               'todo',        'high',     6, '2026-06-30', 3),
(3, 'Payroll view for employees',              'Salary slip download feature',                 'todo',        'medium',   6, '2026-07-31', 3),
-- Project 4
(4, 'KPI dashboard design',                    'Wireframes and UI components',                 'done',        'high',     8, '2026-04-01', 3),
(4, 'Real-time data pipeline',                 'Kafka + ElasticSearch integration',            'in_progress', 'critical', 6, '2026-05-31', 3),
(4, 'Report export feature',                   'PDF and Excel export',                         'todo',        'medium',   9, '2026-06-30', 3);

-- Task Assignments (history log)
INSERT INTO Task_Assignments (task_id, user_id, assigned_by, assigned_at) VALUES
(1, 4, 2, '2026-01-11 09:00:00'),
(2, 4, 2, '2026-01-15 10:00:00'),
(3, 5, 2, '2026-02-01 09:30:00'),
(4, 7, 2, '2026-02-15 11:00:00'),
(5, 5, 2, '2026-03-01 09:00:00'),
(6, 7, 2, '2026-03-10 14:00:00'),
(7, 4, 2, '2026-02-01 09:00:00'),
(8, 4, 2, '2026-03-01 10:00:00'),
(9, 8, 2, '2026-04-01 09:00:00'),
(10, 6, 3, '2026-04-02 09:00:00'),
(11, 6, 3, '2026-04-02 09:30:00'),
(12, 8, 3, '2026-03-16 10:00:00'),
(13, 6, 3, '2026-03-20 11:00:00'),
(14, 9, 3, '2026-04-01 09:00:00');

-- Attendance (last 30 days for users 4-10)
INSERT INTO Attendance (user_id, date, check_in, check_out, status) VALUES
(4, '2026-04-01', '2026-04-01 09:02:00', '2026-04-01 18:05:00', 'present'),
(4, '2026-04-02', '2026-04-02 08:55:00', '2026-04-02 18:00:00', 'present'),
(4, '2026-04-03', '2026-04-03 09:10:00', '2026-04-03 18:10:00', 'present'),
(4, '2026-04-07', '2026-04-07 09:00:00', '2026-04-07 18:00:00', 'present'),
(4, '2026-04-08', '2026-04-08 09:05:00', '2026-04-08 13:00:00', 'half_day'),
(4, '2026-04-09', '2026-04-09 09:00:00', '2026-04-09 18:00:00', 'present'),
(5, '2026-04-01', '2026-04-01 09:15:00', '2026-04-01 18:15:00', 'present'),
(5, '2026-04-02', '2026-04-02 09:00:00', '2026-04-02 18:00:00', 'present'),
(5, '2026-04-03', NULL,                   NULL,                   'absent'),
(5, '2026-04-07', '2026-04-07 09:20:00', '2026-04-07 18:00:00', 'present'),
(6, '2026-04-01', '2026-04-01 08:45:00', '2026-04-01 17:45:00', 'present'),
(6, '2026-04-02', '2026-04-02 09:00:00', '2026-04-02 18:00:00', 'present'),
(6, '2026-04-07', '2026-04-07 09:00:00', '2026-04-07 18:00:00', 'remote'),
(7, '2026-04-01', '2026-04-01 09:30:00', '2026-04-01 18:30:00', 'present'),
(7, '2026-04-02', '2026-04-02 09:00:00', '2026-04-02 18:00:00', 'present'),
(8, '2026-04-01', '2026-04-01 09:00:00', '2026-04-01 18:00:00', 'present'),
(8, '2026-04-02', '2026-04-02 09:00:00', '2026-04-02 18:00:00', 'present'),
(9, '2026-04-01', '2026-04-01 09:00:00', '2026-04-01 18:00:00', 'present'),
(10, '2026-04-01', '2026-04-01 09:00:00', '2026-04-01 18:00:00', 'present');

-- Leave Requests
INSERT INTO Leave_Requests (user_id, leave_type, start_date, end_date, reason, status, reviewed_by, reviewed_at) VALUES
(4, 'casual',   '2026-04-10', '2026-04-11', 'Personal work',             'approved', 2, '2026-04-09 10:00:00'),
(5, 'sick',     '2026-04-03', '2026-04-03', 'Fever and cold',            'approved', 2, '2026-04-03 08:00:00'),
(7, 'earned',   '2026-04-21', '2026-04-25', 'Family vacation',           'pending',  NULL, NULL),
(8, 'casual',   '2026-04-28', '2026-04-28', 'Personal appointment',      'pending',  NULL, NULL),
(6, 'maternity','2026-05-01', '2026-07-31', 'Maternity leave',           'approved', 1,    '2026-04-20 11:00:00'),
(9, 'sick',     '2026-04-15', '2026-04-16', 'Medical procedure',        'rejected', 2,    '2026-04-14 09:00:00');

-- Payroll
INSERT INTO Payroll (user_id, month, year, basic_salary, allowances, deductions, status, paid_at, processed_by) VALUES
-- March 2026
(4,  3, 2026, 85000.00, 12000.00, 8500.00, 'paid', '2026-04-01 10:00:00', 1),
(5,  3, 2026, 78000.00, 10000.00, 7800.00, 'paid', '2026-04-01 10:00:00', 1),
(6,  3, 2026, 92000.00, 15000.00, 9200.00, 'paid', '2026-04-01 10:00:00', 1),
(7,  3, 2026, 72000.00,  8000.00, 7200.00, 'paid', '2026-04-01 10:00:00', 1),
(8,  3, 2026, 95000.00, 18000.00, 9500.00, 'paid', '2026-04-01 10:00:00', 1),
(9,  3, 2026, 110000.00,20000.00,11000.00, 'paid', '2026-04-01 10:00:00', 1),
(10, 3, 2026, 88000.00, 14000.00, 8800.00, 'paid', '2026-04-01 10:00:00', 1),
(2,  3, 2026, 150000.00,25000.00,15000.00, 'paid', '2026-04-01 10:00:00', 1),
(3,  3, 2026, 145000.00,25000.00,14500.00, 'paid', '2026-04-01 10:00:00', 1),
-- April 2026 (pending)
(4,  4, 2026, 85000.00, 12000.00, 8500.00, 'pending', NULL, NULL),
(5,  4, 2026, 78000.00, 10000.00, 7800.00, 'pending', NULL, NULL),
(6,  4, 2026, 92000.00, 15000.00, 9200.00, 'pending', NULL, NULL),
(7,  4, 2026, 72000.00,  8000.00, 7200.00, 'pending', NULL, NULL),
(8,  4, 2026, 95000.00, 18000.00, 9500.00, 'pending', NULL, NULL),
(9,  4, 2026, 110000.00,20000.00,11000.00, 'pending', NULL, NULL),
(10, 4, 2026, 88000.00, 14000.00, 8800.00, 'pending', NULL, NULL);

-- Notifications
INSERT INTO Notifications (user_id, title, message, type, is_read) VALUES
(4, 'Task Assigned',        'You have been assigned "Implement shopping cart service"', 'task',      0),
(4, 'Leave Approved',       'Your casual leave for Apr 10-11 has been approved',        'leave',     0),
(5, 'Task Update',          'Shopping cart task is due in 5 days',                      'task',      0),
(7, 'Leave Pending',        'Your earned leave request is under review',                'leave',     1),
(6, 'Payroll Processed',    'Your March 2026 salary has been credited',                 'payroll',   0),
(2, 'New Leave Request',    'Emma Brown has applied for casual leave',                  'leave',     0),
(1, 'New Employee',         'System initialized with seed data',                        'system',    1);

-- Audit Logs
INSERT INTO Audit_Logs (user_id, action, entity, entity_id, ip_address) VALUES
(1, 'USER_LOGIN',            'Users',         1,  '127.0.0.1'),
(2, 'PROJECT_CREATED',       'Projects',      1,  '127.0.0.1'),
(2, 'TASK_ASSIGNED',         'Tasks',         3,  '127.0.0.1'),
(1, 'PAYROLL_PROCESSED',     'Payroll',       1,  '127.0.0.1'),
(2, 'LEAVE_APPROVED',        'Leave_Requests',1,  '127.0.0.1');
