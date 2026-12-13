import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import XLSX from 'xlsx';
import * as dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import db from '../src/models/index.js';
import {
  changePasswordService,
  forgotPasswordService,
} from '../src/services/userService.js';
import { getPlacementTestsService } from '../src/services/placementTestService.js';
import {
  exportPlacementTestTemplateService,
  exportPlacementTestQuestionsToExcelService,
  importPlacementTestQuestionsFromExcelService,
} from '../src/services/placementTestQuestionService.js';
import {
  createPlacementTestResultService,
  reviewPlacementTestResultService,
} from '../src/services/placementTestResultService.js';
import {
  startLearningVocabularySetService,
  getLearningVocabularySetsService,
} from '../src/services/flashcardProgressService.js';

  const {
  sequelize,
  User,
  Course,
  Lesson,
  Exercise,
  ExerciseQuestion,
  PlacementTest,
  PlacementTestQuestion,
  PlacementTestResult,
  FlashcardProgress,
} = db;

const results = [];

async function runCase(code, name, fn) {
  try {
    await fn();
    results.push({ code, name, status: 'PASS' });
    console.log(`PASS [${code}] ${name}`);
  } catch (err) {
    results.push({ code, name, status: 'FAIL', error: err.message });
    console.error(`FAIL [${code}] ${name}:`, err);
  }
}

