const express = require('express');
const centerInfo = require('../data/center');

const router = express.Router();

// GET /api/center - Lấy thông tin trung tâm tin học
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: centerInfo
  });
});

module.exports = router;
