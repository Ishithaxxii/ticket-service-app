const express = require('express');
const cors = require('cors');
const db = require('./config/db'); // Points to the db.js we created earlier
require('dotenv').config(); // this is the coniguration file for environment variables
const authRoutes = require('./routes/auth');//
const ticketRoutes = require('./routes/tickets');
const bcrypt = require('bcryptjs');


const app = express(); // to help create the server easily
const PORT = process.env.PORT || 5000;

// Middleware - to run code like authenication, before logic
app.use(cors()); //cors - cross origin resource sharing (middleware)
app.use(express.json());



// ... after app.use(express.json())
app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes); // This "mounts" the file to the /tickets path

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

// Registration Route
app.post('/auth/register', async (req, res) => {
    const { username, password, role } = req.body;

    // 1. Basic Validation
    if (!username || !password || !role) {
        return res.status(400).send("All fields are required");
    }

    try {
        // 2. Check if user already exists
        const [existingUser] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUser.length > 0) {
            return res.status(400).send("Username already taken");
        }

        // 3. Hash the password (Security Best Practice)
        // Never store plain text passwords!
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 4. Insert into MySQL
        const sql = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
        await db.execute(sql, [username, hashedPassword, role]);

        res.status(201).send("User registered successfully");
    } catch (err) {
        console.error(err);
        res.status(500).send("Server error during registration");
    }
});

// const { verifyToken, authorizeRole } = require('./middleware/authMiddleware');

// // Only someone with the 'Manager' role should be able to see this
// app.get('/admin-only', verifyToken, authorizeRole('Manager'), (req, res) => {
//     res.json({ message: "Welcome, Manager. You have access to the secret vault." });
// });


