const Counter = require('../models/Counter');
const Order = require('../models/Order');

/**
 * Concurrency-safe atomic order token generator.
 * Ensures initial sequence starts at 1024 so first token is ORD-1025.
 * Uses atomic findOneAndUpdate with $inc on Counter collection.
 * Includes collision check to guarantee uniqueness.
 */
async function generateOrderToken() {
  let isUnique = false;
  let token = '';
  let attempts = 0;
  const maxAttempts = 10;

  // Ensure counter document exists with initial sequence 1024
  const existingCounter = await Counter.findById('orderToken');
  if (!existingCounter) {
    try {
      await Counter.create({ _id: 'orderToken', seq: 1024 });
    } catch (err) {
      // If another process created it concurrently, ignore duplicate key error
    }
  }

  while (!isUnique && attempts < maxAttempts) {
    attempts++;

    // Atomically increment counter
    const counter = await Counter.findOneAndUpdate(
      { _id: 'orderToken' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    // Format token e.g. ORD-1025, ORD-1026
    token = `ORD-${counter.seq}`;

    // Verify uniqueness against existing orders
    const existingOrder = await Order.findOne({ orderToken: token });
    if (!existingOrder) {
      isUnique = true;
    }
  }

  if (!isUnique) {
    throw new Error('Failed to generate a unique order token after multiple attempts.');
  }

  return token;
}

module.exports = generateOrderToken;
