const Warranty = require('../models/Warranty');
const Booking = require('../models/Booking');
const sendError = require('./sendError');

//@desc     Get the logged-in user's warranty requests
//@route    GET /api/v1/warranties
//@access   Private
exports.getUserWarranties = async (req, res) => {
    try {
        const warranties = await Warranty.find({ userId: req.user.id });
        res.status(200).json({ success: true, count: warranties.length, data: warranties });
    } catch (err) {
        sendError(res, err, 'Cannot find warranties');
    }
};

//@desc     Create a warranty request for one of your own bookings
//@route    POST /api/v1/warranties
//@access   Private
exports.createWarranty = async (req, res) => {
    try {
        const { bookingId, type, description } = req.body;

        const booking = await Booking.findById(bookingId);
        if (!booking || booking.user.toString() !== req.user.id) {
            return res.status(404).json({ success: false, msg: 'No such booking' });
        }

        const warranty = await Warranty.create({ userId: req.user.id, bookingId, type, description });
        res.status(201).json({ success: true, data: warranty });
    } catch (err) {
        sendError(res, err, 'Cannot create warranty');
    }
};
