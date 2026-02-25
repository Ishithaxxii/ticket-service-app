const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

// --- 1. CUSTOMER: Create a new ticket ---
router.post('/create', verifyToken, async (req, res) => {
    const { title, description } = req.body;
    const customer_id = req.user.id; // Extracted from JWT

    try {
        await db.query(
            'INSERT INTO tickets (title, description, customer_id, status) VALUES (?, ?, ?, ?)',
            [title, description, customer_id, 'open']
        );
        res.status(201).json({ message: "Ticket created successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- 2. CUSTOMER: View only my own tickets ---
router.get('/my-tickets', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM tickets WHERE customer_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Error fetching your tickets" });
    }
});

// --- 3. MANAGER: View ALL tickets in the system ---
router.get('/admin/all', verifyToken, authorizeRole('Manager'), async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.*, u.username as customer_name, a.username as agent_name
            FROM tickets t
            JOIN users u ON t.customer_id = u.id
            LEFT JOIN users a ON t.agent_id = a.id
            ORDER BY t.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Error fetching all tickets" });
    }
});

// --- 4. MANAGER: Assign a ticket to an agent ---
router.put('/assign', verifyToken, authorizeRole('Manager'), async (req, res) => {
    const { ticket_id, agent_id } = req.body;
    try {
        await db.query(
            'UPDATE tickets SET agent_id = ?, status = "pending" WHERE id = ?',
            [agent_id, ticket_id]
        );
        res.json({ message: "Ticket assigned successfully" });
    } catch (err) {
        res.status(500).json({ error: "Assignment failed" });
    }
});

// --- 5. AGENT/MANAGER: Update status (Open/Pending/Closed) ---
router.put('/status', verifyToken, async (req, res) => {
    const { ticket_id, status } = req.body;
    try {
        await db.query('UPDATE tickets SET status = ? WHERE id = ?', [status, ticket_id]);
        res.json({ message: "Status updated" });
    } catch (err) {
        res.status(500).json({ error: "Update failed" });
    }
});

module.exports = router; // THIS IS THE MOST IMPORTANT LINE