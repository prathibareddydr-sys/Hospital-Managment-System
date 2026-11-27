-- ============================================
--   HOSPITAL MANAGEMENT SYSTEM - DATABASE
--   Run this file in MySQL terminal:
--   mysql -u root -p < database.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

-- ============================================
-- TABLE 1: USERS (Login Credentials)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    role ENUM('admin', 'doctor', 'receptionist') NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE 2: PATIENTS
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    blood_group VARCHAR(5),
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    emergency_contact VARCHAR(15),
    registered_date DATE DEFAULT (CURRENT_DATE),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE 3: DOCTORS
-- ============================================
CREATE TABLE IF NOT EXISTS doctors (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(100),
    experience INT,
    available_days VARCHAR(100),
    fees DECIMAL(10,2) DEFAULT 500.00,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE 4: APPOINTMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason TEXT,
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE
);

-- ============================================
-- TABLE 5: BILLING
-- ============================================
CREATE TABLE IF NOT EXISTS billing (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    appointment_id INT,
    consultation_fee DECIMAL(10,2) DEFAULT 0,
    medicine_charge DECIMAL(10,2) DEFAULT 0,
    test_charge DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('Paid', 'Pending', 'Partial') DEFAULT 'Pending',
    payment_mode ENUM('Cash', 'Card', 'UPI', 'Insurance') DEFAULT 'Cash',
    bill_date DATE DEFAULT (CURRENT_DATE),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
);

-- ============================================
-- TABLE 6: MEDICAL RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS medical_records (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    diagnosis TEXT,
    prescription TEXT,
    notes TEXT,
    visit_date DATE DEFAULT (CURRENT_DATE),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE
);

-- ============================================
-- INSERT SAMPLE DATA
-- ============================================

-- LOGIN CREDENTIALS
-- Username: admin    | Password: admin123    | Role: Admin
-- Username: drpatel  | Password: doctor123   | Role: Doctor
-- Username: reception| Password: recep123    | Role: Receptionist
-- Username: drshah   | Password: shah456     | Role: Doctor
-- Username: superuser| Password: super999    | Role: Admin

INSERT INTO users (username, password, role, full_name) VALUES
('admin',      'admin123',    'admin',         'Admin User'),
('drpatel',    'doctor123',   'doctor',        'Dr. Ramesh Patel'),
('reception',  'recep123',    'receptionist',  'Priya Sharma'),
('drshah',     'shah456',     'doctor',        'Dr. Neha Shah'),
('superuser',  'super999',    'admin',         'Super Administrator');

-- SAMPLE DOCTORS
INSERT INTO doctors (name, specialization, phone, email, experience, available_days, fees, status) VALUES
('Dr. Ramesh Patel',    'Cardiologist',     '9876543210', 'rpatel@hospital.com',    15, 'Mon-Fri', 1500.00, 'Active'),
('Dr. Neha Shah',       'Dermatologist',    '9876543211', 'nshah@hospital.com',     8,  'Mon-Sat', 800.00,  'Active'),
('Dr. Arjun Mehta',     'Orthopedic',       '9876543212', 'amehta@hospital.com',    12, 'Tue-Sat', 1200.00, 'Active'),
('Dr. Sunita Verma',    'Gynecologist',     '9876543213', 'sverma@hospital.com',    10, 'Mon-Fri', 1000.00, 'Active'),
('Dr. Vikram Joshi',    'Neurologist',      '9876543214', 'vjoshi@hospital.com',    18, 'Mon-Thu', 2000.00, 'Active'),
('Dr. Kavita Rao',      'Pediatrician',     '9876543215', 'krao@hospital.com',      6,  'Mon-Sat', 700.00,  'Active'),
('Dr. Suresh Gupta',    'General Physician','9876543216', 'sgupta@hospital.com',    20, 'Mon-Sat', 500.00,  'Active');

-- SAMPLE PATIENTS
INSERT INTO patients (name, age, gender, blood_group, phone, email, address, emergency_contact) VALUES
('Amit Sharma',      35, 'Male',   'B+',  '9812345678', 'amit.sharma@gmail.com',   'A-12, Ankleshwar, Gujarat',     '9812345679'),
('Pooja Desai',      28, 'Female', 'O+',  '9823456789', 'pooja.desai@gmail.com',   '23, Gandhi Nagar, Surat',       '9823456780'),
('Ravi Kumar',       45, 'Male',   'A+',  '9834567890', 'ravi.kumar@gmail.com',    '56, MG Road, Vadodara',         '9834567891'),
('Meena Patel',      32, 'Female', 'AB+', '9845678901', 'meena.patel@gmail.com',   '78, Ring Road, Bharuch',        '9845678902'),
('Sunil Verma',      55, 'Male',   'O-',  '9856789012', 'sunil.verma@gmail.com',   '90, Station Road, Ahmedabad',   '9856789013'),
('Anita Singh',      40, 'Female', 'B-',  '9867890123', 'anita.singh@gmail.com',   '34, Park Street, Rajkot',       '9867890124'),
('Deepak Yadav',     29, 'Male',   'A-',  '9878901234', 'deepak.yadav@gmail.com',  '67, Lake View, Gandhinagar',    '9878901235');

-- SAMPLE APPOINTMENTS
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES
(1, 1, CURDATE(), '10:00:00', 'Chest pain and shortness of breath', 'Scheduled'),
(2, 2, CURDATE(), '11:00:00', 'Skin rash and itching', 'Scheduled'),
(3, 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:30:00', 'Knee pain', 'Scheduled'),
(4, 4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '02:00:00', 'Regular checkup', 'Scheduled'),
(5, 5, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '10:30:00', 'Headache and dizziness', 'Completed'),
(6, 6, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '03:00:00', 'Child vaccination', 'Completed'),
(7, 7, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '04:30:00', 'Fever and cold', 'Completed');

-- SAMPLE BILLS
INSERT INTO billing (patient_id, appointment_id, consultation_fee, medicine_charge, test_charge, total_amount, payment_status, payment_mode) VALUES
(5, 5, 2000.00, 450.00, 800.00,  3250.00, 'Paid',    'Card'),
(6, 6, 700.00,  300.00, 200.00,  1200.00, 'Paid',    'Cash'),
(7, 7, 500.00,  150.00, 0.00,     650.00, 'Paid',    'UPI'),
(1, 1, 1500.00, 0.00,   500.00,  2000.00, 'Pending', 'Cash'),
(2, 2, 800.00,  0.00,   0.00,     800.00, 'Pending', 'Cash');

-- SAMPLE MEDICAL RECORDS
INSERT INTO medical_records (patient_id, doctor_id, diagnosis, prescription, notes, visit_date) VALUES
(5, 5, 'Migraine', 'Sumatriptan 50mg, Rest, Hydration', 'Patient should avoid bright lights and loud sounds', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(6, 6, 'Common Cold', 'Paracetamol 500mg, Cetrizine 10mg', 'Keep child warm and hydrated', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
(7, 7, 'Viral Fever', 'Dolo 650, Vitamin C', 'Follow up in 3 days if fever persists', DATE_SUB(CURDATE(), INTERVAL 3 DAY));

-- Confirm setup
SELECT 'DATABASE SETUP COMPLETE!' AS Status;
SELECT 'Tables Created: users, patients, doctors, appointments, billing, medical_records' AS Info;
SELECT CONCAT('Total Users: ', COUNT(*)) AS Users FROM users;
SELECT CONCAT('Total Patients: ', COUNT(*)) AS Patients FROM patients;
SELECT CONCAT('Total Doctors: ', COUNT(*)) AS Doctors FROM doctors;