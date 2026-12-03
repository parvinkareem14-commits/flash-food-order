const mongoose = require('mongoose');

const registerSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
    match: [/^[0-9]{10}$/, 'Contact number must be exactly 10 digits'],
    trim: true,
  },
  seatingPreference: {
    type: String,
    required: [true, 'Seating preference is required'],
    enum: {
      values: ['AC', 'Non-AC'],
      message: 'Seating preference must be either AC or Non-AC',
    },
  },
  foodPreference: {
    type: String,
    required: [true, 'Food preference is required'],
    enum: {
      values: ['Veg', 'Non-Veg'],
      message: 'Food preference must be either Veg or Non-Veg',
    },
  },
  numberOfMembers: {
    type: Number,
    required: [true, 'Number of members is required'],
    min: [1, 'Number of members must be at least 1'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Register', registerSchema, 'registers');
