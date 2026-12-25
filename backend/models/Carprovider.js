const mongoose = require('mongoose');

const CarproviderSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        unique: true,
        trim: true,
        maxlength: [50, 'Name can not be more than 50 characters']
    },
    
    description: {
        type: String,
        required: [true, "Please add description"],
    },

    picture: {
        type: String,
        required: false,
    },

    address: {
        type: String,
        required: [true,'Please add an address']
    },

    district: {
        type: String,
        required: [true, 'Please add a district']
    },

    province: {
        type: String,
        required: [true, 'Please add a province']
    },

    tel: {
        type: String,
        required: [true, 'Please add provider telephone number']
        
    },

}, {
    // The website uses "id", which is a virtual
    toJSON: { virtuals: true }
});

module.exports = mongoose.model('Carprovider', CarproviderSchema);
