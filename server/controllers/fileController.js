/**
 * File Controller
 * Handle file uploads, downloads, and deletions
 * Supports both local storage and AWS S3
 */
const pool = require('../config/db');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');

// AWS S3 setup (conditional)
let s3 = null;
if (process.env.STORAGE_MODE === 's3') {
  const AWS = require('aws-sdk');
  s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
    region: process.env.AWS_REGION,
  });
}

// Configure multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// File filter - allow only PDF, JPEG, JPG, PNG
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Upload file
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded.',
      });
    }

    const userId = req.user.id;
    let fileUrl = '';

    if (process.env.STORAGE_MODE === 's3' && s3) {
      // Upload to S3
      const fileContent = fs.readFileSync(req.file.path);
      const s3Key = `uploads/${userId}/${req.file.filename}`;

      const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: s3Key,
        Body: fileContent,
        ContentType: req.file.mimetype,
      };

      const s3Result = await s3.upload(params).promise();
      fileUrl = s3Result.Location;

      // Remove local file after S3 upload
      fs.unlinkSync(req.file.path);
    } else {
      // Local storage URL
      fileUrl = `/uploads/${req.file.filename}`;
    }

    // Save file record to database
    const result = await pool.query(
      'INSERT INTO files (user_id, file_url, file_name, file_type, file_size) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, fileUrl, req.file.originalname, req.file.mimetype, req.file.size]
    );

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Get all files for a user
const getFiles = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const totalResult = await pool.query(
      'SELECT COUNT(*) FROM files WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(totalResult.rows[0].count);

    const result = await pool.query(
      'SELECT * FROM files WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [userId, parseInt(limit), parseInt(offset)]
    );

    res.json({
      success: true,
      data: {
        files: result.rows,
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

// Delete a file
const deleteFile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Get file record
    const fileResult = await pool.query(
      'SELECT * FROM files WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (fileResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    const file = fileResult.rows[0];

    if (process.env.STORAGE_MODE === 's3' && s3) {
      // Delete from S3
      const urlParts = file.file_url.split('/');
      const s3Key = urlParts.slice(3).join('/');

      await s3.deleteObject({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: s3Key,
      }).promise();
    } else {
      // Delete local file
      const filePath = path.join(__dirname, '..', file.file_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete database record
    await pool.query(
      'DELETE FROM files WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    res.json({
      success: true,
      message: 'File deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { upload, uploadFile, getFiles, deleteFile };
