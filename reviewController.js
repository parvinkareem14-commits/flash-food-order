const Review = require('../models/Review');

// @desc    Submit a new customer review
// @route   POST /api/reviews
// @access  Public
const createReview = async (req, res, next) => {
  try {
    const { customerName, orderToken, rating, feedback } = req.body;

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required',
      });
    }

    const numericRating = Number(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5 stars',
      });
    }

    if (!feedback || !feedback.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide feedback comments',
      });
    }

    const review = await Review.create({
      customerName: customerName.trim(),
      orderToken: orderToken ? orderToken.trim().toUpperCase() : '',
      rating: numericRating,
      feedback: feedback.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted successfully.',
      data: review,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all reviews
// @route   GET /api/reviews
// @access  Public (also used by admin dashboard)
const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReview,
  getReviews,
};
