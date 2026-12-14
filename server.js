// 로컬 실행 전용 진입점 (npm start / npm run dev)
require('dotenv').config();

const app = require('./app');
const connectDB = require('./lib/db');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`일기장 서버 실행 중: http://localhost:${PORT}`);
  console.log('MONGODB_URI 설정됨:', Boolean(process.env.MONGODB_URI));

  connectDB()
    .then(() => console.log('✅ MongoDB 연결 성공'))
    .catch((err) => console.error('❌ MongoDB 연결 실패:', err.message));
});