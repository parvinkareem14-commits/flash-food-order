const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0,
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderToken: {
    type: String,
    required: [true, 'Order token is required'],
    unique: true,
    index: true,
    trim: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Register',
    required: [true, 'Customer ID reference is required'],
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
  },
  seatingPreference: {
    type: String,
    enum: ['AC', 'Non-AC'],
    default: 'Non-AC',
  },
  foodPreference: {
    type: String,
    enum: ['Veg', 'Non-Veg'],
    default: 'Veg',
  },
  numberOfMembers: {
    type: Number,
    min: 1,
    default: 1,
  },
  tableNumber: {
    type: Number,
    required: [true, 'Assigned table number is required'],
    min: [1, 'Table number must be at least 1'],
    max: [20, 'Table number cannot exceed 20'],
  },
  items: {
    type: [orderItemSchema],
    validate: {
      validator: function (v) {
        return Array.isArray(v) && v.length > 0;
      },
      message: 'At least one food item must be selected',
    },
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: 0,
  },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered'],
    default: 'Pending',
    index: true,
  },
}, {
  timestamps: true,
  collection: 'orders',
});

module.exports = mongoose.model('Order', orderSchema);
