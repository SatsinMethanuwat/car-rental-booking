const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: [true, 'Please choose a pick-up date']
    },

    returnDate: {
        type: Date,
        required: [true, 'Please choose a return date'],
        validate: {
            validator: function (value) {
                return !this.date || value >= this.date;
            },
            message: 'The return date cannot be before the pick-up date'
        }
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    carprovider: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Carprovider',
        required: true
    },

    isFreeRental: {
        type: Boolean,
        default: false
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Check the return date again when only the pick-up date changes
BookingSchema.pre('validate', function () {
    if (this.isModified('date')) this.markModified('returnDate');
});

module.exports = mongoose.model('Booking', BookingSchema);
