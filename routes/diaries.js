const express = require('express');
const mongoose = require('mongoose');
const Diary = require('../models/Diary');

const router = express.Router();

// 요청 body에서 허용된 필드만 추출
const pickFields = (body) => {
  const data = {};
  ['title', 'content', 'date'].forEach((key) => {
    if (body[key] !== undefined && body[key] !== '') {
      data[key] = body[key];
    }
  });
  return data;
};

// ObjectId 검증 미들웨어
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: '올바르지 않은 일기 ID 입니다.' });
  }
  next();
});

// 목록 조회 (최신순)
router.get('/', async (req, res, next) => {
  try {
    const diaries = await Diary.find().sort({ date: -1, createdAt: -1 }).lean();
    res.json(diaries);
  } catch (err) {
    next(err);
  }
});

// 상세 조회
router.get('/:id', async (req, res, next) => {
  try {
    const diary = await Diary.findById(req.params.id).lean();
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json(diary);
  } catch (err) {
    next(err);
  }
});

// 작성
router.post('/', async (req, res, next) => {
  try {
    const diary = await Diary.create(pickFields(req.body));
    res.status(201).json(diary);
  } catch (err) {
    next(err);
  }
});

// 수정
router.put('/:id', async (req, res, next) => {
  try {
    const diary = await Diary.findByIdAndUpdate(req.params.id, pickFields(req.body), {
      new: true,
      runValidators: true,
    });
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json(diary);
  } catch (err) {
    next(err);
  }
});

// 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const diary = await Diary.findByIdAndDelete(req.params.id);
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json({ message: '삭제되었습니다.', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;