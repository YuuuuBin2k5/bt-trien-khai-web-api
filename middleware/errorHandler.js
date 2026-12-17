function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Lỗi máy chủ nội bộ.'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
