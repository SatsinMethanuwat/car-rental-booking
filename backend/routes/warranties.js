const express = require('express');
const {
    getUserWarranties,
    createWarranty,
} = require('../controllers/warranties');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// Routes for warranty requests
router.route('/')
    .post(protect, createWarranty) // Users submit warranty requests
    .get(protect, getUserWarranties); // Users fetch their own warranty requests

module.exports = router;
