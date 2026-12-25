const Booking = require('../models/Booking');
const Carprovider = require('../models/Carprovider');
const User = require('../models/User');
const sendError = require('./sendError');

const MAX_BOOKINGS_PER_USER = 3;
const POINTS_FOR_FREE_RENTAL = 2;

const carproviderFields = { path: 'carprovider', select: 'name address tel' };

const isOwnerOrAdmin = (booking, user) =>
    booking.user.toString() === user.id || user.role === 'admin';

//@desc     Get bookings: your own, or all of them for an admin
//@route    GET /api/v1/bookings
//@route    GET /api/v1/carproviders/:CarproviderId/bookings
//@access   Private
exports.getBookings = async (req, res) => {
    try {
        const filter = {};
        if (req.user.role !== 'admin') {
            filter.user = req.user.id;
        }
        if (req.params.CarproviderId) {
            filter.carprovider = req.params.CarproviderId;
        }
        const bookings = await Booking.find(filter).populate(carproviderFields);
        res.status(200).json({ success: true, count: bookings.length, data: bookings });
    } catch (err) {
        sendError(res, err, 'Cannot find bookings');
    }
};

//@desc     Get single booking
//@route    GET /api/v1/bookings/:id
//@access   Private (owner or admin)
exports.getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate(carproviderFields);

        // Someone else's booking looks the same as a missing one
        if (!booking || !isOwnerOrAdmin(booking, req.user)) {
            return res.status(404).json({ success: false, msg: `No booking with the id of ${req.params.id}` });
        }
        res.status(200).json({ success: true, data: booking });
    } catch (err) {
        sendError(res, err, 'Cannot find booking');
    }
};

//@desc     Add booking
//@route    POST /api/v1/carproviders/:CarproviderId/bookings
//@access   Private
exports.addBooking = async (req, res) => {
    try {
        const carprovider = await Carprovider.findById(req.params.CarproviderId);
        if (!carprovider) {
            return res.status(404).json({ success: false, msg: `No car provider with the id of ${req.params.CarproviderId}` });
        }

        const existing = await Booking.countDocuments({ user: req.user.id });
        if (existing >= MAX_BOOKINGS_PER_USER && req.user.role !== 'admin') {
            return res.status(400).json({ success: false, msg: `You already have ${MAX_BOOKINGS_PER_USER} bookings` });
        }

        const { date, returnDate } = req.body;
        const booking = await Booking.create({
            date,
            returnDate,
            user: req.user.id,
            carprovider: carprovider.id
        });

        // One point per booking
        const user = await User.findByIdAndUpdate(req.user.id, { $inc: { points: 1 } }, { returnDocument: 'after' });

        res.status(201).json({
            success: true,
            data: booking,
            points: user.points,
            freeRentalAvailable: user.points >= POINTS_FOR_FREE_RENTAL
        });
    } catch (err) {
        sendError(res, err, 'Cannot create booking');
    }
};

//@desc     Update booking dates
//@route    PUT /api/v1/bookings/:id
//@access   Private (owner or admin)
exports.updateBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking || !isOwnerOrAdmin(booking, req.user)) {
            return res.status(404).json({ success: false, msg: `No booking with the id of ${req.params.id}` });
        }

        // Only the dates can change, never the owner or the provider
        const { date, returnDate } = req.body;
        if (date !== undefined) booking.date = date;
        if (returnDate !== undefined) booking.returnDate = returnDate;
        await booking.save();

        res.status(200).json({ success: true, data: booking });
    } catch (err) {
        sendError(res, err, 'Cannot update booking');
    }
};

//@desc     Delete booking
//@route    DELETE /api/v1/bookings/:id
//@access   Private (owner or admin)
exports.deleteBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking || !isOwnerOrAdmin(booking, req.user)) {
            return res.status(404).json({ success: false, msg: `No booking with the id of ${req.params.id}` });
        }

        await booking.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        sendError(res, err, 'Cannot delete booking');
    }
};

//@desc     Rent a car for free with points
//@route    POST /api/v1/carproviders/:CarproviderId/bookings/free-rental
//@access   Private
exports.freeRental = async (req, res) => {
    try {
        const carprovider = await Carprovider.findById(req.params.CarproviderId);
        if (!carprovider) {
            return res.status(404).json({ success: false, msg: `No car provider with the id of ${req.params.CarproviderId}` });
        }

        const { date, returnDate } = req.body;
        const booking = new Booking({
            date,
            returnDate,
            user: req.user.id,
            carprovider: carprovider.id,
            isFreeRental: true
        });
        await booking.validate();

        // Check and spend the points in one step, so two requests cannot both use them
        const user = await User.findOneAndUpdate(
            { _id: req.user.id, points: { $gte: POINTS_FOR_FREE_RENTAL } },
            { $inc: { points: -POINTS_FOR_FREE_RENTAL } },
            { returnDocument: 'after' }
        );
        if (!user) {
            return res.status(400).json({ success: false, msg: `You need ${POINTS_FOR_FREE_RENTAL} points to rent a car for free` });
        }

        await booking.save();
        res.status(201).json({ success: true, data: booking, points: user.points });
    } catch (err) {
        sendError(res, err, 'Cannot create free rental');
    }
};
