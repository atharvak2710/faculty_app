/**
 * Leave Controller
 * Manage faculty leave applications
 */
const pool = require('../config/db');

// Get all leaves for a user
const getLeaves = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Get total count
    const totalResult = await pool.query(
      'SELECT COUNT(*) FROM leaves WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(totalResult.rows[0].count);

    // Get leaves with pagination
    const result = await pool.query(
      'SELECT * FROM leaves WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [userId, parseInt(limit), parseInt(offset)]
    );

    res.json({
      success: true,
      data: {
        leaves: result.rows,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Apply for leave
const createLeave = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { start_date, end_date, reason } = req.body;

    // Validate input
    if (!start_date || !end_date || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Start date, end date, and reason are required.',
      });
    }

    // Validate dates
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date.',
      });
    }

    const result = await pool.query(
      'INSERT INTO leaves (user_id, start_date, end_date, reason) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, start_date, end_date, reason]
    );

    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaves, createLeave };
