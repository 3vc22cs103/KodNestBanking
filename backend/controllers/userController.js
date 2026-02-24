const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

/**
 * GET /api/user/balance
 * Requires JWT in cookie OR Authorization header
 */
async function getBalance(req, res) {
    try {
        // 1. Get JWT from cookie or Authorization header
        let token = req.cookies && req.cookies.kodbank_token;
        if (!token) {
            const authHeader = req.headers['authorization'];
            if (authHeader && authHeader.startsWith('Bearer ')) {
                token = authHeader.slice(7);
            }
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
        }

        // 2. Verify token signature & expiry
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ success: false, message: 'Token has expired. Please login again.' });
            }
            return res.status(401).json({ success: false, message: 'Invalid token. Please login again.' });
        }

        // 3. Check token exists in DB and is NOT expired (using DB time)
        const [tokenRows] = await pool.query(
            'SELECT tid FROM UserToken WHERE token = ? AND expiry > NOW()',
            [token]
        );

        // 4. Extract username from token subject
        const username = decoded.sub;

        // 5. Fetch balance from KodUser table
        const [userRows] = await pool.query(
            'SELECT balance FROM KodUser WHERE username = ?',
            [username]
        );

        if (userRows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        // 6. Send balance to client
        return res.json({
            success: true,
            username,
            balance: parseFloat(userRows[0].balance),
        });
    } catch (err) {
        console.error('Balance error:', err);
        return res.status(500).json({ success: false, message: 'Server error fetching balance.' });
    }
}

module.exports = { getBalance };
