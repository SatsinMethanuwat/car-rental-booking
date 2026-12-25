const jwt = require('jsonwebtoken');
const User = require('../models/User');

const unauthorized = (res) =>
    res.status(401).json({ success: false, msg: 'Not authorized to access this route' });

exports.protect = async (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

    if (!token) {
        return unauthorized(res);
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);
    } catch (err) {
        return unauthorized(res);
    }

    // The token is valid but the account was deleted
    if (!req.user) {
        return unauthorized(res);
    }
    next();
};

// Grant access to specific roles
exports.authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, msg: `User role ${req.user.role} is not authorized to access this route` });
    }
    next();
};
