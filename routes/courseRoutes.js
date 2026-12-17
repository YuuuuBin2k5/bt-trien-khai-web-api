const express = require('express');
const courses = require('../data/courses');

const router = express.Router();

/**
 * Phân tích tham số lọc trạng thái mở lớp từ query string.
 * Hỗ trợ: ?status=true|false, ?open=true|false, ?isOpen=true|false, ?onlyOpen=true|false
 */
function parseStatusFilter(query) {
  const raw =
    query.status ??
    query.open ??
    query.isOpen ??
    query.onlyOpen;

  if (raw === undefined || String(raw).trim() === '') {
    return { provided: false, value: null, error: null };
  }

  const normalized = String(raw).trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') {
    return { provided: true, value: true, error: null };
  }
  if (normalized === 'false' || normalized === '0') {
    return { provided: true, value: false, error: null };
  }

  return {
    provided: true,
    value: null,
    error: 'Tham số lọc trạng thái chỉ chấp nhận true/false hoặc 1/0.'
  };
}

// GET /api/courses - Lấy danh sách khóa học (hỗ trợ lọc khóa đang mở)
router.get('/', (req, res) => {
  const { provided, value, error } = parseStatusFilter(req.query);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error
    });
  }

  const list = provided
    ? courses.filter((course) => course.status === value)
    : courses;

  return res.json({
    success: true,
    total: list.length,
    filter: provided ? { status: value } : null,
    data: list
  });
});

// GET /api/courses/search?name=React - Tìm kiếm theo tên khóa học (đặt trước /:id)
router.get('/search', (req, res) => {
  const name = String(req.query.name || '').trim();
  if (!name) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp từ khóa tìm kiếm qua tham số ?name=...'
    });
  }

  const { provided, value, error } = parseStatusFilter(req.query);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error
    });
  }

  const keywordLower = name.toLowerCase();
  const matched = courses.filter((course) => {
    const matchesName = course.courseName.toLowerCase().includes(keywordLower);
    if (!matchesName) return false;
    return provided ? course.status === value : true;
  });

  return res.json({
    success: true,
    keyword: name,
    total: matched.length,
    message: matched.length > 0
      ? 'Tìm kiếm khóa học thành công.'
      : `Không tìm thấy khóa học phù hợp với từ khóa "${name}".`,
    data: matched
  });
});

// GET /api/courses/:id - Xem chi tiết 1 khóa học theo id
router.get('/:id', (req, res) => {
  const rawId = String(req.params.id || '').trim();
  if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Mã khóa học (id) phải là số nguyên dương hợp lệ.'
    });
  }

  const id = Number(rawId);
  const course = courses.find((item) => item.id === id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: `Không tìm thấy khóa học với mã id = ${id}.`
    });
  }

  return res.json({
    success: true,
    data: course
  });
});

module.exports = router;
