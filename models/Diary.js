const mongoose = require('mongoose');

// 서버 기본 날짜 (한국 시간 기준, YYYY-MM-DD)
const todayKST = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const diarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '제목을 입력해 주세요.'],
      trim: true,
      maxlength: [100, '제목은 100자 이내로 입력해 주세요.'],
    },
    content: {
      type: String,
      required: [true, '본문을 입력해 주세요.'],
      trim: true,
      maxlength: [10000, '본문은 10,000자 이내로 입력해 주세요.'],
    },
    // 시간대 문제를 피하기 위해 'YYYY-MM-DD' 문자열로 저장
    date: {
      type: String,
      default: todayKST,
      match: [/^\d{4}-\d{2}-\d{2}$/, '날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)'],
    },
  },
  { timestamps: true }
);

diarySchema.index({ date: -1, createdAt: -1 });

// 서버리스에서 모델 중복 등록 방지
module.exports = mongoose.models.Diary || mongoose.model('Diary', diarySchema);