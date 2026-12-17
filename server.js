const express = require('express');
const cors = require('cors');

const centerRoutes = require('./routes/centerRoutes');
const courseRoutes = require('./routes/courseRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/', (req, res) => {
    res.json({
      service: 'IT Center Courses Backend API',
      status: 'running',
      message: 'Backend đang hoạt động. Sử dụng các endpoint bên dưới để truy vấn dữ liệu.',
      endpoints: [
        'GET /health',
        'GET /api/center',
        'GET /api/courses',
        'GET /api/courses?status=true',
        'GET /api/courses/1',
        'GET /api/courses/search?name=React'
      ]
    });
  });

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      message: 'Server đang hoạt động bình thường.',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/center', centerRoutes);
  app.use('/api/courses', courseRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
