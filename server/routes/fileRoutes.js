/**
 * File Routes
 */
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth');
const { upload, uploadFile, getFiles, deleteFile } = require('../controllers/fileController');

// All routes require authentication
router.use(authMiddleware);

// POST /api/files/upload
router.post('/upload', upload.single('file'), uploadFile);

// GET /api/files
router.get('/', getFiles);

// DELETE /api/files/:id
router.delete('/:id', deleteFile);

module.exports = router;
