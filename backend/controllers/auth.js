const User = require('../models/User');
const sendError = require('./sendError');

const sendTokenResponse = (user, statusCode, res) => {
    res.status(statusCode).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: user.getSignedJwtToken()
    });
};

//@desc    Register user
//@route   POST /api/v1/auth/register
//@access  Public
exports.register = async (req, res) => {
    try {
        // "role" is ignored on purpose: a new account is always a normal user
        const { name, phonenum, email, password } = req.body;
        const user = await User.create({ name, phonenum, email, password });
        sendTokenResponse(user, 201, res);
    } catch (err) {
        sendError(res, err, 'Cannot register');
    }
};

//@desc    Login user
//@route   POST /api/v1/auth/login
//@access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ success: false, msg: 'Please provide email and password' });
        }

        const user = await User.findOne({ email }).select('+password');

        // Same answer for both cases, so nobody can find out which emails exist
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, msg: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        sendError(res, err, 'Cannot log in');
    }
};

//@desc    Get current logged in user
//@route   GET /api/v1/auth/me
//@access  Private
exports.getMe = (req, res) => {
    res.status(200).json({ success: true, data: req.user });
};
