/**
 * Leave Routes
 */
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth');
const { getLeaves, createLeave } = require('../controllers/leaveController');

// All routes require authentication
router.use(authMiddleware);

// GET /api/leaves
router.get('/', getLeaves);

// POST /api/leaves
router.post('/', createLeave);

module.exports = router;
