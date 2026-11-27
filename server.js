// ============================================
//   HOSPITAL MANAGEMENT SYSTEM - BACKEND
//   server.js  |  Node.js + Express + MySQL
// ============================================

const express    = require('express');
const mysql      = require('mysql2');
const cors       = require('cors');
const bodyParser = require('body-parser');
const path       = require('path');

const app  = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ── MySQL Connection ──────────────────────────
const db = mysql.createConnection({
    host:     'localhost',
    user:     'root',        // Change to your MySQL username
    password: 'cseaiml2026',            // Change to your MySQL password
    database: 'hospital_db'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Database connection FAILED:', err.message);
        process.exit(1);
    }
    console.log('');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║   HOSPITAL MANAGEMENT SYSTEM             ║');
    console.log('╠══════════════════════════════════════════╣');
    console.log('║  ✅  Server is RUNNING on port 3000      ║');
    console.log('║  ✅  Database is CONNECTED successfully  ║');
    console.log('║  🌐  Open: http://localhost:3000         ║');
    console.log('╚══════════════════════════════════════════╝');
    console.log('');
});

// ============================================
//  AUTH ROUTES
// ============================================

// POST /api/login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(sql, [username, password], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length > 0) {
            const user = results[0];
            res.json({ success: true, user: { id: user.id, username: user.username, role: user.role, full_name: user.full_name } });
        } else {
            res.json({ success: false, message: 'Invalid username or password' });
        }
    });
});

// ============================================
//  DASHBOARD STATS
// ============================================

// GET /api/dashboard
app.get('/api/dashboard', (req, res) => {
    const queries = {
        patients:     'SELECT COUNT(*) as count FROM patients',
        doctors:      'SELECT COUNT(*) as count FROM doctors WHERE status="Active"',
        appointments: 'SELECT COUNT(*) as count FROM appointments WHERE appointment_date = CURDATE()',
        revenue:      'SELECT COALESCE(SUM(total_amount),0) as total FROM billing WHERE payment_status="Paid"'
    };

    let stats = {};
    let completed = 0;
    const keys = Object.keys(queries);

    keys.forEach(key => {
        db.query(queries[key], (err, results) => {
            if (!err) stats[key] = results[0].count || results[0].total || 0;
            completed++;
            if (completed === keys.length) res.json({ success: true, stats });
        });
    });
});

// ============================================
//  PATIENT ROUTES
// ============================================

// GET all patients
app.get('/api/patients', (req, res) => {
    db.query('SELECT * FROM patients ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, patients: results });
    });
});

// GET single patient
app.get('/api/patients/:id', (req, res) => {
    db.query('SELECT * FROM patients WHERE patient_id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ success: false });
        if (results.length === 0) return res.json({ success: false, message: 'Patient not found' });
        res.json({ success: true, patient: results[0] });
    });
});

// POST add new patient
app.post('/api/patients', (req, res) => {
    const { name, age, gender, blood_group, phone, email, address, emergency_contact } = req.body;
    const sql = `INSERT INTO patients (name, age, gender, blood_group, phone, email, address, emergency_contact)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(sql, [name, age, gender, blood_group, phone, email, address, emergency_contact], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Patient registered successfully!', patient_id: result.insertId });
    });
});

// PUT update patient
app.put('/api/patients/:id', (req, res) => {
    const { name, age, gender, blood_group, phone, email, address, emergency_contact } = req.body;
    const sql = `UPDATE patients SET name=?, age=?, gender=?, blood_group=?, phone=?, email=?, address=?, emergency_contact=?
                 WHERE patient_id=?`;
    db.query(sql, [name, age, gender, blood_group, phone, email, address, emergency_contact, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Patient updated successfully!' });
    });
});

// DELETE patient
app.delete('/api/patients/:id', (req, res) => {
    db.query('DELETE FROM patients WHERE patient_id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Patient deleted successfully!' });
    });
});

// GET search patients
app.get('/api/patients/search/:query', (req, res) => {
    const q = `%${req.params.query}%`;
    const sql = `SELECT * FROM patients WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? ORDER BY created_at DESC`;
    db.query(sql, [q, q, q], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, patients: results });
    });
});

// ============================================
//  DOCTOR ROUTES
// ============================================

// GET all doctors
app.get('/api/doctors', (req, res) => {
    db.query('SELECT * FROM doctors ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, doctors: results });
    });
});

// POST add doctor
app.post('/api/doctors', (req, res) => {
    const { name, specialization, phone, email, experience, available_days, fees, status } = req.body;
    const sql = `INSERT INTO doctors (name, specialization, phone, email, experience, available_days, fees, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(sql, [name, specialization, phone, email, experience, available_days, fees, status || 'Active'], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Doctor added successfully!', doctor_id: result.insertId });
    });
});

