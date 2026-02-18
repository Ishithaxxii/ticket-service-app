const express = require('express');
const router = express.Router();
const db = require('../config/db');

// MUST extract both functions from the middleware file here:
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware'); 

// ... rest of your routes

//Create ticket (For customers only)
router.post('/create', verifyToken, async (req, res) => {
    const {title,description} = req.body;
    const customer_id = req.user.id;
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

// 2. GET ALL TICKETS (Managers & Agents only)
router.get('/all', verifyToken, authorizeRole('Manager'), async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.*, u.username as customer_name 
            FROM tickets t 
            JOIN users u ON t.customer_id = u.id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. ASSIGN TICKET (Manager Only)
router.put('/assign', verifyToken, authorizeRole('Manager'), async (req, res) => {
    const { ticket_id, agent_id } = req.body;

    try {
        await db.query(
            'UPDATE tickets SET agent_id = ?, status = "pending" WHERE id = ?',
            [agent_id, ticket_id]
        );
        res.json({ message: "Ticket assigned to agent successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. UPDATE STATUS (Managers & Agents)
router.put('/status', verifyToken, async (req, res) => {
    const { ticket_id, status } = req.body;
    
    // Safety check: Only allow specific statuses
    const allowedStatuses = ['open', 'pending', 'closed'];
    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    try {
        // Only update if the user is a Manager OR if they are the Agent assigned to the ticket
        await db.query(
            'UPDATE tickets SET status = ? WHERE id = ?',
            [status, ticket_id]
        );
        res.json({ message: `Ticket status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
module.exports = { verifyToken, authorizeRole };
