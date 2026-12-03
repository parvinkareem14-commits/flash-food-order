const Register = require('../models/Register');

// @desc    Register a new customer
// @route   POST /api/register
// @access  Public
const registerCustomer = async (req, res, next) => {
  try {
    const {
      customerName,
      contactNumber,
      seatingPreference,
      foodPreference,
      numberOfMembers,
    } = req.body;

    // Validation
    if (!customerName || !customerName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required',
      });
    }

    if (!contactNumber || !/^[0-9]{10}$/.test(contactNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit contact number',
      });
    }

    if (!['AC', 'Non-AC'].includes(seatingPreference)) {
      return res.status(400).json({
        success: false,
        message: 'Seating preference must be AC or Non-AC',
      });
    }

    if (!['Veg', 'Non-Veg'].includes(foodPreference)) {
      return res.status(400).json({
        success: false,
        message: 'Food preference must be Veg or Non-Veg',
      });
    }

    const membersCount = parseInt(numberOfMembers, 10);
    if (isNaN(membersCount) || membersCount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Number of members must be at least 1',
      });
    }

    const customer = await Register.create({
      customerName: customerName.trim(),
      contactNumber: contactNumber.trim(),
      seatingPreference,
      foodPreference,
      numberOfMembers: membersCount,
    });

    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get customer details by ID
// @route   GET /api/register/:id
// @access  Public
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Register.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer registration not found',
      });
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerCustomer,
  getCustomerById,
};
