import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import db from '../models/index.js';
import { exportPlacementTestTemplateService } from '../services/placementTestQuestionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const {
  sequelize,
  Course,
  Lesson,
  Exercise,
  ExerciseQuestion,
  PlacementTest,
  PlacementTestQuestion,
} = db;

const PLACEMENT_TITLE = 'Đề kiểm tra đầu vào tổng hợp (3 kỹ năng: Nghe - Đọc - Viết)';
const B1_COURSE_TITLE = 'Khóa học Tiếng Anh B1 Toàn diện (Nghe - Đọc - Viết)';

const READING_PASSAGE = `Online learning has transformed the way students prepare for international English standards such as CEFR B1 and B2. Instead of commuting to a physical classroom, learners can watch recorded video lectures, practice reading comprehension at their own pace, and receive structured feedback from instructors.

However, studying effectively online requires clear goals and consistent habits. Language educators recommend combining passive input—such as listening to talks and reading short articles—with active writing practice so learners can apply grammar and vocabulary accurately in real-world contexts.`;

async function seedPlacementTest() {
  const existing = await PlacementTest.findOne({ where: { title: PLACEMENT_TITLE } });
  if (existing) {
    console.log(`PlacementTest already exists (id=${existing.id}), skipping creation.`);
    return existing;
  }

  const test = await PlacementTest.create({
    title: PLACEMENT_TITLE,
    description:
      'Đề kiểm tra đánh giá năng lực 3 kỹ năng tuần tự một chiều: Trang 1 Nghe (1 video YouTube) → Trang 2 Đọc hiểu → Trang 3 Viết (Điền từ & Đoạn văn tối đa 200 chữ).',
    time_limit: 45,
    passing_score: 60,
    total_questions: 10,
    is_active: true,
    video_url: 'https://www.youtube.com/watch?v=IiBRCv6KVQs',
  });

  const questions = [
    // Trang 1: Nghe (3 câu trắc nghiệm gắn với 1 video YouTube chung)
    {
      placement_test_id: test.id,
      skill: 'listening',
      question_type: 'multiple_choice',
      order_index: 1,
      question_text: 'What is the main focus of the speaker in the listening video?',
      options: [
        'Building daily English learning routines',
        'Booking international airline tickets',
        'Preparing for a cooking competition',
        'Fixing computer hardware issues',
      ],
      correct_answer: 'A',
      explanation: 'Nội dung video nhấn mạnh vào việc xây dựng thói quen học tiếng Anh hằng ngày.',
    },
    {
      placement_test_id: test.id,
      skill: 'listening',
      question_type: 'multiple_choice',
      order_index: 2,
      question_text: 'According to the speaker, what helps learners remember new vocabulary longer?',
      options: [
        'Memorizing isolated word lists once a month',
        'Listening and repeating words in real sentences',
        'Avoiding reading articles in English',
        'Studying only before exams',
      ],
      correct_answer: 'B',
      explanation: 'Nghe và lặp lại từ vựng trong ngữ cảnh thực tế giúp ghi nhớ lâu hơn.',
    },
    {
      placement_test_id: test.id,
      skill: 'listening',
      question_type: 'multiple_choice',
      order_index: 3,
      question_text: 'How should beginners handle fast speech during listening practice?',
      options: [
        'Stop listening immediately',
        'Mute the audio completely',
        'Focus on keywords and replay short sections',
        'Translate every single word before continuing',
      ],
      correct_answer: 'C',
      explanation: 'Người học nên nắm bắt từ khóa chính và nghe lại từng đoạn ngắn.',
    },
    // Trang 2: Đọc hiểu (4 câu trắc nghiệm kèm đoạn văn bên trái)
    {
      placement_test_id: test.id,
      skill: 'reading',
      question_type: 'multiple_choice',
      reading_passage: READING_PASSAGE,
      order_index: 4,
      question_text: 'According to the passage, what is one key advantage of online learning?',
      options: [
        'Students never need instructor feedback',
        'Learners can study at their own pace without commuting',
        'Physical classrooms are completely banned',
        'Grammar exercises are no longer necessary',
      ],
      correct_answer: 'B',
      explanation: 'Đoạn 1 nêu rõ học viên không phải di chuyển và có thể học theo tốc độ riêng.',
    },
    {
      placement_test_id: test.id,
      skill: 'reading',
      question_type: 'multiple_choice',
      reading_passage: READING_PASSAGE,
      order_index: 5,
      question_text: 'What do language educators recommend learners combine with listening and reading?',
      options: [
        'Long vacation breaks',
        'Passive note-taking only',
        'Active writing practice',
        'Competitive video gaming',
      ],
      correct_answer: 'C',
      explanation: 'Đoạn 2 khuyên kết hợp Nghe/Đọc với luyện Viết chủ động để vận dụng từ vựng và ngữ pháp.',
    },
    {
      placement_test_id: test.id,
      skill: 'reading',
      question_type: 'multiple_choice',
      reading_passage: READING_PASSAGE,
      order_index: 6,
      question_text: 'Choose the best sentence that correctly uses a B1-level connector.',
      options: [
        'Although she was tired, she finished her writing assignment on time.',
        'Because she was tired, but she finished her writing assignment.',
        'Despite she was tired, she finished her writing assignment.',
        'However she was tired, she finished her writing assignment.',
      ],
      correct_answer: 'A',
      explanation: '"Although + S + V, S + V" không đi kèm "but".',
    },
    {
      placement_test_id: test.id,
      skill: 'reading',
      question_type: 'multiple_choice',
      reading_passage: READING_PASSAGE,
      order_index: 7,
      question_text: 'By the time the team arrives tomorrow, we _____ all the presentation slides.',
      options: [
        'prepare',
        'will have prepared',
        'have been prepare',
        'preparing',
      ],
      correct_answer: 'B',
      explanation: 'Cấu trúc "By the time + hiện tại đơn, tương lai hoàn thành (will have + V3)".',
    },
    // Trang 3: Viết - Khu vực 1 (2 câu điền vào chỗ trống, chấm tự động)
    {
      placement_test_id: test.id,
      skill: 'writing',
      question_type: 'fill_blank',
      order_index: 8,
      question_text: 'She _______ (work) as a software engineer since she graduated in 2022.',
      correct_answer: 'has worked|has been working',
      explanation: 'Dùng thì hiện tại hoàn thành với dấu hiệu "since + mốc thời gian quá khứ".',
    },
    {
      placement_test_id: test.id,
      skill: 'writing',
      question_type: 'fill_blank',
      order_index: 9,
      question_text: 'I am really looking _______ to meeting our new English instructor next week.',
      correct_answer: 'forward',
      explanation: 'Cụm từ cố định "look forward to + V-ing/N" nghĩa là mong đợi.',
    },
    // Trang 3: Viết - Khu vực 2 (1 bài tự luận tối đa 200 chữ, Admin chấm thủ công)
    {
      placement_test_id: test.id,
      skill: 'writing',
      question_type: 'writing',
      order_index: 10,
      max_words: 200,
      question_text:
        'Write a short paragraph (maximum 200 words) explaining how learning English at B1 level can support your university study or future career.',
      correct_answer: null,
      explanation:
        'Bài viết mẫu tham khảo (B1): Learning English at the B1 level is essential for both my academic progress and future career. At university, many useful textbooks, research articles, and online courses are written in English, so good reading and listening skills allow me to access reliable knowledge faster. Furthermore, being able to write clear emails and short reports in English helps me collaborate with international classmates and teachers. In my future workplace, employers value candidates who can communicate confidently with foreign partners and understand technical documentation. By practicing listening, reading, and writing every day, I believe I can reach B1 and prepare well for global job opportunities.',
    },
  ];

  await PlacementTestQuestion.bulkCreate(questions);
  console.log(`Seeded PlacementTest id=${test.id} with ${questions.length} 3-skill questions.`);
  return test;
}

