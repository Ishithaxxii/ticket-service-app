const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(403).json({ error: "Access Denied" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; // This adds {id, role} to the request
        next();
    } catch (err) {
        res.status(401).json({ error: "Invalid Token" });
    }
};

const authorizeRole = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ error: `Requires ${role} role` });
        }
        next();
    };
};

module.exports = { verifyToken, authorizeRole };