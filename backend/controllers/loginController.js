const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');
require('dotenv').config();

/**
 * POST /api/auth/login
 * Body: { username, password }
 */
async function login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    try {
        // 1. Get user from DB
        const [rows] = await pool.query(
            'SELECT uid, username, password, role FROM KodUser WHERE username = ?',
            [username]
        );

        if (rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        const user = rows[0];

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        // 3. Generate JWT token
        //    Subject = username, Claim = role
        const expirySeconds = 3600; // 1 hour
        const token = jwt.sign(
            { role: user.role },           // claim
            process.env.JWT_SECRET,
            {
                subject: user.username,      // subject = username
                expiresIn: expirySeconds,
            }
        );

        // 4. Store token in UserToken table
        const tid = uuidv4();
        // Use DB time for consistency
        await pool.query(
            'INSERT INTO UserToken (tid, token, uid, expiry) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
            [tid, token, user.uid]
        );

        // 5. Send token in HttpOnly cookie + response
        res.cookie('kodbank_token', token, {
            httpOnly: true,
            secure: true,        // Required for SameSite=None
            sameSite: 'none',    // Critical for cross-origin local testing
            maxAge: expirySeconds * 1000,
        });

        return res.json({ success: true, message: 'Login successful!', token });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Server error during login.' });
    }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
    res.clearCookie('kodbank_token');
    return res.json({ success: true, message: 'Logged out successfully.' });
}

module.exports = { login, logout };
