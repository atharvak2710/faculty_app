/**
 * Task Controller
 * CRUD operations for faculty tasks with search and pagination
 */
const pool = require('../config/db');

// Get all tasks for a user (with filters, search, pagination)
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM tasks WHERE user_id = $1';
    let countQuery = 'SELECT COUNT(*) FROM tasks WHERE user_id = $1';
    const params = [userId];
    const countParams = [userId];
    let paramIndex = 2;

    // Filter by status
    if (status && status !== 'all') {
      query += ` AND status = $${paramIndex}`;
      countQuery += ` AND status = $${paramIndex}`;
      params.push(status);
      countParams.push(status);
      paramIndex++;
    }

    // Search by title or description
    if (search) {
      query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      countQuery += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count
    const totalResult = await pool.query(countQuery, countParams);
    const total = parseInt(totalResult.rows[0].count);

    // Add ordering and pagination
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: {
        tasks: result.rows,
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

// Create a new task
const createTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, description, deadline } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required.',
      });
    }

    const result = await pool.query(
      'INSERT INTO tasks (user_id, title, description, deadline) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, title, description || null, deadline || null]
    );

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Update a task (mark complete/incomplete, edit details)
const updateTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, description, deadline, status } = req.body;

    // Check task belongs to user
    const existing = await pool.query(
      'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    const task = existing.rows[0];
    const result = await pool.query(
      `UPDATE tasks SET 
        title = $1, description = $2, deadline = $3, status = $4 
       WHERE id = $5 AND user_id = $6 RETURNING *`,
      [
        title || task.title,
        description !== undefined ? description : task.description,
        deadline || task.deadline,
        status || task.status,
        id,
        userId,
      ]
    );

    res.json({
      success: true,
      message: 'Task updated successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Delete a task
const deleteTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
