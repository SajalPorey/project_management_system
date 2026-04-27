-- ============================================================
-- Enterprise Project Management System - Database Schema
-- MySQL (raw SQL, no ORM)
-- ============================================================

CREATE DATABASE IF NOT EXISTS dbms_project CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dbms_project;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. DEPARTMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS Departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('employee','manager','hr') NOT NULL DEFAULT 'employee',
    designation   VARCHAR(100),
    department_id INT,
    reports_to    INT,
    phone         VARCHAR(20),
    avatar        VARCHAR(500),
    is_active     TINYINT(1) DEFAULT 1,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_dept  FOREIGN KEY (department_id) REFERENCES Departments(department_id) ON DELETE SET NULL,
    CONSTRAINT fk_users_mgr   FOREIGN KEY (reports_to)    REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_users_email      ON Users(email);
CREATE INDEX idx_users_role       ON Users(role);
CREATE INDEX idx_users_dept       ON Users(department_id);
CREATE INDEX idx_users_reports_to ON Users(reports_to);

-- ============================================================
-- 2.5. CLIENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS Clients (
    client_id      INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(200) NOT NULL,
    contact_person VARCHAR(150),
    email          VARCHAR(200),
    phone          VARCHAR(50),
    address        TEXT,
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 3. PROJECTS
-- ============================================================
CREATE TABLE IF NOT EXISTS Projects (
    project_id   INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(200) NOT NULL,
    description  TEXT,
    version      VARCHAR(50),
    client_id    INT,
    status       ENUM('planning','active','on_hold','completed','cancelled') NOT NULL DEFAULT 'planning',
    priority     ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
    start_date   DATE,
    end_date     DATE,
    budget       DECIMAL(15,2) DEFAULT 0.00,
    manager_id   INT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_projects_manager FOREIGN KEY (manager_id) REFERENCES Users(user_id) ON DELETE SET NULL,
    CONSTRAINT fk_projects_client  FOREIGN KEY (client_id)  REFERENCES Clients(client_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_projects_status     ON Projects(status);
CREATE INDEX idx_projects_manager_id ON Projects(manager_id);
CREATE INDEX idx_projects_client_id  ON Projects(client_id);

-- ============================================================
-- 4. PROJECT MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS Project_Members (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    project_id  INT NOT NULL,
    user_id     INT NOT NULL,
    role        VARCHAR(100) DEFAULT 'member',
    joined_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_project_user (project_id, user_id),
    CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
    CONSTRAINT fk_pm_user    FOREIGN KEY (user_id)    REFERENCES Users(user_id)    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_pm_project_id ON Project_Members(project_id);
CREATE INDEX idx_pm_user_id    ON Project_Members(user_id);

-- ============================================================
-- 5. TASKS
-- ============================================================
CREATE TABLE IF NOT EXISTS Tasks (
    task_id      INT AUTO_INCREMENT PRIMARY KEY,
    project_id   INT NOT NULL,
    title        VARCHAR(300) NOT NULL,
    description  TEXT,
    status       ENUM('todo','in_progress','review','done','cancelled') NOT NULL DEFAULT 'todo',
    priority     ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
    assigned_to  INT,
    due_date     DATE,
    created_by   INT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tasks_project     FOREIGN KEY (project_id)  REFERENCES Projects(project_id) ON DELETE CASCADE,
    CONSTRAINT fk_tasks_assigned_to FOREIGN KEY (assigned_to) REFERENCES Users(user_id)       ON DELETE SET NULL,
    CONSTRAINT fk_tasks_created_by  FOREIGN KEY (created_by)  REFERENCES Users(user_id)       ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_tasks_project_id  ON Tasks(project_id);
CREATE INDEX idx_tasks_assigned_to ON Tasks(assigned_to);
CREATE INDEX idx_tasks_status      ON Tasks(status);

-- ============================================================
-- 6. TASK ASSIGNMENTS (History / many-to-many log)
-- ============================================================
CREATE TABLE IF NOT EXISTS Task_Assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id       INT NOT NULL,
    user_id       INT NOT NULL,
    assigned_by   INT,
    assigned_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ta_task        FOREIGN KEY (task_id)     REFERENCES Tasks(task_id) ON DELETE CASCADE,
    CONSTRAINT fk_ta_user        FOREIGN KEY (user_id)     REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_ta_assigned_by FOREIGN KEY (assigned_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_ta_task_id ON Task_Assignments(task_id);
CREATE INDEX idx_ta_user_id ON Task_Assignments(user_id);

-- ============================================================
-- 7. ATTENDANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS Attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    date          DATE NOT NULL,
    check_in      DATETIME,
    check_out     DATETIME,
    status        ENUM('present','absent','half_day','remote','leave') NOT NULL DEFAULT 'present',
    hours_worked  DECIMAL(4,2) GENERATED ALWAYS AS (
                    CASE WHEN check_out IS NOT NULL AND check_in IS NOT NULL
                         THEN ROUND(TIMESTAMPDIFF(MINUTE, check_in, check_out) / 60.0, 2)
                         ELSE NULL END
                  ) STORED,
    notes         VARCHAR(500),
    UNIQUE KEY uq_attendance_user_date (user_id, date),
    CONSTRAINT fk_att_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_attendance_user_id ON Attendance(user_id);
CREATE INDEX idx_attendance_date    ON Attendance(date);

-- ============================================================
-- 8. LEAVE REQUESTS
-- ============================================================
CREATE TABLE IF NOT EXISTS Leave_Requests (
    leave_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    leave_type    ENUM('casual','sick','earned','unpaid','maternity','paternity') NOT NULL DEFAULT 'casual',
    start_date    DATE NOT NULL,
    end_date      DATE NOT NULL,
    reason        TEXT,
    status        ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    reviewed_by   INT,
    reviewed_at   DATETIME,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lr_user        FOREIGN KEY (user_id)     REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_lr_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_leave_user_id ON Leave_Requests(user_id);
CREATE INDEX idx_leave_status  ON Leave_Requests(status);

-- ============================================================
-- 9. PAYROLL
-- ============================================================
CREATE TABLE IF NOT EXISTS Payroll (
    payroll_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    month         TINYINT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year          YEAR NOT NULL,
    basic_salary  DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    allowances    DECIMAL(12,2) DEFAULT 0.00,
    deductions    DECIMAL(12,2) DEFAULT 0.00,
    net_salary    DECIMAL(12,2) GENERATED ALWAYS AS (basic_salary + allowances - deductions) STORED,
    status        ENUM('pending','paid','held') NOT NULL DEFAULT 'pending',
    paid_at       DATETIME,
    processed_by  INT,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_payroll_user_month_year (user_id, month, year),
    CONSTRAINT fk_payroll_user          FOREIGN KEY (user_id)      REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_payroll_processed_by  FOREIGN KEY (processed_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_payroll_user_id ON Payroll(user_id);

-- ============================================================
-- 10. NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS Notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    title           VARCHAR(300) NOT NULL,
    message         TEXT,
    type            ENUM('task','project','leave','payroll','system','attendance') NOT NULL DEFAULT 'system',
    is_read         TINYINT(1) DEFAULT 0,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_notifications_user_id ON Notifications(user_id);
CREATE INDEX idx_notifications_is_read ON Notifications(is_read);

-- ============================================================
-- 11. AUDIT LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS Audit_Logs (
    log_id     INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT,
    action     VARCHAR(500) NOT NULL,
    entity     VARCHAR(100),
    entity_id  INT,
    metadata   JSON,
    ip_address VARCHAR(50),
    timestamp  DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_audit_user_id   ON Audit_Logs(user_id);
CREATE INDEX idx_audit_timestamp ON Audit_Logs(timestamp);
CREATE INDEX idx_audit_entity    ON Audit_Logs(entity);

-- ============================================================
-- 12. USER REQUESTS (Signup approval & role promotion)
-- ============================================================
CREATE TABLE IF NOT EXISTS User_Requests (
    request_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    request_type  ENUM('signup','role_promotion') NOT NULL DEFAULT 'signup',
    requested_role ENUM('employee','manager','hr') NOT NULL DEFAULT 'employee',
    status        ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    reviewed_by   INT,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_req_user        FOREIGN KEY (user_id)     REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_req_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_req_user_id ON User_Requests(user_id);
CREATE INDEX idx_req_status  ON User_Requests(status);

SET FOREIGN_KEY_CHECKS = 1;
