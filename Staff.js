const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
  },
  role: {
    type: String,
    enum: ['staff', 'admin'],
    default: 'staff',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  collection: 'staff',
});

module.exports = mongoose.model('Staff', staffSchema);
