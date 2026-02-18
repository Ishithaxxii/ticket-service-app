const express = require('express');
const cors = require('cors');
const db = require('./config/db'); // Points to the db.js we created earlier
require('dotenv').config(); // this is the coniguration file for environment variables
const authRoutes = require('./routes/auth');//
const ticketRoutes = require('./routes/tickets');


const app = express(); // to help create the server easily
const PORT = process.env.PORT || 5000;

// Middleware - to run code like authenication, before logic
app.use(cors()); //cors - cross origin resource sharing (middleware)
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);

// TEST API (/health)
app.get('/health', async (req, res) => {
    try {
        // Query the DB to ensure connection is live
        await db.query('SELECT 1');
        res.status(200).json({
            status: 'UP',
            database: 'DATABASE IS CONNECTED',
            timestamp: new Date()
        });
    } catch (err) {
        res.status(500).json({
            status: 'DOWN',
            database: 'ERROR -- CAN"T CONNECT TO DATABASE',
            error: err.message
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

const { verifyToken } = require('./middleware/authMiddleware');
app.get('/protected', verifyToken, (req, res) => {
    res.json({ message: "You are logged in!", user: req.user });
});



// const { verifyToken, authorizeRole } = require('./middleware/authMiddleware');

// // Only someone with the 'Manager' role should be able to see this
// app.get('/admin-only', verifyToken, authorizeRole('Manager'), (req, res) => {
//     res.json({ message: "Welcome, Manager. You have access to the secret vault." });
// });

