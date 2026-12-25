const express = require('express');
const { getCarproviders, getCarprovider, createCarprovider, updateCarprovider, deleteCarprovider } = require('../controllers/carproviders');
const bookingRouter = require('./bookings');

const router = express.Router();

const {protect, authorize} = require('../middleware/auth');

// Re-route into other resource routers
router.use('/:CarproviderId/bookings', bookingRouter);

router.route('/').get(getCarproviders).post(protect, authorize('admin'), createCarprovider);
router.route('/:id').get(getCarprovider).put(protect, authorize('admin'), updateCarprovider).delete(protect, authorize('admin'), deleteCarprovider);

module.exports = router;