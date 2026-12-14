const mongoose = require('mongoose');

// 서버리스 환경에서는 함수 인스턴스가 재사용되므로
// global 객체에 연결을 캐싱해 요청마다 새 연결이 생기지 않게 합니다.
let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 5,
      })
      .catch((err) => {
        // 실패한 promise가 캐시에 남지 않도록 초기화
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;