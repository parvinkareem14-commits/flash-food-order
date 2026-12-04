const Order = require('../models/Order');

/**
 * Assigns a table number between 1 and 20.
 * Prioritizes unoccupied tables by checking active orders
 * (Pending, Confirmed, Preparing, Ready).
 */
async function assignTable() {
  const activeStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready'];
  
  // Find all active orders and extract their table numbers
  const activeOrders = await Order.find({ orderStatus: { $in: activeStatuses } }).select('tableNumber');
  const occupiedTables = new Set(activeOrders.map(o => o.tableNumber));

  // Determine available tables from 1 to 20
  const availableTables = [];
  for (let i = 1; i <= 20; i++) {
    if (!occupiedTables.has(i)) {
      availableTables.push(i);
    }
  }

  if (availableTables.length > 0) {
    // Pick the first available table (or random among available)
    const randomIndex = Math.floor(Math.random() * availableTables.length);
    return availableTables[randomIndex];
  }

  // Fallback if all 20 tables have active orders
  return Math.floor(Math.random() * 20) + 1;
}

module.exports = assignTable;
