require('dotenv').config(); // 로컬에서는 .env 로드, Vercel에서는 대시보드 환경변수 사용

const path = require('path');
const express = require('express');
const connectDB = require('./lib/db');
const diaryRoutes = require('./routes/diaries');

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 헬스 체크 (DB 연결 불필요)
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// /api 요청마다 캐싱된 DB 연결 확보
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/diaries', diaryRoutes);

// 메인 페이지
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 존재하지 않는 API
app.use('/api', (req, res) => {
  res.status(404).json({ message: '존재하지 않는 API 입니다.' });
});

// 공통 에러 핸들러
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(' ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: '잘못된 요청 값입니다.' });
  }
  console.error(err);
  res.status(500).json({ message: '서버 오류가 발생했습니다.' });
});

module.exports = app;