async function seedB1Course() {
  const existingCourse = await Course.findOne({ where: { title: B1_COURSE_TITLE } });
  if (existingCourse) {
    console.log(`B1 Course already exists (id=${existingCourse.id}), skipping creation.`);
    return existingCourse;
  }

  const course = await Course.create({
    title: B1_COURSE_TITLE,
    description:
      'Khóa học chuẩn CEFR B1 phát triển đồng đều 3 kỹ năng Nghe (Video YouTube), Đọc hiểu học thuật/đời sống và Viết câu - đoạn văn tối đa 200 chữ.',
    is_free: true,
    price: 0,
    tag: 'CEFR B1, 3 kỹ năng',
    level: 'b1',
    total_lessons: 3,
    order_number: 1,
    thumbnail_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
  });

  // Bài 1: Nghe B1
  const l1 = await Lesson.create({
    course_id: course.id,
    title: 'Bài 1 (Nghe B1): Giao tiếp nơi làm việc & Kỹ năng ghi chú',
    video_url: 'https://www.youtube.com/watch?v=IiBRCv6KVQs',
    content:
      'Mục tiêu bài học: Nghe hiểu ý chính và chi tiết quan trọng trong hội thoại tiếng Anh bậc B1. Học viên xem video bài giảng và hoàn thành bài trắc nghiệm bên dưới.',
    sort_order: 1,
    skill: 'listening',
  });

  const ex1 = await Exercise.create({
    lesson_id: l1.id,
    title: 'Bài tập Nghe B1: Nắm bắt thông tin chính',
    type: 'multiple_choice',
    skill: 'listening',
    video_url: 'https://www.youtube.com/watch?v=IiBRCv6KVQs',
  });

  await ExerciseQuestion.bulkCreate([
    {
      exercise_id: ex1.id,
      question_text: 'What should learners do first before answering listening comprehension questions?',
      options: [
        'Read the questions and underline keywords',
        'Write down the entire transcript',
        'Skip directly to the last question',
        'Turn off the video subtitles permanently before checking level',
      ],
      correct_answer: 'A',
      type: 'multiple_choice',
      question_order: 1,
      explanation: 'Đọc lướt câu hỏi và gạch chân từ khóa giúp định hướng thông tin cần nghe.',
    },
    {
      exercise_id: ex1.id,
      question_text: 'Which skill supports listening accuracy when encountering unfamiliar B1 words?',
      options: [
        'Guessing meaning from surrounding context',
        'Stopping the exam immediately',
        'Ignoring verb tenses completely',
        'Reading only numbers',
      ],
      correct_answer: 'A',
      type: 'multiple_choice',
      question_order: 2,
      explanation: 'Đoán nghĩa dựa vào ngữ cảnh là chiến lược quan trọng ở trình độ B1.',
    },
  ]);

  // Bài 2: Đọc B1
  const l2 = await Lesson.create({
    course_id: course.id,
    title: 'Bài 2 (Đọc B1): Công nghệ giáo dục và Thói quen tự học',
    video_url: '',
    content: `Bài đọc hiểu B1:\n\nIn recent years, blended learning has become popular in many universities. Students combine face-to-face tutorials with online modules where they read articles, complete quizzes, and review feedback from lecturers. Research shows that learners who set weekly study schedules perform significantly better than those who study only before final exams.\n\nLưu ý ngữ pháp B1: Chú ý mệnh đề quan hệ (who, which, that) và các từ nối lập luận (however, therefore, moreover).`,
    sort_order: 2,
    skill: 'reading',
  });

  const ex2 = await Exercise.create({
    lesson_id: l2.id,
    title: 'Bài tập Đọc hiểu B1: Ý chính & Từ vựng học thuật',
    type: 'multiple_choice',
    skill: 'reading',
  });

  await ExerciseQuestion.bulkCreate([
    {
      exercise_id: ex2.id,
      question_text: 'What is "blended learning" according to the lesson text?',
      options: [
        'Studying only via printed textbooks',
        'Combining face-to-face sessions with online study modules',
        'Learning without any lecturer feedback',
        'Replacing exams with group games',
      ],
      correct_answer: 'B',
      type: 'multiple_choice',
      question_order: 1,
      explanation: 'Blended learning kết hợp học trực tiếp và học phần trực tuyến.',
    },
    {
      exercise_id: ex2.id,
      question_text: 'Students who set weekly schedules generally _____ than those who cram before exams.',
      options: [
        'perform better',
        'forget faster',
        'attend fewer tutorials',
        'avoid feedback',
      ],
      correct_answer: 'A',
      type: 'multiple_choice',
      question_order: 2,
      explanation: 'Bài đọc nêu rõ người có lịch học hằng tuần đạt kết quả tốt hơn.',
    },
  ]);

  // Bài 3: Viết B1 (Điền từ + Viết đoạn văn tối đa 200 chữ)
  const l3 = await Lesson.create({
    course_id: course.id,
    title: 'Bài 3 (Viết B1): Cấu trúc đoạn văn & Điền từ chuẩn B1',
    video_url: '',
    content:
      'Hướng dẫn viết đoạn văn B1 (tối đa 200 chữ):\n1. Câu chủ đề (Topic sentence): Nêu trực tiếp quan điểm.\n2. Câu triển khai (Supporting sentences): Đưa ra 2 lý do kèm ví dụ ngắn.\n3. Câu kết (Conclusion): Tóm tắt lại ý chính.\n\nPhần bài tự luận sẽ được giảng viên/Admin xem và chấm điểm thủ công kèm nhận xét chi tiết.',
    sort_order: 3,
    skill: 'writing',
  });

  const ex3 = await Exercise.create({
    lesson_id: l3.id,
    title: 'Thực hành Viết B1: Điền từ & Viết đoạn văn (≤ 200 chữ)',
    type: 'writing',
    skill: 'writing',
  });

  await ExerciseQuestion.bulkCreate([
    {
      exercise_id: ex3.id,
      question_text: 'Hoàn thành câu bằng từ nối phù hợp: She practiced speaking every day; _______, her confidence improved rapidly.',
      correct_answer: 'therefore|consequently|as a result',
      type: 'fill_blank',
      question_order: 1,
      explanation: 'Dùng từ nối chỉ kết quả như "therefore" sau dấu chấm phẩy.',
    },
    {
      exercise_id: ex3.id,
      question_text:
        'Viết một đoạn văn ngắn (tối đa 200 chữ) bằng tiếng Anh chia sẻ 2 cách hiệu quả nhất để cải thiện kỹ năng Viết hoặc Nghe của bản thân.',
      correct_answer: null,
      type: 'writing',
      max_words: 200,
      question_order: 2,
      explanation:
        'Bài viết sẽ ở trạng thái Chờ chấm để Admin chấm điểm (thang 10) và ghi nhận xét tại trang Quản lý câu trả lời.',
    },
  ]);

  console.log(`Seeded B1 Course id=${course.id} with 3 lessons (listening, reading, writing).`);
  return course;
}

async function generateStandaloneTemplate() {
  const { data, filename } = await exportPlacementTestTemplateService();
  const outPath = path.resolve(__dirname, '../../../', filename);
  fs.writeFileSync(outPath, data);
  console.log(`Generated standalone Excel template: ${outPath} (${data.length} bytes)`);
}

async function main() {
  try {
    await sequelize.authenticate();
    await seedPlacementTest();
    await seedB1Course();
    await generateStandaloneTemplate();
    console.log('✅ Seed v2 & standalone template completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

main();