async function main() {
  await sequelize.authenticate();

  await runCase('IT-01', 'Đổi mật khẩu: kiểm tra thiếu trường, không khớp xác nhận, sai mật khẩu cũ & alias name', async () => {
    const rEmpty = await changePasswordService({ username: '', oldPassword: 'x', newPassword: 'y', confirmPassword: 'y' });
    assert.equal(rEmpty.statusCode, 400);

    const rMismatch = await changePasswordService({ username: 'hocvien1', oldPassword: 'x', newPassword: 'y', confirmPassword: 'z' });
    assert.equal(rMismatch.statusCode, 400);

    const rWrong = await changePasswordService({ username: 'hocvien1', oldPassword: '__wrong__', newPassword: 'y', confirmPassword: 'y' });
    assert.equal(rWrong.statusCode, 400);

    const rAlias = await changePasswordService({ name: 'hocvien1', oldPassword: '__wrong__', newPassword: 'y', confirmPassword: 'y' });
    assert.equal(rAlias.statusCode, 400);
  });

  await runCase('IT-02', 'Quên mật khẩu: kiểm tra email rỗng (400), không tồn tại (404) và xác thực SMTP Gmail', async () => {
    const rEmpty = await forgotPasswordService('');
    assert.equal(rEmpty.statusCode, 400);

    const rMissing = await forgotPasswordService('not_found_v2_test@example.com');
    assert.equal(rMissing.statusCode, 404);

    const emailUser = (process.env.EMAIL_USER || '').trim();
    const emailPass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');
    assert.ok(emailUser && emailPass.length === 16, 'EMAIL_USER/EMAIL_PASS (16 chars) must be configured');

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: emailUser, pass: emailPass },
    });
    await transporter.verify();
  });

  await runCase('IT-03', 'Chuẩn CEFR (a1/a2/b1/b2): kiểm tra ràng buộc PostgreSQL & khóa học B1 3 kỹ năng', async () => {
    await assert.rejects(
      () =>
        Course.create({
          title: '__INVALID_LEVEL__',
          level: 'beginner',
          price: 0,
          total_lessons: 0,
        }),
      /violates check constraint|invalid input/i
    );

    const b1Course = await Course.findOne({
      where: { level: 'b1', title: 'Khóa học Tiếng Anh B1 Toàn diện (Nghe - Đọc - Viết)' },
    });
    assert.ok(b1Course, 'B1 3-skill course must exist');

    const lessons = await Lesson.findAll({ where: { course_id: b1Course.id }, order: [['sort_order', 'ASC']] });
    assert.deepEqual(
      lessons.map((l) => l.skill),
      ['listening', 'reading', 'writing']
    );

    const exercises = await Exercise.findAll({ where: { lesson_id: lessons.map((l) => l.id) } });
    assert.equal(exercises.length, 3);
    const writingQ = await ExerciseQuestion.findOne({
      where: { exercise_id: exercises.map((e) => e.id), type: 'writing' },
    });
    assert.ok(writingQ && writingQ.max_words === 200);
  });

  await runCase('IT-04', 'Test đầu vào 3 kỹ năng: video YouTube Nghe, tự chấm Nghe+Đọc+Điền từ & Admin chấm Viết', async () => {
    const ptList = await getPlacementTestsService({ page: 1, limit: 20 });
    const v2Test = ptList.data.data.find((t) => t.video_url);
    assert.ok(v2Test && v2Test.video_url.includes('youtube.com'), 'Active 3-skill test must include YouTube video_url');

    const qs = await PlacementTestQuestion.findAll({
      where: { placement_test_id: v2Test.id },
      order: [['order_index', 'ASC']],
    });
    assert.ok(qs.some((q) => q.skill === 'listening'));
    assert.ok(qs.some((q) => q.skill === 'reading' && q.reading_passage));
    assert.ok(qs.some((q) => q.skill === 'writing' && q.question_type === 'fill_blank'));
    assert.ok(qs.some((q) => q.skill === 'writing' && q.question_type === 'writing' && q.max_words === 200));

    const user = await User.findOne({ order: [['id', 'ASC']] });
    const origLevel = user.level;
    const answers = {};
    qs.forEach((q) => {
      if (q.question_type === 'multiple_choice') answers[q.id] = q.correct_answer;
      else if (q.question_type === 'fill_blank') answers[q.id] = 'has worked';
      else if (q.question_type === 'writing') {
        answers[q.id] = 'Learning English at B1 helps me understand academic materials clearly.';
      }
    });

    const essayQ = qs.find((q) => q.question_type === 'writing');
    const created = await createPlacementTestResultService({
      user_id: user.id,
      placement_test_id: v2Test.id,
      answers,
      time_taken: 300,
      writing_answer: answers[essayQ.id],
    });

    try {
      assert.equal(created.data.review_status, 'pending');
      assert.equal(created.data.determined_level, 'b2');
      assert.ok(created.data.skill_scores.listening.total >= 3);
      assert.ok(created.data.skill_scores.reading.total >= 4);
      assert.ok(created.data.skill_scores.writing.hasEssay);

      const reviewed = await reviewPlacementTestResultService(created.data.id, {
        writing_score: 8.5,
        writing_feedback: 'Good B1 paragraph structure.',
        determined_level: 'b1',
      });
      assert.equal(reviewed.data.review_status, 'reviewed');
      assert.equal(Number(reviewed.data.writing_score), 8.5);
      assert.equal(reviewed.data.determined_level, 'b1');
    } finally {
      await PlacementTestResult.destroy({ where: { id: created.data.id } });
      await user.update({ level: origLevel });
    }
  });

  await runCase('IT-05', 'Excel Test đầu vào: xuất Template/Export tách bằng | và Import giữ nguyên dấu phẩy', async () => {
    const tpl = await exportPlacementTestTemplateService();
    const tplWb = XLSX.read(tpl.data, { type: 'buffer' });
    assert.deepEqual(tplWb.SheetNames, ['Questions', 'Huong_Dan']);
    const tplRows = XLSX.utils.sheet_to_json(tplWb.Sheets['Questions']);
    assert.ok(tplRows[0]['Tùy chọn'].includes(' | '));

    const tmpTest = await PlacementTest.create({
      title: '__IT_EXCEL_PIPE_TEST__',
      time_limit: 15,
      is_active: false,
    });

    try {
      const sampleRows = [
        {
          'Câu hỏi': 'Does the speaker agree with the schedule?',
          'Thứ tự': 1,
          'Bài test': tmpTest.title,
          'Kỹ năng': 'Nghe',
          'Dạng câu hỏi': 'Trắc nghiệm',
          'Tùy chọn': 'Yes, he does | No, he disagrees | Well, maybe later | Wait, not sure',
          'Đáp án': 'A',
        },
        {
          'Câu hỏi': 'Write 200 words about self-study.',
          'Thứ tự': 2,
          'Bài test': tmpTest.title,
          'Kỹ năng': 'Viết',
          'Dạng câu hỏi': 'Viết đoạn văn',
          'Tùy chọn': '',
          'Đáp án': '',
          'Giới hạn từ': 200,
        },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sampleRows), 'Questions');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const impRes = await importPlacementTestQuestionsFromExcelService(buf);
      assert.equal(impRes.status, 'OK');
      assert.equal(impRes.data.success, 2);

      const exported = await exportPlacementTestQuestionsToExcelService({ placement_test_id: tmpTest.id });
      const expWb = XLSX.read(exported.data, { type: 'buffer' });
      const expRows = XLSX.utils.sheet_to_json(expWb.Sheets['Questions']);
      assert.equal(expRows[0]['Tùy chọn'], 'Yes, he does | No, he disagrees | Well, maybe later | Wait, not sure');
    } finally {
      await PlacementTestQuestion.destroy({ where: { placement_test_id: tmpTest.id } });
      await tmpTest.destroy();
    }
  });

  await runCase('IT-06', 'Flashcards: chặn thêm trùng bộ từ vựng đang học & tính đúng tiến độ <= 100%', async () => {
    const beforeCount = await FlashcardProgress.count({ where: { user_id: 2, vocabulary_set_id: 2 } });
    assert.equal(beforeCount, 20, 'Deduplicated set 2 for user 2 must have exactly 20 flashcards');

    const dupAttempt = await startLearningVocabularySetService(2, 2);
    assert.equal(dupAttempt.success, false);
    assert.equal(dupAttempt.alreadyExists, true);
    assert.equal(dupAttempt.message, 'Đã có bộ từ vựng trong danh sách của bạn');

    const afterCount = await FlashcardProgress.count({ where: { user_id: 2, vocabulary_set_id: 2 } });
    assert.equal(afterCount, 20, 'Duplicate start-learning attempt must not insert rows');

    const setsRes = await getLearningVocabularySetsService(2);
    assert.equal(setsRes.success, true);
    const set2 = setsRes.data.find((s) => s.id === 2);
    assert.ok(set2 && set2.stats.total === 20 && set2.progress_percent <= 100);
  });

  const failed = results.filter((r) => r.status === 'FAIL');
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} passed`);
  await sequelize.close();
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch(async (err) => {
  console.error('FATAL TEST ERROR:', err);
  await sequelize.close();
  process.exit(1);
});
