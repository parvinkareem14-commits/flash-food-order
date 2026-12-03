const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 1024, // Starting at 1024 so first token generated will be ORD-1025
  },
});

module.exports = mongoose.model('Counter', counterSchema);
