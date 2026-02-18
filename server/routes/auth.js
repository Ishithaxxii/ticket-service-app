const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// REGISTER (Customers Only)
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Hashing the paswword to prevent security issues
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // 3 is the ID for 'Customer'
        await db.query(
            'INSERT INTO users (username, password, role_id) VALUES (?, ?, ?)',
            [username, hashedPassword, 3] 
        );

        res.status(201).json({ message: "User registered successfully" }); // status(201) --> Created
    } catch (err) {
        res.status(500).json({ error: "Registration failed. Username might be taken." });  // status(500) --> Server Error
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Joining user and roles table to find the role of the user logging in
        const [users] = await db.query(
            'SELECT u.*, r.name as role FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?', 
            [username]
        );

        if (users.length === 0) return res.status(404).json({ error: "User not found" }); // status(404) --> Not found

        const user = users[0];
        //Comparing the password with the password with the hashed password in the database
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });  // status(401) --> Unauthorised

        // Creating and issuing the token (JWT)
        const token = jwt.sign(
            { id: user.id, role: user.role },//data that will be locked inside the token
            process.env.JWT_SECRET, //This signature key will only be known by the server
            { expiresIn: '1d' }//This means the user will automatically be logged out after 1 day
                                //  and will have to log in again to get a new token
        );

        res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
        //Final Verification message to the user that they have successfully logged in                             
    } catch (err) {
        res.status(500).json({ error: err.message });// status(500) --> Server Error
    }
});

module.exports = router;