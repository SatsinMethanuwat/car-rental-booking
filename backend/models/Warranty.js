const mongoose = require("mongoose");

// Define Warranty Schema
const WarrantySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  }, // The user making the request
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: true,
  }, // Related booking
  type: { type: String, enum: ["Health", "Car Accident"], required: true }, // Warranty type
  description: { type: String, required: true }, // Explanation of the incident
  createdAt: { type: Date, default: Date.now }, // Timestamp
});

module.exports = mongoose.model("Warranty", WarrantySchema);
