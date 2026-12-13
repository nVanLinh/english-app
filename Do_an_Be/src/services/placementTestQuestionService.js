import { Op, QueryTypes } from "sequelize";
import PlacementTestQuestion from "../models/placementTestQuestion.js";
import PlacementTest from "../models/placementTest.js";
import sequelize from "../config/database.js";
import * as XLSX from 'xlsx';

const skillToVietnamese = {
  listening: 'Nghe',
  reading: 'Đọc',
  writing: 'Viết',
};

const skillToEnglish = {
  'nghe': 'listening',
  'listening': 'listening',
  'nghe hiểu': 'listening',
  'đọc': 'reading',
  'reading': 'reading',
  'đọc hiểu': 'reading',
  'viết': 'writing',
  'writing': 'writing',
};

const questionTypeToVietnamese = {
  multiple_choice: 'Trắc nghiệm',
  fill_blank: 'Điền vào chỗ trống',
  writing: 'Viết đoạn văn',
};

const questionTypeToEnglish = {
  'trắc nghiệm': 'multiple_choice',
  'multiple_choice': 'multiple_choice',
  'điền vào chỗ trống': 'fill_blank',
  'điền chỗ trống': 'fill_blank',
  'fill_blank': 'fill_blank',
  'viết đoạn văn': 'writing',
  'viết luận': 'writing',
  'writing': 'writing',
};

const normalizeSkill = (input) => {
  if (!input) return 'reading';
  const key = input.toString().trim().toLowerCase();
  return skillToEnglish[key] || 'reading';
};

const normalizeQuestionType = (input, skill = 'reading', options = null) => {
  if (input) {
    const key = input.toString().trim().toLowerCase();
    if (questionTypeToEnglish[key]) return questionTypeToEnglish[key];
  }
  if (skill === 'writing' && !options) return 'writing';
  return options ? 'multiple_choice' : 'fill_blank';
};

export const getPlacementTestQuestionsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const replacements = {};

      // --- Điều kiện where ---
      let whereClause = "WHERE 1=1";

      if (query.question_text) {
        whereClause += " AND ptq.question_text ILIKE :question_text";
        replacements.question_text = `%${query.question_text.trim()}%`;
      }

      if (query.placement_test_id) {
        whereClause += " AND ptq.placement_test_id = :placement_test_id";
        replacements.placement_test_id = query.placement_test_id;
      }

      if (query.skill) {
        whereClause += " AND ptq.skill = :skill";
        replacements.skill = query.skill;
      }

      if (query.question_type) {
        whereClause += " AND ptq.question_type = :question_type";
        replacements.question_type = query.question_type;
      }

      // --- Phân trang ---
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      replacements.limit = limit;
      replacements.offset = offset;

      const orderClause = query.placement_test_id
        ? `ORDER BY CASE ptq.skill WHEN 'listening' THEN 1 WHEN 'reading' THEN 2 WHEN 'writing' THEN 3 ELSE 4 END ASC, ptq.order_index ASC, ptq.id ASC`
        : `ORDER BY ptq.updated_at DESC`;

      // --- Query lấy dữ liệu (INNER JOIN với placement_tests) ---
      const placementTestQuestions = await sequelize.query(
        `
        SELECT ptq.id, ptq.question_text, ptq.options, 
               ptq.correct_answer, ptq.explanation, 
               ptq.order_index, ptq.placement_test_id,
               ptq.skill, ptq.question_type, ptq.reading_passage, ptq.max_words,
               pt.title AS placement_test_title, pt.video_url AS placement_test_video_url,
               ptq.created_at, ptq.updated_at
        FROM placement_test_questions ptq
        INNER JOIN placement_tests pt ON ptq.placement_test_id = pt.id
        ${whereClause}
        ${orderClause}
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // --- Query đếm tổng ---
      const countResult = await sequelize.query(
        `
        SELECT COUNT(*) AS count
        FROM placement_test_questions ptq
        INNER JOIN placement_tests pt ON ptq.placement_test_id = pt.id
        ${whereClause}
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const count = parseInt(countResult[0]?.count || 0, 10);

      resolve({
        status: "OK",
        data: {
          data: placementTestQuestions,
          pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
          },
        },
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: "err",
      });
    }
  });
};

