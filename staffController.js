const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Staff = require('../models/Staff');
const Order = require('../models/Order');

// Generate JWT token helper
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'flash_restaurant_jwt_secret_key_2026',
    { expiresIn: '8h' }
  );
};

// @desc    Staff / Admin login
// @route   POST /api/staff/login
// @access  Public
const staffLogin = async (req, res, next) => {
  try {
    const { identifier, password } = req.body; // identifier can be username or email

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both username/email and password',
      });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();

    // Find staff by username OR email
    const staff = await Staff.findOne({
      $or: [{ username: cleanIdentifier }, { email: cleanIdentifier }],
    });

    if (!staff) {
      return res.status(401).json({
        success: false,
        message: 'Invalid staff credentials',
      });
    }

    // Compare bcrypt hashed password
    const isMatch = await bcrypt.compare(password, staff.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid staff credentials',
      });
    }

    const token = generateToken(staff._id, staff.role);

    return res.status(200).json({
      success: true,
      message: 'Staff login successful',
      token,
      staff: {
        id: staff._id,
        username: staff.username,
        email: staff.email,
        role: staff.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard summary statistics
// @route   GET /api/staff/dashboard
// @access  Private (Staff only)
const getDashboardStats = async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });
    const confirmedOrders = await Order.countDocuments({ orderStatus: 'Confirmed' });
    const preparingOrders = await Order.countDocuments({ orderStatus: 'Preparing' });
    const readyOrders = await Order.countDocuments({ orderStatus: 'Ready' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });

    return res.status(200).json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        confirmedOrders,
        preparingOrders,
        readyOrders,
        deliveredOrders,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all orders with filtering, searching, and sorting
// @route   GET /api/staff/orders
// @access  Private (Staff only)
const getOrders = async (req, res, next) => {
  try {
    const { status, search, sort = 'latest' } = req.query;

    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (search) {
      const cleanSearch = search.trim();
      query.$or = [
        { orderToken: { $regex: cleanSearch, $options: 'i' } },
        { customerName: { $regex: cleanSearch, $options: 'i' } },
        { contactNumber: { $regex: cleanSearch, $options: 'i' } },
      ];
    }

    const sortOptions = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const orders = await Order.find(query).sort(sortOptions);

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Search and verify order by token for Staff Verification
// @route   GET /api/staff/orders/token/:token
// @access  Private (Staff only)
const verifyOrderByToken = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'Order token is required',
      });
    }

    const cleanToken = rawToken.trim().toUpperCase();
    const order = await Order.findOne({ orderToken: cleanToken });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Invalid Order Token',
      });
    }

    // Check if already delivered
    const isDelivered = order.orderStatus === 'Delivered';

    return res.status(200).json({
      success: true,
      data: order,
      isDelivered,
      deliveredWarning: isDelivered ? 'This Order Has Already Been Delivered' : null,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update order status
// @route   PATCH /api/staff/orders/:id/status
// @access  Private (Staff only)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newStatus } = req.body;

    const validStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Check if order was already delivered
    if (order.orderStatus === 'Delivered') {
      return res.status(400).json({
        success: false,
        message: 'This Order Has Already Been Delivered. No further status changes are permitted.',
      });
    }

    order.orderStatus = newStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status successfully updated to ${newStatus}`,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  staffLogin,
  getDashboardStats,
  getOrders,
  verifyOrderByToken,
  updateOrderStatus,
};
