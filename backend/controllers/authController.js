const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');

/**
 * POST /api/auth/register
 * Body: { uid, username, email, password, phone, role }
 */
async function register(req, res) {
    const { uid, username, email, password, phone, role } = req.body;

    // --- Validation ---
    if (!uid || !username || !email || !password || !phone || !role) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (role !== 'Customer') {
        return res.status(403).json({ success: false, message: 'Only Customer role is allowed during registration.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    try {
        // Check if username or email already exists
        const [existing] = await pool.query(
            'SELECT uid FROM KodUser WHERE username = ? OR email = ?',
            [username, email]
        );
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'Username or email already registered.' });
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert user (default balance = 100000)
        await pool.query(
            'INSERT INTO KodUser (uid, username, email, password, balance, phone, role) VALUES (?, ?, ?, ?, 100000.00, ?, ?)',
            [uid, username, email, hashedPassword, phone, 'Customer']
        );

        return res.status(201).json({ success: true, message: 'Registration successful! Please login.' });
    } catch (err) {
        console.error('Register error:', err);
        return res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
}

module.exports = { register };