export const getPlacementTestQuestionByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTestQuestion = await PlacementTestQuestion.findByPk(id, {
        include: [{
          model: PlacementTest,
          as: 'PlacementTest',
          attributes: ['id', 'title']
        }]
      });
      if (placementTestQuestion) {
        resolve({
          status: 'OK',
          data: placementTestQuestion
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Câu hỏi test đầu vào không tồn tại'
        });
      }
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const createPlacementTestQuestionService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.placement_test_id && data.question_text) {
        // Kiểm tra placement test có tồn tại không
        const placementTest = await PlacementTest.findByPk(data.placement_test_id);
        if (!placementTest) {
          return reject({
            message: 'Bài test đầu vào không tồn tại',
            status: 'err'
          });
        }

        // Nếu không có order_index, tự động gán
        if (!data.order_index) {
          const maxOrder = await PlacementTestQuestion.max('order_index', {
            where: { placement_test_id: data.placement_test_id }
          });
          data.order_index = (maxOrder || 0) + 1;
        }
      }
      
      const newPlacementTestQuestion = await PlacementTestQuestion.create(data);
      
      // Update total_questions in placement test (giống flashcard cập nhật total_words)
      if (data.placement_test_id) {
        const placementTest = await PlacementTest.findByPk(data.placement_test_id);
        if (placementTest) {
          const totalQuestions = await PlacementTestQuestion.count({
            where: { placement_test_id: data.placement_test_id }
          });
          await placementTest.update({ total_questions: totalQuestions });
        }
      }
      
      resolve({
        status: 'OK',
        message: 'Tạo câu hỏi test đầu vào thành công',
        data: newPlacementTestQuestion
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const updatePlacementTestQuestionService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTestQuestion = await PlacementTestQuestion.findByPk(id);
      if (!placementTestQuestion) {
        return reject({
          message: 'Không tìm thấy câu hỏi test đầu vào',
          status: 'NOT_FOUND'
        });
      }

      // Nếu không có gì để update
      if (Object.keys(data).length === 0) {
        return reject({
          message: "Không có dữ liệu để cập nhật",
          status: "err",
        });
      }

      // Kiểm tra placement test có tồn tại không nếu có thay đổi
      if (data.placement_test_id) {
        const placementTest = await PlacementTest.findByPk(data.placement_test_id);
        if (!placementTest) {
          return reject({
            message: 'Bài test đầu vào không tồn tại',
            status: 'err'
          });
          return;
        }
      }

      const oldPlacementTestId = placementTestQuestion.placement_test_id;
      await placementTestQuestion.update(data);
      
      // Update total_questions in placement test(s) nếu placement_test_id thay đổi
      if (data.placement_test_id && data.placement_test_id !== oldPlacementTestId) {
        // Update old placement test
        if (oldPlacementTestId) {
          const oldPlacementTest = await PlacementTest.findByPk(oldPlacementTestId);
          if (oldPlacementTest) {
            const oldTotalQuestions = await PlacementTestQuestion.count({
              where: { placement_test_id: oldPlacementTestId }
            });
            await oldPlacementTest.update({ total_questions: oldTotalQuestions });
          }
        }
        // Update new placement test
        const newPlacementTest = await PlacementTest.findByPk(data.placement_test_id);
        if (newPlacementTest) {
          const newTotalQuestions = await PlacementTestQuestion.count({
            where: { placement_test_id: data.placement_test_id }
          });
          await newPlacementTest.update({ total_questions: newTotalQuestions });
        }
      }
      
      resolve({
        status: 'OK',
        message: 'Cập nhật câu hỏi test đầu vào thành công',
        data: placementTestQuestion
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const deletePlacementTestQuestionService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTestQuestion = await PlacementTestQuestion.findByPk(id);
      if (!placementTestQuestion) {
        return reject({
          message: 'Không tìm thấy câu hỏi test đầu vào',
          status: 'NOT_FOUND'
        });
      }

      const placementTestId = placementTestQuestion.placement_test_id;
      await placementTestQuestion.destroy();
      
      // Update total_questions in placement test (giống flashcard cập nhật total_words khi xóa)
      if (placementTestId) {
        const placementTest = await PlacementTest.findByPk(placementTestId);
        if (placementTest) {
          const totalQuestions = await PlacementTestQuestion.count({
            where: { placement_test_id: placementTestId }
          });
          await placementTest.update({ total_questions: totalQuestions });
        }
      }
      
      resolve({
        status: 'OK',
        message: 'Xóa câu hỏi test đầu vào thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

// Export Excel service
export const exportPlacementTestQuestionsToExcelService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Xây dựng WHERE clause dựa trên query parameters
      let whereClause = "WHERE 1=1";
      let replacements = {};

      // Lọc theo câu hỏi
      if (query.question_text) {
        whereClause += ` AND ptq.question_text ILIKE :question_text`;
        replacements.question_text = `%${query.question_text.trim()}%`;
      }

      // Lọc theo bài test (placement_test_id)
      if (query.placement_test_id) {
        whereClause += ` AND ptq.placement_test_id = :placement_test_id`;
        replacements.placement_test_id = query.placement_test_id;
      }

      if (query.skill) {
        whereClause += ` AND ptq.skill = :skill`;
        replacements.skill = query.skill;
      }

      // Lấy dữ liệu với điều kiện lọc
      const allData = await sequelize.query(
        `
        SELECT 
          ptq.id,
          ptq.question_text,
          pt.title AS placement_test_title,
          ptq.skill,
          ptq.question_type,
          ptq.reading_passage,
          ptq.max_words,
          ptq.options,
          ptq.correct_answer,
          ptq.explanation,
          ptq.order_index,
          ptq.created_at,
          ptq.updated_at
        FROM placement_test_questions ptq
        JOIN placement_tests pt ON ptq.placement_test_id = pt.id
        ${whereClause}
        ORDER BY CASE ptq.skill WHEN 'listening' THEN 1 WHEN 'reading' THEN 2 WHEN 'writing' THEN 3 ELSE 4 END ASC, ptq.order_index ASC, ptq.updated_at DESC
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // Chuẩn bị dữ liệu cho Excel
      let excelData = [];

      if (allData && allData.length > 0) {
        excelData = allData.map((item, index) => {
          let optionsString = '';
          if (item.options && typeof item.options === 'object') {
            const optionsArray = Array.isArray(item.options) ? item.options : Object.values(item.options);
            optionsString = optionsArray.join(' | ');
          }

          return {
            'STT': index + 1,
            'Câu hỏi': item.question_text || '',
            'Thứ tự': item.order_index || '',
            'Bài test': item.placement_test_title || '',
            'Kỹ năng': skillToVietnamese[item.skill] || item.skill || 'Đọc',
            'Dạng câu hỏi': questionTypeToVietnamese[item.question_type] || item.question_type || 'Trắc nghiệm',
            'Đoạn văn đọc hiểu': item.reading_passage || '',
            'Tùy chọn': optionsString,
            'Đáp án': item.correct_answer || '',
            'Giải thích đáp án': item.explanation || '',
            'Giới hạn từ': item.max_words || 200
          };
        });
      } else {
        excelData = [{
          'STT': '',
          'Câu hỏi': 'Không có dữ liệu',
          'Thứ tự': '',
          'Bài test': '',
          'Kỹ năng': 'Đọc',
          'Dạng câu hỏi': 'Trắc nghiệm',
          'Đoạn văn đọc hiểu': '',
          'Tùy chọn': '',
          'Đáp án': '',
          'Giải thích đáp án': '',
          'Giới hạn từ': 200
        }];
      }

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(excelData);

      worksheet['!cols'] = [
        { wch: 5 },   // STT
        { wch: 42 },  // Câu hỏi
        { wch: 8 },   // Thứ tự
        { wch: 30 },  // Bài test
        { wch: 12 },  // Kỹ năng
        { wch: 20 },  // Dạng câu hỏi
        { wch: 45 },  // Đoạn văn đọc hiểu
        { wch: 38 },  // Tùy chọn
        { wch: 22 },  // Đáp án
        { wch: 40 },  // Giải thích đáp án
        { wch: 12 }   // Giới hạn từ
      ];

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions');

      // Tạo buffer từ workbook
      const buffer = XLSX.write(workbook, {
        type: 'buffer',
        bookType: 'xlsx',
        compression: true
      });

      // Tạo tên file với thông tin lọc
      let filename = `danh_sach_cau_hoi_test_dau_vao_${new Date().toISOString().split('T')[0]}`;

      // Thêm thông tin lọc vào tên file
      if (query.question_text) {
        const questionShort = query.question_text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_');
        filename += `_${questionShort}`;
      }
      if (query.placement_test_id) {
        filename += `_test_${query.placement_test_id}`;
      }

      filename += '.xlsx';

      resolve({
        status: 'OK',
        data: buffer,
        filename: filename
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

// Import Excel service
export const importPlacementTestQuestionsFromExcelService = async (fileBuffer) => {
  return new Promise(async (resolve, reject) => {
    try {
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: null,
        blankrows: false
      });

      console.log('Excel data length:', jsonData.length);
      if (jsonData.length === 0) {
        return reject({
          message: 'File Excel không có dữ liệu',
          status: 'err'
        });
      }

      const results = { success: 0, failed: 0, errors: [] };

      // Map danh sách bài test
      const placementTests = await sequelize.query(
        'SELECT id, title FROM placement_tests',
        { type: QueryTypes.SELECT }
      );
      const placementTestMap = Object.fromEntries(
        placementTests.map(pt => [pt.title.toLowerCase(), pt.id])
      );

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        const rowNumber = i + 2;

        try {
          // Bỏ qua dòng trống
          const hasData = Object.values(row).some(v => v && v.toString().trim() !== '');
          if (!hasData) continue;

          const skillVal = normalizeSkill(row['Kỹ năng']);
          // Xử lý "Tùy chọn"
          let options = null;
          if (row['Tùy chọn']) {
            const optionsString = row['Tùy chọn'].toString().trim();

            try {
              // Nếu nhập đúng JSON (["Red","Blue"])
              const parsed = JSON.parse(optionsString);
              if (Array.isArray(parsed)) {
                options = parsed.map(i => i.toString().trim());
              } else if (typeof parsed === 'object') {
                options = Object.values(parsed).map(i => i.toString().trim());
              }
            } catch {
              // Nếu không phải JSON → thay dấu phẩy bằng xuống dòng để dễ tách
              const separatorRegex = optionsString.includes('|')
                ? /\r?\n|\|/
                : optionsString.includes('\n')
                ? /\r?\n/
                : /,\s*/;

              const items = optionsString
                .split(separatorRegex)
                .map(i => i.trim())
                .filter(i => i.length > 0);

              options = items.length > 0 ? items : null;
            }
          }

          const questionTypeVal = normalizeQuestionType(row['Dạng câu hỏi'], skillVal, options);

          // Kiểm tra bắt buộc (với câu Viết đoạn văn thì không bắt buộc cột Đáp án)
          if (!row['Câu hỏi'] || !row['Bài test'] || (questionTypeVal !== 'writing' && !row['Đáp án'])) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Thiếu thông tin bắt buộc (Câu hỏi, Bài test${questionTypeVal !== 'writing' ? ', Đáp án' : ''})`);
            continue;
          }

          // Tìm placement_test_id
          const placementTestTitle = row['Bài test'].toString().trim();
          const placementTestId = placementTestMap[placementTestTitle.toLowerCase()];
          if (!placementTestId) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Không tìm thấy bài test "${placementTestTitle}"`);
            continue;
          }

          // Kiểm tra trùng lặp
          const exists = await PlacementTestQuestion.findOne({
            where: {
              placement_test_id: placementTestId,
              question_text: row['Câu hỏi'].toString().trim()
            }
          });
          if (exists) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Câu hỏi đã tồn tại trong bài test "${placementTestTitle}"`);
            continue;
          }

          // Tạo mới
          await PlacementTestQuestion.create({
            placement_test_id: placementTestId,
            question_text: row['Câu hỏi'].toString().trim(),
            skill: skillVal,
            question_type: questionTypeVal,
            reading_passage: row['Đoạn văn đọc hiểu'] ? row['Đoạn văn đọc hiểu'].toString().trim() : null,
            correct_answer: row['Đáp án'] ? row['Đáp án'].toString().trim() : null,
            explanation: row['Giải thích đáp án'] ? row['Giải thích đáp án'].toString().trim() : null,
            options: questionTypeVal === 'multiple_choice' ? options : null,
            order_index: row['Thứ tự'] ? parseInt(row['Thứ tự']) || 1 : 1,
            max_words: row['Giới hạn từ'] ? parseInt(row['Giới hạn từ']) || 200 : 200,
          });

          // Update total_questions in placement test
          const placementTest = await PlacementTest.findByPk(placementTestId);
          if (placementTest) {
            const totalQuestions = await PlacementTestQuestion.count({
              where: { placement_test_id: placementTestId }
            });
            await placementTest.update({ total_questions: totalQuestions });
          }

          results.success++;
        } catch (err) {
          results.failed++;
          results.errors.push(`Dòng ${rowNumber}: ${err.message}`);
        }
      }

      resolve({
        status: 'OK',
        message: `Import hoàn thành: ${results.success} thành công, ${results.failed} thất bại`,
        data: results
      });

    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};


