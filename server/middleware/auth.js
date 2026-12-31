const jwt = require('jsonwebtoken');
const Users = require('../models/Users');

const TOKEN_LIFETIME = '7d';

const createToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: TOKEN_LIFETIME });

// Loads the signed-in user into req.user, or answers 401.
// maxAge also retires tokens issued before expiry was added.
const requireUser = async (req, res, next) => {
    let userId;
    try {
        const token = req.headers.authorization?.split(' ')[1];
        userId = jwt.verify(token, process.env.JWT_SECRET, { maxAge: TOKEN_LIFETIME }).id;
    } catch {
        return res.status(401).json({ error: 'Please sign in' });
    }

    try {
        req.user = await Users.findById(userId);
    } catch (err) {
        return next(err);
    }
    if (!req.user) return res.status(401).json({ error: 'Please sign in' });
    next();
};

const requireSelf = (req, res, next) => {
    if (req.user.id !== req.params.id) return res.status(403).json({ error: 'Not allowed' });
    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Not allowed' });
    next();
};

module.exports = { createToken, requireUser, requireSelf, requireAdmin };
