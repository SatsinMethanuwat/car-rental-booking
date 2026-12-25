const Carprovider = require('../models/Carprovider');
const Booking = require('../models/Booking');
const sendError = require('./sendError');

const MAX_PAGE_SIZE = 100;

const notFound = (res, id) =>
    res.status(404).json({ success: false, msg: `No car provider with the id of ${id}` });

//@desc     Get car providers, with filtering, sorting and pagination
//@route    GET /api/v1/carproviders
//@access   Public
exports.getCarproviders = async (req, res) => {
    try {
        const { select, sort, page: pageParam, limit: limitParam, ...filters } = req.query;

        // ?field[gte]=x becomes { field: { $gte: x } }
        const filter = JSON.parse(
            JSON.stringify(filters).replace(/"(gt|gte|lt|lte|in)":/g, (_, op) => `"$${op}":`)
        );

        const page = Math.max(parseInt(pageParam, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(limitParam, 10) || 25, 1), MAX_PAGE_SIZE);

        const query = Carprovider.find(filter)
            .sort(sort ? String(sort).split(',').join(' ') : 'name')
            .skip((page - 1) * limit)
            .limit(limit);
        if (select) {
            query.select(String(select).split(',').join(' '));
        }

        const [carproviders, total] = await Promise.all([query, Carprovider.countDocuments(filter)]);

        const pagination = {};
        if (page * limit < total) pagination.next = { page: page + 1, limit };
        if (page > 1) pagination.prev = { page: page - 1, limit };

        res.status(200).json({ success: true, count: carproviders.length, total, pagination, data: carproviders });
    } catch (err) {
        sendError(res, err, 'Cannot find car providers');
    }
};

//@desc     Get single car provider
//@route    GET /api/v1/carproviders/:id
//@access   Public
exports.getCarprovider = async (req, res) => {
    try {
        const carprovider = await Carprovider.findById(req.params.id);
        if (!carprovider) return notFound(res, req.params.id);
        res.status(200).json({ success: true, data: carprovider });
    } catch (err) {
        sendError(res, err, 'Cannot find car provider');
    }
};

//@desc     Create car provider
//@route    POST /api/v1/carproviders
//@access   Admin
exports.createCarprovider = async (req, res) => {
    try {
        const carprovider = await Carprovider.create(req.body);
        res.status(201).json({ success: true, data: carprovider });
    } catch (err) {
        sendError(res, err, 'Cannot create car provider');
    }
};

//@desc     Update car provider
//@route    PUT /api/v1/carproviders/:id
//@access   Admin
exports.updateCarprovider = async (req, res) => {
    try {
        const carprovider = await Carprovider.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true
        });
        if (!carprovider) return notFound(res, req.params.id);
        res.status(200).json({ success: true, data: carprovider });
    } catch (err) {
        sendError(res, err, 'Cannot update car provider');
    }
};

//@desc     Delete car provider and its bookings
//@route    DELETE /api/v1/carproviders/:id
//@access   Admin
exports.deleteCarprovider = async (req, res) => {
    try {
        const carprovider = await Carprovider.findByIdAndDelete(req.params.id);
        if (!carprovider) return notFound(res, req.params.id);

        // The field name must match the schema: with strictQuery, a wrong name is
        // dropped from the filter and deleteMany would remove every booking
        await Booking.deleteMany({ carprovider: carprovider.id });

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        sendError(res, err, 'Cannot delete car provider');
    }
};
