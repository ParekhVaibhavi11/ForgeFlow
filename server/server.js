const app = require('./src/app');
const env = require('./src/config/env');
const prisma = require('./src/config/db');

const PORT = env.PORT || 5000;

async function startServer() {
  try {
    // Verify DB connection
    await prisma.$connect();
    console.log('✅ PostgreSQL Database connected successfully via Prisma ORM.');

    app.listen(PORT, () => {
      console.log(`🚀 FlowManufact Backend Server listening on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
