const jwt = require('jsonwebtoken');
const Staff = require('../models/Staff');

const protectStaff = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided for staff route.',
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'flash_restaurant_jwt_secret_key_2026';
    const decoded = jwt.verify(token, secret);

    const staffMember = await Staff.findById(decoded.id).select('-password');
    if (!staffMember) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Staff user no longer exists.',
      });
    }

    req.staff = staffMember;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired staff authentication token.',
    });
  }
};

module.exports = { protectStaff };
