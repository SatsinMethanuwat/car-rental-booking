const express = require('express');
const { getBookings, getBooking, addBooking, updateBooking, deleteBooking, freeRental } = require('../controllers/bookings');
const { protect } = require('../middleware/auth');

// mergeParams gives access to :CarproviderId when mounted under /carproviders/:CarproviderId/bookings
const router = express.Router({ mergeParams: true });

router.use(protect);

router.route('/').get(getBookings).post(addBooking);
router.post('/free-rental', freeRental);
router.route('/:id').get(getBooking).put(updateBooking).delete(deleteBooking);

module.exports = router;
