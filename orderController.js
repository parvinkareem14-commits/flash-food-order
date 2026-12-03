const Order = require('../models/Order');
const Register = require('../models/Register');
const generateOrderToken = require('../utils/generateOrderToken');
const assignTable = require('../utils/assignTable');

// Official Menu Pricing Reference (20 Items)
const MENU_ITEMS = {
  'Burger': 120,
  'Pizza': 250,
  'Cupcake': 80,
  'Doughnut': 70,
  'French Fries': 100,
  'Green Salad': 90,
  'Hot Chocolate': 130,
  'Ice Cream': 80,
  'Pasta': 180,
  'Sandwich': 110,
  'Garlic Bread': 90,
  'Chicken Wings': 220,
  'Paneer Tikka Wrap': 140,
  'Veggie Spring Rolls': 110,
  'Margherita Pizza': 210,
  'White Sauce Penne': 190,
  'Caesar Salad': 130,
  'Cold Coffee with Ice Cream': 120,
  'Chocolate Brownie': 100,
  'Mango Smoothie': 110,
};

// @desc    Create a new order
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res, next) => {
  try {
    const { customerId, items } = req.body;

    if (!customerId) {
      return res.status(400).json({
        success: false,
        message: 'Customer ID is required to place an order',
      });
    }

    // Verify registered customer exists
    const customer = await Register.findById(customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Registered customer record not found. Please register first.',
      });
    }

    // Verify items array
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one food item must be selected',
      });
    }

    // Validate and calculate item subtotals and total
    let computedTotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const { name, quantity } = item;
      const qty = parseInt(quantity, 10);

      if (!name || isNaN(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity or name for item: ${name}`,
        });
      }

      // Use verified menu price or fallback to item.price if matched
      const price = MENU_ITEMS[name] || item.price;
      if (!price || price <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid item or price for: ${name}`,
        });
      }

      const subtotal = price * qty;
      computedTotal += subtotal;

      validatedItems.push({
        name,
        price,
        quantity: qty,
        subtotal,
      });
    }

    // Concurrency-safe atomic token generation
    const orderToken = await generateOrderToken();

    // Assign table number (1 to 20) with active occupancy checking
    const tableNumber = await assignTable();

    // Create order document
    const order = await Order.create({
      orderToken,
      customerId: customer._id,
      customerName: customer.customerName,
      contactNumber: customer.contactNumber,
      seatingPreference: customer.seatingPreference,
      foodPreference: customer.foodPreference,
      numberOfMembers: customer.numberOfMembers,
      tableNumber,
      items: validatedItems,
      totalAmount: computedTotal,
      orderStatus: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully! Present your token to staff upon arrival.',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get order details by order token
// @route   GET /api/orders/token/:token
// @access  Public
const getOrderByToken = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an order token',
      });
    }

    const order = await Order.findOne({
      orderToken: rawToken.trim().toUpperCase(),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Invalid Order Token. No matching order found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all orders for a specific customer
// @route   GET /api/orders/customer/:customerId
// @access  Public
const getCustomerOrders = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const orders = await Order.find({ customerId }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all menu items and prices
// @route   GET /api/orders/menu
// @access  Public
const getMenu = (req, res) => {
  const menuList = Object.entries(MENU_ITEMS).map(([name, price]) => ({
    name,
    price,
  }));
  res.status(200).json({
    success: true,
    data: menuList,
  });
};

module.exports = {
  createOrder,
  getOrderByToken,
  getCustomerOrders,
  getMenu,
};