// Tạo file Excel mẫu riêng cho phần Test đầu vào (3 kỹ năng: Nghe - Đọc - Viết)
export const exportPlacementTestTemplateService = async () => {
  const sampleRows = [
    {
      'STT': 1,
      'Câu hỏi': 'According to the video, what is the main topic of the conversation?',
      'Thứ tự': 1,
      'Bài test': '(3 kỹ năng: Nghe - Đọc - Viết)',
      'Kỹ năng': 'Nghe',
      'Dạng câu hỏi': 'Trắc nghiệm',
      'Đoạn văn đọc hiểu': '',
      'Tùy chọn': 'Daily study habits | Travel plans | Job interview tips | Healthy diet',
      'Đáp án': 'A',
      'Giải thích đáp án': 'Người nói đề cập ngay ở phần mở đầu video về thói quen học tập hằng ngày.',
      'Giới hạn từ': ''
    },
    {
      'STT': 2,
      'Câu hỏi': 'How many hours per week does the speaker recommend practicing English?',
      'Thứ tự': 2,
      'Bài test': 'Đề kiểm tra đầu vào tổng hợp (3 kỹ năng: Nghe - Đọc - Viết)',
      'Kỹ năng': 'Nghe',
      'Dạng câu hỏi': 'Trắc nghiệm',
      'Đoạn văn đọc hiểu': '',
      'Tùy chọn': '2 hours | 5 hours | 10 hours | 15 hours',
      'Đáp án': 'B',
      'Giải thích đáp án': 'Trong video khuyên dành khoảng 5 giờ mỗi tuần để luyện nghe và đọc.',
      'Giới hạn từ': ''
    },
    {
      'STT': 3,
      'Câu hỏi': 'What is the main advantage of learning English online mentioned in the passage?',
      'Thứ tự': 3,
      'Bài test': 'Đề kiểm tra đầu vào tổng hợp (3 kỹ năng: Nghe - Đọc - Viết)',
      'Kỹ năng': 'Đọc',
      'Dạng câu hỏi': 'Trắc nghiệm',
      'Đoạn văn đọc hiểu': 'Online English learning has become increasingly popular among university students because it allows learners to study flexibly at their own pace. With interactive exercises and instant feedback, students can quickly identify their weaknesses in grammar and vocabulary.',
      'Tùy chọn': 'Free textbooks | Flexible self-paced study | Mandatory classroom attendance | Paper certificates only',
      'Đáp án': 'B',
      'Giải thích đáp án': 'Đoạn văn nêu rõ "allows learners to study flexibly at their own pace".',
      'Giới hạn từ': ''
    },
    {
      'STT': 4,
      'Câu hỏi': 'Complete the sentence with the correct form: "If it _____ (rain) tomorrow, we will stay at home."',
      'Thứ tự': 4,
      'Bài test': 'Đề kiểm tra đầu vào tổng hợp (3 kỹ năng: Nghe - Đọc - Viết)',
      'Kỹ năng': 'Viết',
      'Dạng câu hỏi': 'Điền vào chỗ trống',
      'Đoạn văn đọc hiểu': '',
      'Tùy chọn': '',
      'Đáp án': 'rains',
      'Giải thích đáp án': 'Câu điều kiện loại 1: mệnh đề If chia hiện tại đơn (rains).',
      'Giới hạn từ': ''
    },
    {
      'STT': 5,
      'Câu hỏi': 'Write a short paragraph (maximum 200 words) about the benefits of learning English for your future career.',
      'Thứ tự': 5,
      'Bài test': 'Đề kiểm tra đầu vào tổng hợp (3 kỹ năng: Nghe - Đọc - Viết)',
      'Kỹ năng': 'Viết',
      'Dạng câu hỏi': 'Viết đoạn văn',
      'Đoạn văn đọc hiểu': '',
      'Tùy chọn': '',
      'Đáp án': '',
      'Giải thích đáp án': 'Bài mẫu B1: Learning English brings many benefits for my future career. First, it helps me read technical documents and communicate with international colleagues...',
      'Giới hạn từ': 200
    }
  ];

  const guideRows = [
    { 'Tên cột': 'STT', 'Bắt buộc': 'Không', 'Mô tả & Quy ước nhập liệu': 'Số thứ tự dòng (1, 2, 3...)' },
    { 'Tên cột': 'Câu hỏi', 'Bắt buộc': 'Có', 'Mô tả & Quy ước nhập liệu': 'Nội dung câu hỏi hoặc đề bài viết đoạn văn' },
    { 'Tên cột': 'Thứ tự', 'Bắt buộc': 'Không', 'Mô tả & Quy ước nhập liệu': 'Thứ tự hiển thị trong từng kỹ năng (mặc định 1)' },
    { 'Tên cột': 'Bài test', 'Bắt buộc': 'Có', 'Mô tả & Quy ước nhập liệu': 'Tên chính xác của Đề test đầu vào đã tạo trong hệ thống (Video YouTube phần Nghe được gắn ở từng Đề test)' },
    { 'Tên cột': 'Kỹ năng', 'Bắt buộc': 'Nên có', 'Mô tả & Quy ước nhập liệu': 'Chỉ nhập 1 trong 3 giá trị: Nghe (hoặc listening), Đọc (hoặc reading), Viết (hoặc writing)' },
    { 'Tên cột': 'Dạng câu hỏi', 'Bắt buộc': 'Nên có', 'Mô tả & Quy ước nhập liệu': 'Trắc nghiệm (multiple_choice), Điền vào chỗ trống (fill_blank), Viết đoạn văn (writing)' },
    { 'Tên cột': 'Đoạn văn đọc hiểu', 'Bắt buộc': 'Tùy chọn', 'Mô tả & Quy ước nhập liệu': 'Nội dung đoạn văn cho kỹ năng Đọc (chỉ cần nhập ở câu đọc hiểu, có thể dùng chung cho nhiều câu cùng đoạn)' },
    { 'Tên cột': 'Tùy chọn', 'Bắt buộc': 'Khi Trắc nghiệm', 'Mô tả & Quy ước nhập liệu': '4 lựa chọn ngăn cách bởi dấu | (ví dụ: Choice A | Choice B | Choice C | Choice D) hoặc mảng JSON ["A","B","C","D"]. Để trống nếu là Điền từ hoặc Viết đoạn văn' },
    { 'Tên cột': 'Đáp án', 'Bắt buộc': 'Khi Trắc nghiệm / Điền từ', 'Mô tả & Quy ước nhập liệu': 'Với Trắc nghiệm: nhập A, B, C, D hoặc nội dung đáp án. Với Điền từ: nhập các đáp án đúng cách nhau bởi dấu |. Để trống nếu là Viết đoạn văn' },
    { 'Tên cột': 'Giải thích đáp án', 'Bắt buộc': 'Không', 'Mô tả & Quy ước nhập liệu': 'Giải thích đáp án hoặc Bài viết mẫu tham khảo (cho câu Viết đoạn văn)' },
    { 'Tên cột': 'Giới hạn từ', 'Bắt buộc': 'Không', 'Mô tả & Quy ước nhập liệu': 'Số từ tối đa cho dạng Viết đoạn văn (mặc định 200)' }
  ];

  const wb = XLSX.utils.book_new();
  const wsQuestions = XLSX.utils.json_to_sheet(sampleRows);
  wsQuestions['!cols'] = [
    { wch: 5 }, { wch: 45 }, { wch: 8 }, { wch: 35 },
    { wch: 12 }, { wch: 20 }, { wch: 45 }, { wch: 38 },
    { wch: 20 }, { wch: 42 }, { wch: 12 }
  ];
  const wsGuide = XLSX.utils.json_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 22 }, { wch: 22 }, { wch: 85 }];

  XLSX.utils.book_append_sheet(wb, wsQuestions, 'Questions');
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Huong_Dan');

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx', compression: true });
  return {
    status: 'OK',
    data: buffer,
    filename: 'template_test_dau_vao_3_ky_nang.xlsx'
  };
};