// PUT update doctor
app.put('/api/doctors/:id', (req, res) => {
    const { name, specialization, phone, email, experience, available_days, fees, status } = req.body;
    const sql = `UPDATE doctors SET name=?, specialization=?, phone=?, email=?, experience=?, available_days=?, fees=?, status=?
                 WHERE doctor_id=?`;
    db.query(sql, [name, specialization, phone, email, experience, available_days, fees, status, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Doctor updated successfully!' });
    });
});

// DELETE doctor
app.delete('/api/doctors/:id', (req, res) => {
    db.query('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Doctor deleted successfully!' });
    });
});

// ============================================
//  APPOINTMENT ROUTES
// ============================================

// GET all appointments with patient and doctor names
app.get('/api/appointments', (req, res) => {
    const sql = `SELECT a.*, p.name AS patient_name, d.name AS doctor_name, d.specialization
                 FROM appointments a
                 JOIN patients p ON a.patient_id = p.patient_id
                 JOIN doctors  d ON a.doctor_id  = d.doctor_id
                 ORDER BY a.appointment_date DESC, a.appointment_time ASC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, appointments: results });
    });
});

// POST book appointment
app.post('/api/appointments', (req, res) => {
    const { patient_id, doctor_id, appointment_date, appointment_time, reason } = req.body;
    const sql = `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason)
                 VALUES (?, ?, ?, ?, ?)`;
    db.query(sql, [patient_id, doctor_id, appointment_date, appointment_time, reason], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Appointment booked successfully!', appointment_id: result.insertId });
    });
});

// PUT update appointment status
app.put('/api/appointments/:id', (req, res) => {
    const { status } = req.body;
    db.query('UPDATE appointments SET status=? WHERE appointment_id=?', [status, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Appointment status updated!' });
    });
});

// DELETE appointment
app.delete('/api/appointments/:id', (req, res) => {
    db.query('DELETE FROM appointments WHERE appointment_id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Appointment cancelled!' });
    });
});

// ============================================
//  BILLING ROUTES
// ============================================

// GET all bills with patient name
app.get('/api/billing', (req, res) => {
    const sql = `SELECT b.*, p.name AS patient_name
                 FROM billing b
                 JOIN patients p ON b.patient_id = p.patient_id
                 ORDER BY b.created_at DESC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, bills: results });
    });
});

// POST create bill
app.post('/api/billing', (req, res) => {
    const { patient_id, appointment_id, consultation_fee, medicine_charge, test_charge, total_amount, payment_status, payment_mode } = req.body;
    const sql = `INSERT INTO billing (patient_id, appointment_id, consultation_fee, medicine_charge, test_charge, total_amount, payment_status, payment_mode)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(sql, [patient_id, appointment_id || null, consultation_fee, medicine_charge, test_charge, total_amount, payment_status, payment_mode], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Bill created successfully!', bill_id: result.insertId });
    });
});

// PUT update payment status
app.put('/api/billing/:id', (req, res) => {
    const { payment_status } = req.body;
    db.query('UPDATE billing SET payment_status=? WHERE bill_id=?', [payment_status, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Payment status updated!' });
    });
});

// ============================================
//  MEDICAL RECORDS
// ============================================

app.get('/api/records/:patient_id', (req, res) => {
    const sql = `SELECT mr.*, d.name AS doctor_name, d.specialization
                 FROM medical_records mr
                 JOIN doctors d ON mr.doctor_id = d.doctor_id
                 WHERE mr.patient_id = ?
                 ORDER BY mr.visit_date DESC`;
    db.query(sql, [req.params.patient_id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, records: results });
    });
});

app.post('/api/records', (req, res) => {
    const { patient_id, doctor_id, diagnosis, prescription, notes } = req.body;
    const sql = `INSERT INTO medical_records (patient_id, doctor_id, diagnosis, prescription, notes) VALUES (?,?,?,?,?)`;
    db.query(sql, [patient_id, doctor_id, diagnosis, prescription, notes], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: 'Medical record added!', record_id: result.insertId });
    });
});

// ── Serve index.html for all other routes ─────
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start Server ──────────────────────────────
app.listen(PORT, () => {});